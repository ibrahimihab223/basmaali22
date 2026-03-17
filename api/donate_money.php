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
    $charity = trim($_POST['charity']);
    $amount = trim($_POST['amount']);
    $donation_date = trim($_POST['donation_date']);

    if (empty($charity) || empty($amount) || empty($donation_date)) {
        echo json_encode(['success' => false, 'message' => 'جميع الحقول مطلوبة']);
        exit();
    }

    if (!is_numeric($amount) || $amount <= 0) {
        echo json_encode(['success' => false, 'message' => 'المبلغ يجب أن يكون رقماً موجباً']);
        exit();
    }

    $sql = "INSERT INTO money_donations (user_id, charity, amount, donation_date) VALUES (?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("isds", $user_id, $charity, $amount, $donation_date);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'تم حفظ التبرع المالي بنجاح']);
    } else {
        echo json_encode(['success' => false, 'message' => 'خطأ في حفظ التبرع']);
    }

    $stmt->close();
}

// GET request to fetch donations
if ($_SERVER['REQUEST_METHOD'] == 'GET') {
    $user_id = $_SESSION['user_id'];
    $sql = "SELECT * FROM money_donations WHERE user_id = ? ORDER BY donation_date DESC";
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
