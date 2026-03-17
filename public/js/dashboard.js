// Dashboard JavaScript

let currentUser = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    initializeNavigation();
    loadDashboardData();
    setupForms();
});

// Navigation between pages
function navigateTo(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    
    // Show selected page
    const targetPage = document.getElementById(page);
    if (targetPage) {
        targetPage.classList.remove('hidden');
    }

    // Update active menu item
    document.querySelectorAll('.sidebar nav a').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-page="${page}"]`).classList.add('active');

    // Load page-specific data
    if (page === 'donate-blood') {
        loadHospitals();
        loadBloodDonations();
    } else if (page === 'donate-money') {
        loadMoneyDonations();
    } else if (page === 'blood-requests') {
        loadBloodRequests();
    } else if (page === 'users') {
        loadUsers();
    } else if (page === 'hospitals') {
        loadHospitals();
    }
}

// Initialize navigation clicks
function initializeNavigation() {
    document.querySelectorAll('.sidebar nav a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.dataset.page;
            navigateTo(page);
        });
    });
}

// Load dashboard data
async function loadDashboardData() {
    try {
        const response = await fetch('../../api/check_auth.php');
        const data = await response.json();
        if (data.logged_in) {
            document.getElementById('userName').textContent = data.user_name || 'مستخدم';
            currentUser = data;
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

// Load hospitals for dropdown
async function loadHospitals() {
    try {
        const response = await apiCall('../../api/hospitals.php', 'GET');
        if (response.success) {
            const select = document.getElementById('hospital');
            const table = document.getElementById('hospitalsTable');
            
            // Clear options except the first placeholder
            if (select) {
                select.innerHTML = '<option value="">اختر المستشفى</option>';
                response.data.forEach(hospital => {
                    const option = document.createElement('option');
                    option.value = hospital.name;
                    option.textContent = hospital.name;
                    select.appendChild(option);
                });
            }

            // Populate table
            if (table) {
                const tbody = table.querySelector('tbody');
                tbody.innerHTML = '';
                response.data.forEach(hospital => {
                    const row = tbody.insertRow();
                    row.innerHTML = `
                        <td>${hospital.name}</td>
                        <td>${hospital.location}</td>
                        <td>${hospital.phone}</td>
                    `;
                });
            }
        }
    } catch (error) {
        console.error('Error loading hospitals:', error);
    }
}

// Load blood donations
async function loadBloodDonations() {
    try {
        const response = await apiCall('../../api/donate_blood.php', 'GET');
        if (response.success) {
            const table = document.getElementById('bloodDonationsTable');
            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';

            if (response.data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center">لا توجد تبرعات حتى الآن</td></tr>';
            } else {
                response.data.forEach(donation => {
                    const row = tbody.insertRow();
                    row.innerHTML = `
                        <td>${donation.hospital}</td>
                        <td>${donation.blood_type}</td>
                        <td>${formatDate(donation.donation_date)}</td>
                    `;
                });
            }
        }
    } catch (error) {
        console.error('Error loading blood donations:', error);
    }
}

// Load money donations
async function loadMoneyDonations() {
    try {
        const response = await apiCall('../../api/donate_money.php', 'GET');
        if (response.success) {
            const table = document.getElementById('moneyDonationsTable');
            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';

            if (response.data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center">لا توجد تبرعات حتى الآن</td></tr>';
            } else {
                response.data.forEach(donation => {
                    const row = tbody.insertRow();
                    row.innerHTML = `
                        <td>${donation.charity}</td>
                        <td>${donation.amount} ريال</td>
                        <td>${formatDate(donation.donation_date)}</td>
                    `;
                });
            }
        }
    } catch (error) {
        console.error('Error loading money donations:', error);
    }
}

// Load blood requests
async function loadBloodRequests() {
    try {
        const response = await apiCall('../../api/blood_requests.php', 'GET');
        if (response.success) {
            const table = document.getElementById('bloodRequestsTable');
            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';

            if (response.data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center">لا توجد طلبات حالياً</td></tr>';
            } else {
                response.data.forEach(request => {
                    const row = tbody.insertRow();
                    row.innerHTML = `
                        <td>${request.hospital}</td>
                        <td>${request.blood_type}</td>
                        <td>${request.patient}</td>
                        <td><span style="background-color: #27ae60; color: white; padding: 0.25rem 0.5rem; border-radius: 4px;">${request.status}</span></td>
                    `;
                });
            }
        }
    } catch (error) {
        console.error('Error loading blood requests:', error);
    }
}

// Load users
async function loadUsers() {
    try {
        const response = await apiCall('../../api/users.php', 'GET');
        if (response.success) {
            const table = document.getElementById('usersTable');
            const tbody = table.querySelector('tbody');
            tbody.innerHTML = '';

            if (response.data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center">لا توجد مستخدمين</td></tr>';
            } else {
                response.data.forEach(user => {
                    const row = tbody.insertRow();
                    row.innerHTML = `
                        <td>${user.name}</td>
                        <td>${user.email}</td>
                        <td>${user.phone || '-'}</td>
                        <td>${user.blood_type || '-'}</td>
                    `;
                });
            }
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Setup forms
function setupForms() {
    // Blood Donation Form
    const donateBloodForm = document.getElementById('donateBloodForm');
    if (donateBloodForm) {
        donateBloodForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                hospital: document.getElementById('hospital').value,
                blood_type: document.getElementById('blood_type').value,
                donation_date: document.getElementById('donation_date').value
            };

            const response = await apiCall('../../api/donate_blood.php', 'POST', formData);

            if (response.success) {
                showAlert(response.message, 'success');
                donateBloodForm.reset();
                loadBloodDonations();
            } else {
                showAlert(response.message, 'danger');
            }
        });
    }

    // Money Donation Form
    const donateMoneyForm = document.getElementById('donateMoneyForm');
    if (donateMoneyForm) {
        donateMoneyForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                charity: document.getElementById('charity').value,
                amount: document.getElementById('amount').value,
                donation_date: document.getElementById('donation_date_money').value
            };

            const response = await apiCall('../../api/donate_money.php', 'POST', formData);

            if (response.success) {
                showAlert(response.message, 'success');
                donateMoneyForm.reset();
                loadMoneyDonations();
            } else {
                showAlert(response.message, 'danger');
            }
        });
    }

    // Blood Request Form
    const bloodRequestForm = document.getElementById('bloodRequestForm');
    if (bloodRequestForm) {
        bloodRequestForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                hospital: document.getElementById('req_hospital').value,
                blood_type: document.getElementById('req_blood_type').value,
                patient: document.getElementById('patient').value
            };

            const response = await apiCall('../../api/blood_requests.php', 'POST', formData);

            if (response.success) {
                showAlert(response.message, 'success');
                bloodRequestForm.reset();
                loadBloodRequests();
            } else {
                showAlert(response.message, 'danger');
            }
        });
    }

    // Hospital Form
    const hospitalForm = document.getElementById('hospitalForm');
    if (hospitalForm) {
        hospitalForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                name: document.getElementById('hosp_name').value,
                location: document.getElementById('hosp_location').value,
                phone: document.getElementById('hosp_phone').value
            };

            const response = await apiCall('../../api/hospitals.php', 'POST', formData);

            if (response.success) {
                showAlert(response.message, 'success');
                hospitalForm.reset();
                loadHospitals();
            } else {
                showAlert(response.message, 'danger');
            }
        });
    }
}

// Check authentication
async function requireAuth() {
    const response = await fetch('../../api/check_auth.php');
    const data = await response.json();
    
    if (!data.logged_in) {
        window.location.href = 'login.html';
    }
}
