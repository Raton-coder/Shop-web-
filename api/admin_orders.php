<?php
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query('
SELECT o.id, u.login AS userLogin, u.full_name AS fullName, u.phone,
p.title AS instrument, o.quantity, o.delivery_date AS deliveryDate,
o.delivery_method AS deliveryMethod, o.payment_method AS paymentMethod, o.status
FROM orders o
JOIN users u ON o.user_id = u.id
JOIN products p ON o.product_id = p.id
ORDER BY o.id DESC
');
    echo json_encode(['orders' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true) ?? [];
    $id = (int) ($data['id'] ?? 0);
    $status = trim($data['status'] ?? '');
    $allowed = ['Новый', 'В обработке', 'Готов к выдаче', 'Отменён'];

    if (!$id || !in_array($status, $allowed, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Некорректные данные статуса'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $stmt = $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?');
    $stmt->execute([$status, $id]);
    echo json_encode(['success' => true], JSON_UNESCAPED_UNICODE);
}
