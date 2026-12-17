'use strict';
// benchmark.js — порівняння часу виконання однакових операцій у PostgreSQL і MongoDB
// на 10 000 користувачів (≈20 000 замовлень). Кожна операція виконується 5 разів, у звіт іде медіана.
//
// Запуск: node scripts/benchmark.js
// Змінні: PG_URL, MONGO_URL, MONGO_DB

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { MongoClient } = require('mongodb');
const { generateDataset, toSql } = require('./generate-data.js');

const PG_URL = process.env.PG_URL || 'postgres://postgres:postgres@127.0.0.1:5432/lab4';
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const MONGO_DB = process.env.MONGO_DB || 'lab4_bench';
const RUNS = 5;

function median(arr) {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

// Вимірює час однієї асинхронної функції у мілісекундах
async function timeIt(fn) {
  const t0 = process.hrtime.bigint();
  await fn();
  return Number(process.hrtime.bigint() - t0) / 1e6;
}

// Запускає операцію RUNS разів (кожен раз з новим параметром i) і повертає медіану
async function bench(fn) {
  const times = [];
  for (let i = 0; i < RUNS; i++) times.push(await timeIt(() => fn(i)));
  return median(times);
}

async function runPostgres(users, results) {
  const client = new Client({ connectionString: PG_URL });
  await client.connect();
  const schema = fs.readFileSync(path.join(__dirname, '..', 'sql', '01_schema.sql'), 'utf8');
  await client.query(schema);

  // Масове вставлення: весь набір даних одним SQL-скриптом (той самий, що в 03_bulk_data.sql)
  const bulkSql = toSql(users);
  results.pg.bulkInsert = await timeIt(() => client.query(bulkSql));

  const emailOf = (i) => `user${(i * 97) % 10000 + 1}@example.com`;

  // Пошук користувача з замовленнями за email (JOIN)
  results.pg.findByEmail = await bench((i) =>
    client.query(
      `SELECT u.name, u.email, o.product, o.quantity
       FROM users u JOIN orders o ON o.user_id = u.id
       WHERE u.email = $1`,
      [emailOf(i)]
    )
  );

  // Агрегація по всіх замовленнях: сума кількості за товаром
  results.pg.aggregateByProduct = await bench(() =>
    client.query('SELECT product, SUM(quantity) AS total FROM orders GROUP BY product')
  );

  // JOIN по всій базі з фільтром
  results.pg.joinFilter = await bench(() =>
    client.query(
      `SELECT COUNT(*) FROM users u JOIN orders o ON o.user_id = u.id WHERE o.quantity >= 3`
    )
  );

  // UPDATE одного замовлення (за первинним ключем)
  results.pg.update = await bench((i) =>
    client.query('UPDATE orders SET quantity = quantity + 1 WHERE id = $1', [i + 1])
  );

  // DELETE одного замовлення (за первинним ключем); id беремо з кінця, щоб не чіпати попередні тести
  results.pg.delete = await bench((i) =>
    client.query('DELETE FROM orders WHERE id = $1', [20000 - i])
  );

  await client.end();
}

async function runMongo(users, results) {
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const col = client.db(MONGO_DB).collection('users');
  await col.drop().catch(() => {}); // прибираємо стару колекцію
  await col.createIndex({ email: 1 }, { unique: true });
  await col.createIndex({ 'orders.id': 1 });

  // Масове вставлення документів (вкладені orders зберігаються в тому самому документі)
  const docs = users.map((u) => ({ ...u, created_at: new Date(u.created_at), orders: u.orders.map((o) => ({ ...o })) }));
  results.mongo.bulkInsert = await timeIt(() => col.insertMany(docs, { ordered: false }));

  const emailOf = (i) => `user${(i * 97) % 10000 + 1}@example.com`;

  // Пошук користувача з замовленнями за email (findOne без JOIN)
  results.mongo.findByEmail = await bench((i) => col.findOne({ email: emailOf(i) }));

  // Агрегація: розгортаємо масив orders і групуємо за товаром
  results.mongo.aggregateByProduct = await bench(() =>
    col
      .aggregate([
        { $unwind: '$orders' },
        { $group: { _id: '$orders.product', total: { $sum: '$orders.quantity' } } },
      ])
      .toArray()
  );

  // Аналог JOIN з фільтром: розгортання + $match + підрахунок
  results.mongo.joinFilter = await bench(() =>
    col
      .aggregate([
        { $unwind: '$orders' },
        { $match: { 'orders.quantity': { $gte: 3 } } },
        { $count: 'n' },
      ])
      .toArray()
  );

  // Зміна кількості в одному вкладеному замовленні
  results.mongo.update = await bench((i) =>
    col.updateOne({ 'orders.id': i + 1 }, { $inc: { 'orders.$.quantity': 1 } })
  );

  // Видалення замовлення з вкладеного масиву ($pull)
  results.mongo.delete = await bench((i) =>
    col.updateOne({ 'orders.id': 20000 - i }, { $pull: { orders: { id: 20000 - i } } })
  );

  await client.close();
}

function printTable(results) {
  const ops = [
    ['Масове вставлення (bulk insert)', 'bulkInsert'],
    ['Пошук користувача з замовленнями за email', 'findByEmail'],
    ['Агрегація: сума кількості за товаром', 'aggregateByProduct'],
    ['JOIN / аналог з фільтром quantity >= 3', 'joinFilter'],
    ['UPDATE одного замовлення', 'update'],
    ['DELETE / $pull одного замовлення', 'delete'],
  ];
  const f = (v) => (v === undefined ? 'н/д' : v.toFixed(2));
  console.log('\n| Операція | PostgreSQL, мс | MongoDB, мс |');
  console.log('|---|---:|---:|');
  for (const [label, key] of ops) {
    console.log(`| ${label} | ${f(results.pg[key])} | ${f(results.mongo[key])} |`);
  }
}

async function main() {
  const users = generateDataset();
  const orderCount = users.reduce((n, u) => n + u.orders.length, 0);
  console.log(`Дані: ${users.length} користувачів, ${orderCount} замовлень. Повторів на операцію: ${RUNS}, у таблиці медіана.`);

  const results = { pg: {}, mongo: {} };

  try {
    await runPostgres(users, results);
    console.log('PostgreSQL: готово');
  } catch (err) {
    console.error('PostgreSQL недоступний або помилка:', err.message);
  }

  try {
    await runMongo(users, results);
    console.log('MongoDB: готово');
  } catch (err) {
    console.error('MongoDB недоступний або помилка:', err.message);
  }

  printTable(results);
}

main();
