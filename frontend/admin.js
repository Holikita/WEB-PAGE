// Admin panel functionality

// Check if user is admin
checkAdmin();

document.addEventListener('DOMContentLoaded', () => {
    loadAdminData();
});

// Show different sections
function showSection(section) {
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.add('hidden');
    });

    // Show selected section
    const sectionId = section === 'games' ? 'gamesSection' :
                     section === 'orders' ? 'ordersSection' :
                     section === 'users' ? 'usersSection' :
                     section === 'stats' ? 'statsSection' : '';

    const selectedSection = document.getElementById(sectionId);
    if (selectedSection) {
        selectedSection.classList.remove('hidden');
    }

    // Reload data when switching sections
    if (section === 'stats') {
        loadStats();
    }
}

// Show add game form
function showAddGameForm() {
    const form = document.getElementById('addGameForm');
    if (form) {
        form.classList.toggle('hidden');
    }
}

// Load admin data
async function loadAdminData() {
    loadGamesList();
    loadOrdersList();
    loadUsersList();
    loadStats();
}

// Load games list
function loadGamesList() {
    const gamesList = document.getElementById('gamesList');
    const games = [
        { id: 1, title: 'The Witcher 3', price: 299, stock: 10 },
        { id: 2, title: 'Cyberpunk 2077', price: 399, stock: 5 },
        { id: 3, title: 'Elden Ring', price: 349, stock: 8 },
    ];

    if (gamesList) {
        gamesList.innerHTML = games.map(game => `
            <div class="admin-item">
                <div>
                    <strong>${game.title}</strong><br>
                    <small>ราคา: ${game.price} บาท | สต็อก: ${game.stock}</small>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-secondary" onclick="alert('แก้ไข: ${game.title}')">แก้ไข</button>
                    <button class="btn btn-danger" onclick="alert('ลบ: ${game.title}')">ลบ</button>
                </div>
            </div>
        `).join('');
    }
}

// Load orders list
function loadOrdersList() {
    const ordersList = document.getElementById('ordersList');
    const orders = [
        { id: 1, user: 'user123', game: 'The Witcher 3', total: 299, date: '2026-04-10', status: 'สำเร็จ' },
        { id: 2, user: 'user456', game: 'Cyberpunk 2077', total: 399, date: '2026-04-09', status: 'สำเร็จ' },
        { id: 3, user: 'user789', game: 'Elden Ring', total: 349, date: '2026-04-08', status: 'รอดำเนินการ' },
    ];

    if (ordersList) {
        ordersList.innerHTML = orders.map(order => `
            <div class="admin-item">
                <div>
                    <strong>Order #${order.id}</strong><br>
                    <small>${order.user} - ${order.game}</small><br>
                    <small>ราคา: ${order.total} บาท | วันที่: ${order.date}</small><br>
                    <strong style="color: ${order.status === 'สำเร็จ' ? '#2E7D32' : '#FF6B6B'}">${order.status}</strong>
                </div>
            </div>
        `).join('');
    }
}

// Load users list
function loadUsersList() {
    const usersList = document.getElementById('usersList');
    const users = [
        { id: 1, username: 'user123', email: 'user123@email.com', joined: '2026-01-10' },
        { id: 2, username: 'user456', email: 'user456@email.com', joined: '2026-02-15' },
        { id: 3, username: 'user789', email: 'user789@email.com', joined: '2026-03-20' },
    ];

    if (usersList) {
        usersList.innerHTML = users.map(user => `
            <div class="admin-item">
                <div>
                    <strong>${user.username}</strong><br>
                    <small>${user.email} | สมัครเมื่อ: ${user.joined}</small>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-secondary" onclick="alert('ดู: ${user.username}')">ดู</button>
                    <button class="btn btn-danger" onclick="alert('ลบ: ${user.username}')">ลบ</button>
                </div>
            </div>
        `).join('');
    }
}

// Load statistics
function loadStats() {
    // Simulated stats data
    document.getElementById('totalSales').textContent = '45,280 บาท';
    document.getElementById('totalUsers').textContent = '128';
    document.getElementById('totalGames').textContent = '42';
    document.getElementById('totalOrders').textContent = '186';
}