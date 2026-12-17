'use strict';
// upload.js — приймає зображення аватара (multipart/form-data) через multer.
// Дозволені типи: JPEG, PNG, WEBP. Максимальний розмір: 2 MB. Файл зберігається в папці uploads/.
const path = require('path');
const multer = require('multer');

const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    // Ім'я файлу генерується на сервері: без пошкоджених або небезпечних символів з клієнта
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `avatar-${req.params.id}-${unique}${ALLOWED[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED[file.mimetype]) {
      return cb(Object.assign(new Error('Недозволений тип файлу'), { status: 400 }));
    }
    cb(null, true);
  },
});

module.exports = { avatarUpload: upload.single('avatar'), ALLOWED };
