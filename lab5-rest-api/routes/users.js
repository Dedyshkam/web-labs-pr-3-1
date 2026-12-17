'use strict';
// users.js — CRUD для /api/users і завантаження аватара. Дані зберігаються в масиві у пам'яті.

const express = require('express');
const { userSchema } = require('../validation/userSchema');
const { validate } = require('../middleware/validate');
const { avatarUpload } = require('../middleware/upload');

const router = express.Router();

const users = [
  { id: 1, name: 'Євгеній Пугач', email: 'zhenia@example.com', age: 20, avatar: null },
  { id: 2, name: 'Анна Коваленко', email: 'anna@example.com', age: 24, avatar: null },
];
let nextId = 3;

// id з URL: додатне ціле число, інакше null
function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Повертає користувача з повним URL аватара (або null)
function present(user) {
  return { ...user, avatarUrl: user.avatar ? `/uploads/${user.avatar}` : null };
}

// Перевіряє id і знаходить користувача; при помилці відповідає сам і повертає null
function findUser(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: 'Некоректний id, очікується додатне ціле число' });
    return null;
  }
  const user = users.find((u) => u.id === id);
  if (!user) {
    res.status(404).json({ error: `Користувача з id=${id} не знайдено` });
    return null;
  }
  return user;
}

// GET /api/users
router.get('/', (req, res) => res.json(users.map(present)));

// GET /api/users/:id
router.get('/:id', (req, res) => {
  const user = findUser(req, res);
  if (user) res.json(present(user));
});

// POST /api/users
router.post('/', validate(userSchema), (req, res) => {
  const user = { id: nextId++, ...req.body, avatar: null };
  users.push(user);
  res.status(201).json(present(user));
});

// PUT /api/users/:id — повна заміна (аватар зберігається)
router.put('/:id', validate(userSchema), (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Некоректний id, очікується додатне ціле число' });
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return res.status(404).json({ error: `Користувача з id=${id} не знайдено` });
  users[index] = { id, ...req.body, avatar: users[index].avatar };
  res.json(present(users[index]));
});

// DELETE /api/users/:id
router.delete('/:id', (req, res) => {
  const user = findUser(req, res);
  if (!user) return;
  users.splice(users.indexOf(user), 1);
  res.json({ message: 'Користувача видалено', user: present(user) });
});

// POST /api/users/:id/avatar — завантаження аватара (multipart/form-data, поле "avatar")
router.post('/:id/avatar', (req, res) => {
  // Спершу перевіряємо id і наявність користувача, щоб не зберігати файл даремно
  if (!findUser(req, res)) return;
  avatarUpload(req, res, (err) => {
    if (err) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : err.status || 400;
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Файл завеликий (максимум 2 MB)' : err.message;
      return res.status(status).json({ error: msg });
    }
    if (!req.file) return res.status(400).json({ error: 'Файл не надіслано (поле "avatar")' });
    const user = users.find((u) => u.id === parseId(req.params.id));
    user.avatar = req.file.filename;
    res.status(201).json({ message: 'Аватар збережено', user: present(user) });
  });
});

module.exports = router;
