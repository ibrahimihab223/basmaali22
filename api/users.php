<?php
session_start();
header('Content-Type: application/json');
require_once '../config/db.php';

// GET all users
if ($_SERVER['REQUEST_METHOD'] == 'GET') {
    $sql = "SELECT id, name, email, phone, blood_type, created_at FROM users ORDER BY created_at DESC";
    $result = $conn->query($sql);
    
    $users = [];
    while ($row = $result->fetch_assoc()) {
        $users[] = $row;
    }

    echo json_encode(['success' => true, 'data' => $users]);
}

$conn->close();
?>
