-- 02_crud.sql — демонстраційні запити: INSERT, SELECT з JOIN, UPDATE, DELETE
-- Скрипт можна запускати повторно: INSERT користувача використовує ON CONFLICT.

-- 1. INSERT користувача (повторний запуск не створює дубль завдяки ON CONFLICT)
INSERT INTO users (name, email)
VALUES ('Тестовий Користувач', 'test.user@example.com')
ON CONFLICT (email) DO NOTHING;

-- 2. INSERT замовлення для цього користувача (user_id береться з таблиці users)
INSERT INTO orders (user_id, product, quantity)
VALUES (
    (SELECT id FROM users WHERE email = 'test.user@example.com'),
    'Ноутбук',
    1
);

-- 3. SELECT з JOIN: користувач разом із його замовленнями
SELECT u.id AS user_id,
       u.name,
       u.email,
       o.id AS order_id,
       o.product,
       o.quantity,
       o.created_at
FROM users u
JOIN orders o ON o.user_id = u.id
WHERE u.email = 'test.user@example.com';

-- 4. UPDATE: змінюємо кількість товару в замовленні
UPDATE orders
SET quantity = 3
WHERE product = 'Ноутбук'
  AND user_id = (SELECT id FROM users WHERE email = 'test.user@example.com');

-- 5. DELETE замовлення (сам користувач залишається)
DELETE FROM orders
WHERE product = 'Ноутбук'
  AND user_id = (SELECT id FROM users WHERE email = 'test.user@example.com');
