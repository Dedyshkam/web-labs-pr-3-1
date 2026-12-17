'use strict';
// run-sql.js — виконує SQL-файли у PostgreSQL (аналог psql -f).
// Запуск: node scripts/run-sql.js sql/01_schema.sql sql/03_bulk_data.sql
// Змінна середовища PG_URL, за замовчуванням postgres://postgres:postgres@127.0.0.1:5432/lab4

const fs = require('fs');
const { Client } = require('pg');

const PG_URL = process.env.PG_URL || 'postgres://postgres:postgres@127.0.0.1:5432/lab4';

async function main() {
  const files = process.argv.slice(2);
  if (files.length === 0) {
    console.error('Вкажіть хоча б один SQL-файл');
    process.exit(1);
  }

  const client = new Client({ connectionString: PG_URL });
  await client.connect();
  for (const file of files) {
    const sql = fs.readFileSync(file, 'utf8');
    const started = Date.now();
    const result = await client.query(sql); // простий протокол: кілька інструкцій в одному рядку
    // result може бути масивом, якщо файл містить кілька інструкцій з SELECT
    const last = Array.isArray(result) ? result[result.length - 1] : result;
    console.log(`${file}: OK за ${Date.now() - started} мс` + (last.rows && last.rows.length ? `, рядків: ${last.rows.length}` : ''));
    if (last.rows && last.rows.length && last.rows.length <= 20) console.table(last.rows);
  }
  await client.end();
}

main().catch((err) => {
  console.error('Помилка:', err.message);
  process.exit(1);
});
