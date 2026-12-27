<?php
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $login = trim($_GET['login'] ?? '');
    $stmt = $pdo->prepare('
SELECT o.id, p.title AS instrument, o.quantity, o.delivery_date AS deliveryDate,
o.delivery_method AS deliveryMethod, o.payment_method AS paymentMethod, o.status
FROM orders o
JOIN users u ON o.user_id = u.id
JOIN products p ON o.product_id = p.id
WHERE u.login = ?
ORDER BY o.id DESC
');
    $stmt->execute([$login]);
    echo json_encode(['orders' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true) ?? [];
    $login = trim($data['userLogin'] ?? '');
    $instrument = trim($data['instrument'] ?? '');
    $quantity = (int) ($data['quantity'] ?? 0);
    $deliveryDate = trim($data['deliveryDate'] ?? '');
    $deliveryMethod = trim($data['deliveryMethod'] ?? '');
    $paymentMethod = trim($data['paymentMethod'] ?? '');

    if (!$login || !$instrument || $quantity <= 0 || !$deliveryDate || !$deliveryMethod || !$paymentMethod) {
        http_response_code(400);
        echo json_encode(['error' => 'Заполните все обязательные поля заказа'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $uStmt = $pdo->prepare('SELECT id FROM users WHERE login = ?');
    $uStmt->execute([$login]);
    $user = $uStmt->fetch();

    // Ищем инструмент в таблице products или добавляем, если его ещё неn
    $pStmt = $pdo->prepare('SELECT id FROM products WHERE title = ?');
    $pStmt->execute([$instrument]);
    $product = $pStmt->fetch();

    if (!$product) {
        $insProd = $pdo->prepare('INSERT INTO products (title, category, price, stock) VALUES (?, "Инструменты", 0, 10)');
        $insProd->execute([$instrument]);
        $productId = (int) $pdo->lastInsertId();
    } else {
        $productId = (int) $product['id'];
    }

    $insOrder = $pdo->prepare('
INSERT INTO orders (user_id, product_id, quantity, delivery_date, delivery_method, payment_method, status)
VALUES (?, ?, ?, ?, ?, ?, "Новый")
');
    $insOrder->execute([$user['id'], $productId, $quantity, $deliveryDate, $deliveryMethod, $paymentMethod]);
    echo json_encode(['id' => (int) $pdo->lastinsertid()]), JSON_UNESCAPED_UNICODE;
}