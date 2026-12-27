CREATE DATABASE IF NOT EXISTS musicshop_db
 CHARACTER SET utf8mb4
 COLLATE utf8mb4_unicode_ci;

USE musicshop_db;

CREATE TABLE users (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 full_name VARCHAR(150) NOT NULL,
 login VARCHAR(50) NOT NULL,
 phone VARCHAR(25) NOT NULL,
 email VARCHAR(100) NOT NULL,
 password_hash VARCHAR(255) NOT NULL,
 role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT uq_users_login UNIQUE (login),
 CONSTRAINT uq_users_email UNIQUE (email)
 ) ENGINE=InnoDB;

CREATE TABLE products (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
title VARCHAR(150) NOT NULL,
 category VARCHAR(80) NOT NULL,
 price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
 stock INT UNSIGNED NOT NULL DEFAULT 10,
 CONSTRAINT uq_products_title UNIQUE (title),
CONSTRAINT chk_products_price CHECK (price >= 0)
 ) ENGINE=InnoDB;

CREATE TABLE orders (
id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
user_id INT UNSIGNED NOT NULL,
product_id INT UNSIGNED NOT NULL,
quantity INT UNSIGNED NOT NULL DEFAULT 1,
delivery_date DATE NOT NULL,
delivery_method VARCHAR(80) NOT NULL,
payment_method VARCHAR(80) NOT NULL,
status VARCHAR(30) NOT NULL DEFAULT 'Новый',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT fk_orders_user FOREIGN KEY (user_id)
REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
CONSTRAINT fk_orders_product FOREIGN KEY (product_id)
REFERENCES products(id) ON DELETE RESTRICT ON UPDATE CASCADE,
CONSTRAINT chk_orders_quantity CHECK (quantity > 0),
CONSTRAINT chk_orders_status CHECK (
status IN ('Новый', 'В обработке', 'Готов к выдаче', 'Отменён')
)
) ENGINE=InnoDB;

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_delivery_date ON orders(delivery_date);

INSERT INTO users (id, full_name, login, phone, email, password_hash, role) VALUES
(1, 'Администратор Системы', 'admin', '+7 (999) 000-00-00', 'admin@musicshop.ru', 'admin123', 'admin'),
(2, 'Иванов Иван Иванович', 'ivan_music', '+7 (999) 123-45-67', 'ivan@example.ru', 'user123', 'user'),
(3, 'Смирнова Анна Сергеевна', 'smirnova_a', '+7 (916) 555-34-12', 'smirnova@example.ru', 'user123', 'user'),
(4, 'Козлов Дмитрий Олегович', 'kozlov_d', '+7 (903) 777-88-99', 'kozlov@example.ru', 'user123', 'user');

INSERT INTO products (id, title, category, price, stock) VALUES
(1, 'Электрогитара Fender Player Stratocaster', 'Гитары', 89900.00, 5),
(2, 'Акустическая гитара Yamaha F310', 'Гитары', 21500.00, 12),
(3, 'Цифровое пианино Roland FP-30X', 'Клавишные', 78500.00, 4),
(4, 'Студийный микрофон Audio-Technica AT2020', 'Студийное оборудование', 14900.00, 15),
(5, 'Ударная установка Tama Imperialstar', 'Ударные', 94000.00, 2);

INSERT INTO orders (id, user_id, product_id, quantity, delivery_date, delivery_method, payment_method, status) VALUES
(101, 2, 1, 1, '2026-12-18', 'Самовывоз из магазина', 'Картой онлайн', 'Новый'),
(102, 3, 3, 1, '2026-12-20', 'Доставка курьером', 'При получении', 'В обработке'),
(103, 4, 4, 2, '2026-12-17', 'Самовывоз из магазина', 'Картой онлайн', 'Готов к выдаче');
