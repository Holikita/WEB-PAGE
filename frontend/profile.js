// Profile page functionality

// Check if user is logged in
checkAuth();

document.addEventListener('DOMContentLoaded', () => {
    loadProfileData();
    loadPurchaseHistory();
});

// Load profile data
async function loadProfileData() {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');

    const profileInfo = document.getElementById('profileInfo');
    if (profileInfo) {
        profileInfo.innerHTML = `
            <div style="background: var(--salmon-lighter); padding: 1.5rem; border-radius: 8px;">
                <p><strong>ชื่อผู้ใช้:</strong> ${username}</p>
                <p><strong>สมาชิกตั้งแต่:</strong> 2026-01-15</p>
                <p><strong>ยอดซื้อรวม:</strong> 2,547 บาท</p>
            </div>
        `;
    }
}

// Load purchase history
async function loadPurchaseHistory() {
    const purchaseHistory = document.getElementById('purchaseHistory');
    
    // Sample purchase data
    const purchases = [
        { id: 1, game: 'The Witcher 3', price: 299, date: '2026-04-10' },
        { id: 2, game: 'Cyberpunk 2077', price: 399, date: '2026-04-05' },
        { id: 3, game: 'Elden Ring', price: 349, date: '2026-03-28' },
    ];

    if (purchaseHistory) {
        purchaseHistory.innerHTML = purchases.map(purchase => `
            <div class="purchase-item">
                <strong>${purchase.game}</strong><br>
                ราคา: ${purchase.price} บาท | วันที่: ${purchase.date}<br>
                <small style="color: var(--text-light);">รหัสเกม: XXXX-XXXX-XXXX-XXXX</small>
            </div>
        `).join('');
    }
}