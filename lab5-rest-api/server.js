'use strict';
// server.js — RESTful API для користувачів (Express). Порт 3000 або PORT з середовища.

const path = require('path');
const express = require('express');
const usersRouter = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// Розбір JSON-тіла запиту (вбудований у Express)
app.use(express.json());
// Завантажені аватари віддаються як статичні файли
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/users', usersRouter);

// 404 для невідомих маршрутів — у JSON
app.use((req, res) => {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.originalUrl} не знайдено` });
});

// Централізована обробка помилок
app.use((err, req, res, next) => {
  // Некоректний JSON у тілі запиту
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Некоректний JSON у тілі запиту' });
  }
  console.error(err);
  res.status(500).json({ error: 'Внутрішня помилка сервера' });
});

app.listen(PORT, () => {
  console.log(`REST API запущено: http://localhost:${PORT}/api/users`);
});
