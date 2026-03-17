<?php
session_start();
header('Content-Type: application/json');
require_once '../config/db.php';

// GET all requests
if ($_SERVER['REQUEST_METHOD'] == 'GET') {
    $sql = "SELECT * FROM blood_requests WHERE status = 'open' ORDER BY created_at DESC";
    $result = $conn->query($sql);
    
    $requests = [];
    while ($row = $result->fetch_assoc()) {
        $requests[] = $row;
    }

    echo json_encode(['success' => true, 'data' => $requests]);
}

// POST new request
if ($_SERVER['REQUEST_METHOD'] == 'POST' && isset($_SESSION['user_id'])) {
    $hospital = trim($_POST['hospital']);
    $blood_type = trim($_POST['blood_type']);
    $patient = trim($_POST['patient']);

    if (empty($hospital) || empty($blood_type) || empty($patient)) {
        echo json_encode(['success' => false, 'message' => 'جميع الحقول مطلوبة']);
        exit();
    }

    $sql = "INSERT INTO blood_requests (hospital, blood_type, patient, status) VALUES (?, ?, ?, 'open')";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("sss", $hospital, $blood_type, $patient);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'تم إضافة طلب الدم بنجاح']);
    } else {
        echo json_encode(['success' => false, 'message' => 'خطأ في إضافة الطلب']);
    }

    $stmt->close();
}

$conn->close();
?>
