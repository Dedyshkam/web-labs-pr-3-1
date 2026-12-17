// server.js — персональний сайт на Node.js + Express (порт 3000).
// Маршрути повертають HTML (сторінки) або JSON (дані і форма), є логування, 404 і централізована обробка помилок.
const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Логування: метод, шлях, статус, час обробки
app.use(morgan('dev'));
// 2. Статичні файли (CSS) з папки public
app.use(express.static(path.join(__dirname, 'public')));
// 3. Розбір JSON-тіла; некоректний JSON обробить error handler нижче
app.use(bodyParser.json({ limit: '10kb' }));

// Дані: фільми й книги (GET /data повертає масив об'єктів)
const items = [
  { id: 1, type: 'фільм', title: 'Джуманджі: Наступний рівень', year: 2019, genre: 'пригоди' },
  { id: 2, type: 'фільм', title: 'Червоне сповіщення', year: 2021, genre: 'бойовик' },
  { id: 3, type: 'фільм', title: 'Форсаж: Хоббс і Шоу', year: 2019, genre: 'бойовик' },
  { id: 4, type: 'книга', title: 'Гаррі Поттер і філософський камінь', year: 1997, genre: 'фентезі' },
];
const messages = [];
let nextMessageId = 1;

// Спільний HTML-шаблон сторінок сайту
function layout(title, body) {
  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — Євгеній Пугач</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="top">
    <a class="brand" href="/">Євгеній Пугач</a>
    <nav>
      <a href="/">Головна</a>
      <a href="/about">Про мене</a>
      <a href="/data">Дані (JSON)</a>
      <a href="/contact">Зв'язок</a>
    </nav>
  </header>
  <main>${body}</main>
  <footer><p>ПР-3-1 · ЛР3 · Node.js + Express · ${new Date().getFullYear()}</p></footer>
</body>
</html>`;
}

// Маршрут GET /
app.get('/', (req, res) => {
  res.type('html').send(layout('Головна', `
    <section class="hero">
      <h1>Привіт, я Євгеній</h1>
      <p>Студент групи ПР-3-1. Пишу код, тренуюсь, граю в сюжетні фільми і маю орла на грудях і руки з грецькою міфологією.</p>
      <a class="btn" href="/about">Далі про мене</a>
    </section>`));
});

// Маршрут GET /about
app.get('/about', (req, res) => {
  res.type('html').send(layout('Про мене', `
    <section class="card">
      <h2>Про мене</h2>
      <p>Тату-салон «Ламарч», Київ, вул. Володимирська, 89. Орел на грудях, руки з грецькою міфологією,
         зараз ескіз на спину. Завжди з одним майстром.</p>
      <p>Вільний час: спорт, програмування, робота, фільми «Джуманджі», «Форсаж» і Гоґвортс.</p>
    </section>`));
});

// Маршрут GET /data — JSON-масив об'єктів
app.get('/data', (req, res) => {
  res.json(items);
});

// Маршрут POST /submit — приймає JSON { name, email, message }, валідує
app.post('/submit', (req, res) => {
  const body = req.body || {};
  const errors = [];
  if (typeof body.name !== 'string' || body.name.trim().length < 2) errors.push('name: мінімум 2 символи');
  if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) errors.push('email: некоректна адреса');
  if (typeof body.message !== 'string' || body.message.trim().length === 0 || body.message.length > 500) errors.push('message: від 1 до 500 символів');
  if (errors.length) return res.status(400).json({ error: 'Невалідні дані', details: errors });

  const entry = { id: nextMessageId++, name: body.name.trim(), email: body.email.trim(), message: body.message.trim(), createdAt: new Date().toISOString() };
  messages.push(entry);
  res.status(201).json({ message: 'Повідомлення прийнято', data: entry });
});

// Сторінка контакту (HTML-форма відправляє JSON через fetch)
app.get('/contact', (req, res) => {
  res.type('html').send(layout('Зв\'язок', `
    <section class="card">
      <h2>Напишіть мені</h2>
      <form id="contact">
        <label>Ім'я <input name="name" required minlength="2"></label>
        <label>Email <input name="email" type="email" required></label>
        <label>Повідомлення <textarea name="message" required maxlength="500"></textarea></label>
        <button type="submit">Надіслати</button>
        <p id="result" role="status"></p>
      </form>
    </section>
    <script>
      document.getElementById('contact').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        const r = await fetch('/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        const j = await r.json();
        document.getElementById('result').textContent = r.ok ? j.message : 'Помилка: ' + j.details.join('; ');
      });
    </script>`));
});

// 404: для API і JSON-запитів — JSON, для сторінок — HTML
app.use((req, res) => {
  const wantsJson = req.path.startsWith('/api') || req.accepts(['html', 'json']) === 'json';
  if (wantsJson) return res.status(404).json({ error: 'Не знайдено', path: req.originalUrl });
  res.status(404).type('html').send(layout('Сторінку не знайдено', `
    <section class="card">
      <h1>404</h1>
      <p>Сторінку <code>${req.path}</code> не знайдено. Можливо, її перемістили або адреса з помилкою.</p>
      <a class="btn" href="/">На головну</a>
    </section>`));
});

// Централізована обробка помилок (4 аргументи)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Некоректний JSON у тілі запиту' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Тіло запиту завелике (ліміт 10 KB)' });
  }
  console.error(err);
  res.status(500).json({ error: 'Внутрішня помилка сервера' });
});

app.listen(PORT, () => console.log(`Сайт запущено: http://localhost:${PORT}`));
