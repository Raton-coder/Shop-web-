# MusicShop — Информационная система музыкального магазина

Учебный проект по практике (Модули 1–3): веб-приложение для оформления заказов на музыкальные инструменты с личным кабинетом клиента, панелью администратора и базой данных MySQL.

## Стек и структура проекта

* **Стек:** HTML5, CSS3 (адаптив `390×844 px`), Vanilla JS (`Fetch API`), PHP 8+ (PDO), MySQL (`musicshop_db`).
* **Файлы:**
* `main.html`, `login.html`, `register.html`, `dashboard.html`, `adminp.html` — страницы интерфейса.
* `css/style.css`, `js/main.js`, `img/slide-1.jpg`–`slide-4.jpg` — стили, клиентская логика и слайды.
* `api/` (`db.php`, `register.php`, `login.php`, `orders.php`, `admin_orders.php`) — серверные обработчики.
* `schema.sql`, `er-diagram.png` — схема БД и диаграмма связей.

## База данных (Модули 1 и 3)

База **`musicshop_db`** (3НФ) включает 3 таблицы с внешними ключами, индексами и ограничениями (`UNIQUE`, `CHECK`):

* **`users`** (`id`, `full_name`, `login` UK, `phone`, `email` UK, `password_hash`, `role`, `created_at`)
* **`products`** (`id`, `title` UK, `category`, `price`, `stock`)
* **`orders`** (`id`, `user_id` FK, `product_id` FK, `quantity`, `delivery_date`, `delivery_method`, `payment_method`, `status`, `created_at`)

```mermaid
erDiagram
USERS ||--o{ ORDERS : "оформляет"
PRODUCTS ||--o{ ORDERS : "входит в заказ" 
USERS {
int id PK
varchar login UK
varchar email UK
enum role
}

PRODUCTS {
int id PK
varchar title UK
decimal price
}

ORDERS {
int id PK
int user_id FK
int product_id FK
varchar status
}
```

## Сценарии и UI-гайд (Модули 2  3)
Роли: гость (просмотр слайдера, регистрация/вход с валидацией и проверкой уникальности логина), клиент (dashboard.html — оформление и список своих заказов), администратор (adminp.html — поиск, фильтр по статусу, пагинация по 5 записей, смена статуса).
UI-гайд: фон #f4f6fb, карточки #ffffff, текст #111827 / #4b5563, акцент #4f46e5, шрифт system-ui / Segoe UI / Roboto, контейнер max-width: 1120px, брейкпоинты 768px и 420px.
Оптимизации и UX: адаптив 390×844 px, слайдер на 4 фото (автопрокрутка 3 с + стрелки), сжатые изображения, :focus-visible, плавные transition и toast-уведомления.

## Оптимизация изображений  изображений (Модуль 2)

| Файл | Разрешение (px) | До сжатия | После сжатия | Формат |
| :--- | :--- | :--- | :--- | :--- |
| `img/slide-1.jpg` | `452 × 332` | ~1,4 МБ | 43 КБ | JPEG |
| `img/slide-2.jpg` | `452 × 332` | ~1,6 МБ | ~13 КБ | JPEG |
| `img/slide-3.jpg` | `452 × 332` | ~1,2 МБ | 26 КБ | JPEG |
| `img/slide-4.jpg` | `452 × 332` | ~1,5 МБ | 14 КБ | JPEG |


Запуск (XAMPP)
Поместите папку проекта в C:\xampp\htdocs\ и запустите Apache и MySQL.
Импортируйте schema.sql в http://localhost/phpmyadmin (создастся БД musicshop_db и тестовые данные). 

откройте папку через localhost/Shop-web-/main.htm 
клиент ivan_music user123 
админ admin123 admin
