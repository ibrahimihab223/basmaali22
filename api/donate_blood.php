<?php
session_start();
header('Content-Type: application/json');
require_once '../config/db.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'يجب تسجيل الدخول']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $user_id = $_SESSION['user_id'];
    $hospital = trim($_POST['hospital']);
    $blood_type = trim($_POST['blood_type']);
    $donation_date = trim($_POST['donation_date']);

    if (empty($hospital) || empty($blood_type) || empty($donation_date)) {
        echo json_encode(['success' => false, 'message' => 'جميع الحقول مطلوبة']);
        exit();
    }

    $sql = "INSERT INTO blood_donations (user_id, hospital, blood_type, donation_date) VALUES (?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("isss", $user_id, $hospital, $blood_type, $donation_date);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'تم حفظ التبرع بالدم بنجاح']);
    } else {
        echo json_encode(['success' => false, 'message' => 'خطأ في حفظ التبرع']);
    }

    $stmt->close();
}

// GET request to fetch donations
if ($_SERVER['REQUEST_METHOD'] == 'GET') {
    $user_id = $_SESSION['user_id'];
    $sql = "SELECT * FROM blood_donations WHERE user_id = ? ORDER BY donation_date DESC";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $donations = [];
    while ($row = $result->fetch_assoc()) {
        $donations[] = $row;
    }

    echo json_encode(['success' => true, 'data' => $donations]);
    $stmt->close();
}

$conn->close();
?>
