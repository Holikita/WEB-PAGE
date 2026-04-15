// MASHIRO MARKET - Main Application
class App {
    constructor() {
        this.games = [];
        this.init();
    }

    init() {
        this.loadGames();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Smooth scrolling for navigation
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    async loadGames() {
        try {
            // ลองโหลดจาก API ก่อน
            const response = await fetch('/api/games');
            if (response.ok) {
                const data = await response.json();
                this.games = data.games || [];
            } else {
                throw new Error('API not available');
            }
        } catch (error) {
            console.log('Using sample games data');
            // ถ้า API ไม่ได้ ใช้ข้อมูลตัวอย่าง
            this.games = this.getSampleGames();
        }

        this.renderGames();
    }

    getSampleGames() {
        return [
            {
                id: 1,
                title: 'Minecraft',
                description: 'เกม sandbox ที่สร้างสรรค์ที่สุดในโลก สร้างบ้าน เลี้ยงสัตว์ สำรวจโลกกว้างใหญ่',
                price: 299,
                image: '🎮',
                category: 'Sandbox'
            },
            {
                id: 2,
                title: 'Among Us',
                description: 'เกมปาร์ตี้ออนไลน์ที่สนุก ไขปริศนา ตามหาสายลับในหมู่เพื่อน',
                price: 149,
                image: '🚀',
                category: 'Party'
            },
            {
                id: 3,
                title: 'Fortnite',
                description: 'เกม Battle Royale ที่สุดมันส์ สร้างป้อมปราการ เอาชนะคู่ต่อสู้',
                price: 399,
                image: '🏗️',
                category: 'Battle Royale'
            },
            {
                id: 4,
                title: 'Roblox',
                description: 'แพลตฟอร์มเกมที่ผู้ใช้สร้างเอง เล่นเกมหลากหลายประเภท',
                price: 199,
                image: '🎯',
                category: 'Platform'
            },
            {
                id: 5,
                title: 'Genshin Impact',
                description: 'เกม RPG แฟนตาซี แอคชั่น สัมผัสโลกเทพนิยาย',
                price: 499,
                image: '⚔️',
                category: 'RPG'
            },
            {
                id: 6,
                title: 'Valorant',
                description: 'เกม FPS แทกติก ทีม 5v5 กับฮีโร่ที่มีความสามารถพิเศษ',
                price: 599,
                image: '🎯',
                category: 'FPS'
            }
        ];
    }

    renderGames() {
        const gamesGrid = document.getElementById('gamesGrid');
        if (!gamesGrid) return;

        gamesGrid.innerHTML = '';

        this.games.forEach(game => {
            const gameCard = document.createElement('div');
            gameCard.className = 'game-card';
            gameCard.innerHTML = `
                <div class="game-image">
                    ${game.image || '🎮'}
                </div>
                <div class="game-info">
                    <h3 class="game-title">${game.title}</h3>
                    <p class="game-price">฿${game.price}</p>
                    <p class="game-description">${game.description}</p>
                    <button class="btn-buy" onclick="app.purchaseGame(${game.id})">
                        ซื้อเลย
                    </button>
                </div>
            `;
            gamesGrid.appendChild(gameCard);
        });
    }

    async purchaseGame(gameId) {
        if (!window.auth.isLoggedIn()) {
            alert('กรุณาเข้าสู่ระบบก่อนทำการซื้อ');
            document.getElementById('loginModal').style.display = 'block';
            return;
        }

        const game = this.games.find(g => g.id === gameId);
        if (!game) {
            alert('ไม่พบเกมที่เลือก');
            return;
        }

        // ยืนยันการซื้อ
        if (!confirm(`คุณต้องการซื้อ ${game.title} ราคา ฿${game.price} หรือไม่?`)) {
            return;
        }

        try {
            // ลองส่งไปยัง API
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${window.auth.getToken()}`
                },
                body: JSON.stringify({
                    gameId: game.id,
                    amount: game.price
                })
            });

            if (response.ok) {
                const result = await response.json();
                alert(`ซื้อ ${game.title} สำเร็จ! รหัสเกม: ${result.gameKey || 'จะส่งไปยังอีเมล'}`);
                return;
            }
        } catch (error) {
            console.log('API not available, simulating purchase');
        }

        // จำลองการซื้อ สำหรับ GitHub Pages
        const gameKey = this.generateGameKey();
        alert(`ซื้อ ${game.title} สำเร็จ! (โหมดออฟไลน์)\nรหัสเกม: ${gameKey}\n\nบันทึกไว้ให้ดีนะครับ!`);
    }

    generateGameKey() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let key = '';
        for (let i = 0; i < 16; i++) {
            if (i > 0 && i % 4 === 0) key += '-';
            key += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return key;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});