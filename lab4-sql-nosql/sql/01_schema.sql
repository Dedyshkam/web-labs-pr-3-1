-- 01_schema.sql — схема бази даних PostgreSQL для лабораторної №4
-- Таблиці users і orders, зв'язок один-до-багатьох через orders.user_id -> users.id

DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,   -- email унікальний для кожного користувача
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE orders (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id),   -- зовнішній ключ на users.id
    product     VARCHAR(255) NOT NULL,
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Індекс на зовнішній ключ прискорює JOIN і пошук замовлень користувача
CREATE INDEX idx_orders_user_id ON orders(user_id);
