<?php
require_once 'db.php';
$data = json_decode(file_get_contents('php://input'), true) ?? [];
$login = trim($data['login'] ?? '');
$password = $data['password'] ?? '';

$stmt = $pdo->prepare('SELECT id, full_name, login, phone, email, password_hash, role FROM users WHERE login = ?');
$stmt->execute([$login]);
$user = $stmt->fetch();

// Поддержка как password_verify (для новых), так и прямого сравнения (для тестовых из schema.sql)
$isValid = $user && (password_verify($password, $user['password_hash']) || $password === $user['password_hash']);

if (!$isValid) {
    http_response_code(401);
    echo json_encode(['error' => 'Неверный логин или пароль'], JSON_UNESCAPED_UNICODE);
    exit;
}

unset($user['password_hash']);
echo json_encode([
    'user' => [
        'id' => (int) $user['id'],
        'fullName' => $user['full_name'],
        'login' => $user['login'],
        'phone' => $user['phone'],
        'email' => $user['email'],
        'role' => $user['role']
    ]
], JSON_UNESCAPED_UNICODE);