<?php
require_once 'db.php';

$data = json_decode(file_get_contents('php://input'), true) ?? [];
$fullName = trim($data['fullName'] ?? '');
$login = trim($data['login'] ?? '');
$phone = trim($data['phone'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (
    mb_strlen($fullName) < 5 || !preg_match('/^[a-zA-Z0-9_]{3,20}$/', $login) ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6
) {
    http_response_code(400);
    echo json_encode(['error' => 'Проверьте корректность заполнения всех полей'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Проверка уникальности логина и email
$stmt = $pdo->prepare('SELECT id FROM users WHERE login = ? OR email = ?');
$stmt->execute([$login, $email]);
if ($stmt->fetch()) {
    http_response_code(409);
    echo json_encode(['error' => 'Этот логин или email уже занят'], JSON_UNESCAPED_UNICODE);
    exit;
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$insert = $pdo->prepare('INSERT INTO users (full_name, login, phone, email, password_hash, role) VALUES (?, ?, ?, ?, ?, "user")');
$insert->execute([$fullName, $login, $phone, $email, $hash]);

echo json_encode([
    'user' => [
        'id' => (int) $pdo->lastInsertId(),
        'fullName' => $fullName,
        'login' => $login,
        'phone' => $phone,
        'email' => $email,
        'role' => 'user'
    ]
], JSON_UNESCAPED_UNICODE);
