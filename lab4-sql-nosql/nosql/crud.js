'use strict';
// crud.js — операції з MongoDB для колекції users з вкладеним масивом orders.
// Операції: insertOne, find, updateOne (додавання і зміна замовлення), updateOne з $pull (видалення замовлення).
//
// Запуск: node nosql/crud.js
// Змінні середовища: MONGO_URL (за замовчуванням mongodb://127.0.0.1:27017), MONGO_DB (lab4)

const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.MONGO_DB || 'lab4';
const TEST_EMAIL = 'test.user@example.com';

async function main() {
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const users = client.db(DB_NAME).collection('users');

  // Унікальний індекс на email, щоб не створювати дублікати
  await users.createIndex({ email: 1 }, { unique: true });
  // Індекс на вкладені замовлення (multikey), щоб пошук і зміна за orders.id були швидкими
  await users.createIndex({ 'orders.id': 1 });

  // 0. Прибираємо тестового користувача з попереднього запуску
  await users.deleteOne({ email: TEST_EMAIL });

  // 1. insertOne: створюємо користувача з початковим замовленням
  const insertRes = await users.insertOne({
    id: 100001,
    name: 'Тестовий Користувач',
    email: TEST_EMAIL,
    created_at: new Date(),
    orders: [
      { id: 900001, product: 'Ноутбук', quantity: 1, created_at: new Date() },
    ],
  });
  console.log('insertOne ->', insertRes.insertedId);

  // 2. find: знаходимо користувача за email
  const found = await users.findOne({ email: TEST_EMAIL }, { projection: { _id: 0, name: 1, email: 1, orders: 1 } });
  console.log('find ->', JSON.stringify(found, null, 2));

  // 3. updateOne з $push: додаємо нове замовлення в масив orders
  const pushRes = await users.updateOne(
    { email: TEST_EMAIL },
    { $push: { orders: { id: 900002, product: 'Миша', quantity: 2, created_at: new Date() } } }
  );
  console.log('updateOne ($push) -> modified:', pushRes.modifiedCount);

  // 4. updateOne з позиційним оператором $: змінюємо кількість у конкретному замовленні
  const setRes = await users.updateOne(
    { email: TEST_EMAIL, 'orders.id': 900001 },
    { $set: { 'orders.$.quantity': 3 } }
  );
  console.log('updateOne ($set orders.$) -> modified:', setRes.modifiedCount);

  // 5. updateOne з $pull: видаляємо замовлення з масиву orders за id
  const pullRes = await users.updateOne(
    { email: TEST_EMAIL },
    { $pull: { orders: { id: 900001 } } }
  );
  console.log('updateOne ($pull) -> modified:', pullRes.modifiedCount);

  const after = await users.findOne({ email: TEST_EMAIL }, { projection: { _id: 0, orders: 1 } });
  console.log('orders після $pull ->', JSON.stringify(after.orders));

  await client.close();
}

main().catch((err) => {
  console.error('Помилка:', err.message);
  process.exit(1);
});
