<?php
header('Content-Type: application/json');
require_once '../config/db.php';

// GET all hospitals
if ($_SERVER['REQUEST_METHOD'] == 'GET') {
    $sql = "SELECT * FROM hospitals ORDER BY name ASC";
    $result = $conn->query($sql);
    
    $hospitals = [];
    while ($row = $result->fetch_assoc()) {
        $hospitals[] = $row;
    }

    echo json_encode(['success' => true, 'data' => $hospitals]);
}

// POST new hospital (admin only)
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    session_start();
    
    if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] != 'admin') {
        echo json_encode(['success' => false, 'message' => 'غير مصرح']);
        exit();
    }

    $name = trim($_POST['name']);
    $location = trim($_POST['location']);
    $phone = trim($_POST['phone']);

    if (empty($name) || empty($location) || empty($phone)) {
        echo json_encode(['success' => false, 'message' => 'جميع الحقول مطلوبة']);
        exit();
    }

    $sql = "INSERT INTO hospitals (name, location, phone) VALUES (?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("sss", $name, $location, $phone);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'تم إضافة المستشفى بنجاح']);
    } else {
        echo json_encode(['success' => false, 'message' => 'خطأ في إضافة المستشفى']);
    }

    $stmt->close();
}

$conn->close();
?>
