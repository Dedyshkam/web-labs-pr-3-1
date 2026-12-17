# Лабораторні роботи з веб-розробки

Репозиторій містить п'ять лабораторних робіт. Кожна у своїй папці. Звіт у форматі PDF (`report.pdf`) відкривається з головної сторінки; вихідний текст у `report.md`.

**Студент:** Пугач Євгеній Сергійович
**Група:** ПР-3-1
**Викладач:** Віталій Віталійович Поляков

## Зміст

| Папка | Робота | Технології | Статус |
|---|---|---|---|
| [lab1-html-css-js](lab1-html-css-js/index.html) | ЛР1: HTML, CSS, JavaScript | HTML5, CSS3, JS | Виконано повністю |
| [lab2-frameworks](lab2-frameworks/index.html) | ЛР2: React, Angular, Vue | Vite, Angular CLI, Pinia | Виконано повністю |
| [lab3-express-server](lab3-express-server/index.html) | ЛР3: Node.js та Express | Express 5, body-parser, morgan | Виконано повністю |
| [lab4-sql-nosql](lab4-sql-nosql/index.html) | ЛР4: SQL та NoSQL | PostgreSQL, MongoDB | Частково: перевірено на локальних вбудованих серверах |
| [lab5-rest-api](lab5-rest-api/index.html) | ЛР5: RESTful API | Express 5, joi, Postman | Виконано повністю |

Кожна папка містить `report.md` зі структурою: титульний блок, мета, хід роботи, код, результати тестування, висновки.

## Вимоги

- Node.js 18+ (у роботах перевірено на Node.js 24) і npm
- Python 3 (лише для локального статичного сервера в ЛР1, за бажанням)
- Для ЛР4: PostgreSQL та MongoDB (локально або на сервері)

## Початок роботи

Відкрийте файл `index.html` у цій папці (подвійний клік). Це головна сторінка з посиланнями на кожну лабораторну. Усередині кожної папки є свій `index.html` зі вказівками запуску та посиланням назад на головну.

## Запуск

### ЛР1: HTML, CSS, JavaScript

Просто відкрийте файл у браузері:

```powershell
cd lab1-html-css-js
start index.html
```

Або запустіть локальний сервер:

```powershell
cd lab1-html-css-js
python -m http.server 8000
```

Відкрийте http://localhost:8000/index.html.

### ЛР2: React, Angular, Vue

Кожен проєкт встановлюється окремо.

```powershell
cd lab2-frameworks\react-app
npm install
npm run dev
```

```powershell
cd lab2-frameworks\vue-app
npm install
npm run dev
```

```powershell
cd lab2-frameworks\angular-app
npm install
npm start
```

Адреси вказані в консолі (зазвичай React і Vue на http://localhost:5173, Angular на http://localhost:4200). Збірка: `npm run build`.

### ЛР3: Node.js та Express

```powershell
cd lab3-express-server
npm install
npm start
```

Сервер працює на http://localhost:3000. Тестові запити (в іншому вікні PowerShell або Git Bash):

```powershell
bash test-requests.sh
```

### ЛР4: SQL та NoSQL

Потрібні запущені PostgreSQL і MongoDB. Змінні за замовчуванням: `postgres://postgres:postgres@127.0.0.1:5432/lab4` і `mongodb://127.0.0.1:27017`. Адреси можна змінити через `PG_URL` і `MONGO_URL`.

```powershell
cd lab4-sql-nosql
npm install
npm run generate          # створює sql/03_bulk_data.sql (10 000 користувачів)
npm run sql:init          # схема + масове заповнення + демонстраційні CRUD-запити
npm run nosql:crud        # операції MongoDB: insertOne, find, updateOne, $pull
npm run bench             # порівняння часу PostgreSQL і MongoDB
```

Якщо PostgreSQL слухає інший порт, задайте `PG_URL` перед запуском, наприклад:

```powershell
$env:PG_URL = "postgres://postgres:postgres@127.0.0.1:5432/lab4"
$env:MONGO_URL = "mongodb://127.0.0.1:27017"
npm run sql:init
```

### ЛР5: RESTful API

```powershell
cd lab5-rest-api
npm install
npm start                 # або npm run dev (з nodemon)
```

API доступний на http://localhost:3000/api/users. Тестування:

- Curl: у папці `lab5-rest-api` запустіть `bash tests/curl-tests.sh`.
- Postman: імпортуйте `postman/users-api.postman_collection.json` (Import → File).

## Примітки

- Папки `node_modules` не входять у архів. Їх створює `npm install`.
- У ЛР4 файл `sql/03_bulk_data.sql` згенеровано скриптом, його можна перегенерувати командою `npm run generate`.
- Контактні дані у футері ЛР2 вказано: пошта і телефон автора.
