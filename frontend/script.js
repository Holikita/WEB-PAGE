// Game Keys Market - Main Script

const API_BASE_URL = 'http://localhost:3000/api';

// Sample games data (will be fetched from API)
const games = [
    { id: 1, title: 'The Witcher 3', emoji: '🧙', desc: 'Adventure RPG', price: 299, stock: 10 },
    { id: 2, title: 'Cyberpunk 2077', emoji: '🤖', desc: 'Sci-Fi Action', price: 399, stock: 5 },
    { id: 3, title: 'Elden Ring', emoji: '⚔️', desc: 'Dark Fantasy', price: 349, stock: 8 },
    { id: 4, title: 'Starfield', emoji: '🚀', desc: 'Space Adventure', price: 449, stock: 12 },
    { id: 5, title: 'Baldurs Gate 3', emoji: '🐉', desc: 'Fantasy RPG', price: 399, stock: 6 },
    { id: 6, title: 'Palworld', emoji: '🎮', desc: 'Survival Game', price: 179, stock: 20 },
];

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
    updateUserMenu();
    loadGames();
});

// Update user menu based on login status
function updateUserMenu() {
    const userMenu = document.getElementById('userMenu');
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');

    if (userMenu) {
        if (token) {
            const isAdmin = localStorage.getItem('isAdmin') === 'true';
            const adminLink = isAdmin ? `<a href="admin.html" class="nav-link">Admin</a>` : '';
            userMenu.innerHTML = `
                <div style="display: flex; align-items: center; gap: 1rem; color: white;">
                    <span>👤 ${username}</span>
                    ${adminLink}
                    <a href="#" onclick="logout()" class="nav-link">ออกจากระบบ</a>
                </div>
            `;
        } else {
            userMenu.innerHTML = `
                <a href="login.html" class="nav-link">เข้าสู่ระบบ</a>
                <a href="register.html" class="nav-link">สมัครสมาชิก</a>
            `;
        }
    }
}

// Load games to shop
function loadGames() {
    const gamesGrid = document.getElementById('gamesGrid');
    if (!gamesGrid) return;

    gamesGrid.innerHTML = games.map(game => `
        <div class="game-card" onclick="openModal(${game.id})">
            <div class="game-card-header">${game.emoji}</div>
            <div class="game-card-body">
                <div class="game-card-title">${game.title}</div>
                <div class="game-card-desc">${game.desc}</div>
                <div class="game-card-price">${game.price} บาท</div>
                <div class="game-card-stock">สต็อก: ${game.stock}</div>
                <button class="btn btn-primary game-card-btn" onclick="event.stopPropagation(); buyGame(${game.id})">ซื้อเลย</button>
            </div>
        </div>
    `).join('');
}

// Filter games by search
function filterGames() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    const query = searchInput.value.toLowerCase();
    const filtered = games.filter(game =>
        game.title.toLowerCase().includes(query) ||
        game.desc.toLowerCase().includes(query)
    );

    const gamesGrid = document.getElementById('gamesGrid');
    gamesGrid.innerHTML = filtered.map(game => `
        <div class="game-card" onclick="openModal(${game.id})">
            <div class="game-card-header">${game.emoji}</div>
            <div class="game-card-body">
                <div class="game-card-title">${game.title}</div>
                <div class="game-card-desc">${game.desc}</div>
                <div class="game-card-price">${game.price} บาท</div>
                <div class="game-card-stock">สต็อก: ${game.stock}</div>
                <button class="btn btn-primary game-card-btn" onclick="event.stopPropagation(); buyGame(${game.id})">ซื้อเลย</button>
            </div>
        </div>
    `).join('');
}

// Open game modal
function openModal(gameId) {
    const game = games.find(g => g.id === gameId);
    if (!game) return;

    document.getElementById('modalGameTitle').textContent = game.title;
    document.getElementById('modalGameDesc').textContent = game.desc;
    document.getElementById('modalGamePrice').textContent = game.price;
    document.getElementById('modalGameStock').textContent = `สต็อก: ${game.stock}`;

    const modal = document.getElementById('gameModal');
    if (modal) {
        modal.classList.add('active');
        modal.dataset.gameId = gameId;
    }
}

// Close game modal
function closeModal() {
    const modal = document.getElementById('gameModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Buy game
function buyGame(gameId = null) {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('กรุณาเข้าสู่ระบบก่อน');
        window.location.href = 'login.html';
        return;
    }

    const id = gameId || document.getElementById('gameModal').dataset.gameId;
    const game = games.find(g => g.id === parseInt(id));

    if (!game) return;

    // Simulate purchase
    alert(`ซื้อ "${game.title}" ราคา ${game.price} บาท สำเร็จ!\nรหัสเกมจะถูกส่งไปยังอีเมลของคุณ`);
    closeModal();
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('isAdmin');
    updateUserMenu();
    window.location.href = 'index.html';
}

// Check if user is logged in
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
    }
}

// Check if user is admin
function checkAdmin() {
    const token = localStorage.getItem('token');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    if (!token || !isAdmin) {
        alert('คุณไม่มีสิทธิเข้าถึงหน้านี้');
        window.location.href = 'index.html';
    }
}