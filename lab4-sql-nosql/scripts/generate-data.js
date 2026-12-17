'use strict';
// generate-data.js — генератор 10 000 тестових користувачів і їхніх замовлень.
// Дані детерміновані (фіксований seed), тож однаковий запуск дає однакові дані.
// Використовується і для SQL (PostgreSQL), і для NoSQL (MongoDB).
//
// Запуск: node scripts/generate-data.js  -> створює sql/03_bulk_data.sql

const fs = require('fs');
const path = require('path');

const USER_COUNT = 10000;
const FIRST_NAMES = ['Олена', 'Андрій', 'Марія', 'Іван', 'Наталія', 'Дмитро', 'Оксана', 'Павло', 'Юлія', 'Максим'];
const LAST_NAMES = ['Коваль', 'Шевченко', 'Бондар', 'Мельник', 'Ковальчук', 'Поліщук', 'Гриценко', 'Лисенко'];
const PRODUCTS = ['Ноутбук', 'Смартфон', 'Навушники', 'Монітор', 'Клавіатура', 'Миша', 'Принтер', 'Планшет'];

// Генератор псевдовипадкових чисел (лінійний конгруентний), повертає число від 0 до 1
function makeRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pick(rnd, arr) {
  return arr[Math.floor(rnd() * arr.length)];
}

// Формує набір даних: масив користувачів, у кожного масив замовлень (1–3 штуки)
function generateDataset(userCount = USER_COUNT, seed = 42) {
  const rnd = makeRandom(seed);
  const baseDate = Date.UTC(2024, 0, 1);
  const users = [];
  let orderSeq = 0; // глобальний лічильник id замовлень

  for (let i = 1; i <= userCount; i++) {
    const createdAt = new Date(baseDate + Math.floor(rnd() * 365) * 86400000);
    const orderCount = 1 + Math.floor(rnd() * 3);
    const orders = [];

    for (let j = 0; j < orderCount; j++) {
      orders.push({
        id: ++orderSeq,
        product: pick(rnd, PRODUCTS),
        quantity: 1 + Math.floor(rnd() * 5),
        created_at: createdAt,
      });
    }

    users.push({
      id: i,
      name: `${pick(rnd, FIRST_NAMES)} ${pick(rnd, LAST_NAMES)}`,
      email: `user${i}@example.com`,
      created_at: createdAt,
      orders,
    });
  }
  return users;
}

// Екранування рядка для SQL: одинарні лапки подвоюються
function sqlStr(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function sqlDate(date) {
  return `'${date.toISOString()}'`;
}

// Перетворює набір даних на SQL-скрипт з пакетними INSERT (по 1000 рядків)
function toSql(users, batchSize = 1000) {
  const lines = [];
  lines.push('-- 03_bulk_data.sql — згенеровано scripts/generate-data.js. Не редагувати вручну.');
  lines.push('');

  // Користувачі
  for (let start = 0; start < users.length; start += batchSize) {
    const chunk = users.slice(start, start + batchSize);
    const values = chunk
      .map((u) => `(${u.id}, ${sqlStr(u.name)}, ${sqlStr(u.email)}, ${sqlDate(u.created_at)})`)
      .join(',\n');
    lines.push('INSERT INTO users (id, name, email, created_at) VALUES');
    lines.push(values + ';');
  }
  lines.push('');

  // Замовлення (з розгортанням вкладеного масиву orders)
  const allOrders = [];
  for (const u of users) {
    for (const o of u.orders) allOrders.push({ ...o, user_id: u.id });
  }
  for (let start = 0; start < allOrders.length; start += batchSize) {
    const chunk = allOrders.slice(start, start + batchSize);
    const values = chunk
      .map((o) => `(${o.id}, ${o.user_id}, ${sqlStr(o.product)}, ${o.quantity}, ${sqlDate(o.created_at)})`)
      .join(',\n');
    lines.push('INSERT INTO orders (id, user_id, product, quantity, created_at) VALUES');
    lines.push(values + ';');
  }
  lines.push('');

  // Синхронізація послідовностей SERIAL після явних id
  lines.push("SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));");
  lines.push("SELECT setval(pg_get_serial_sequence('orders', 'id'), (SELECT MAX(id) FROM orders));");
  lines.push('');
  return lines.join('\n');
}

module.exports = { generateDataset, toSql, USER_COUNT };

if (require.main === module) {
  const users = generateDataset();
  const sql = toSql(users);
  const outFile = path.join(__dirname, '..', 'sql', '03_bulk_data.sql');
  fs.writeFileSync(outFile, sql, 'utf8');
  const orderCount = users.reduce((n, u) => n + u.orders.length, 0);
  console.log(`Користувачів: ${users.length}, замовлень: ${orderCount}`);
  console.log(`Файл: ${outFile}`);
}
