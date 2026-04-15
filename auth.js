// MASHIRO MARKET - Authentication with localStorage fallback
class Auth {
    constructor() {
        this.token = localStorage.getItem('token');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
        this.apiBase = '/api'; // สำหรับ backend
        this.init();
    }

    init() {
        this.updateUI();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login modal
        const loginBtn = document.getElementById('loginBtn');
        const registerBtn = document.getElementById('registerBtn');
        const loginModal = document.getElementById('loginModal');
        const registerModal = document.getElementById('registerModal');
        const closeBtns = document.querySelectorAll('.close');

        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                loginModal.style.display = 'block';
            });
        }

        if (registerBtn) {
            registerBtn.addEventListener('click', () => {
                registerModal.style.display = 'block';
            });
        }

        closeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                loginModal.style.display = 'none';
                registerModal.style.display = 'none';
            });
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === loginModal) loginModal.style.display = 'none';
            if (e.target === registerModal) registerModal.style.display = 'none';
        });

        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.login();
            });
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.register();
            });
        }
    }

    async postAuth(endpoint, data) {
        try {
            const response = await fetch(`${this.apiBase}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.log('API not available, using localStorage fallback');
            return null; // จะใช้ localStorage แทน
        }
    }

    async login() {
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        if (!username || !password) {
            alert('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
            return;
        }

        // ลอง API ก่อน
        const apiResult = await this.postAuth('/auth/login', { username, password });

        if (apiResult && apiResult.token) {
            this.token = apiResult.token;
            this.user = apiResult.user;
            localStorage.setItem('token', this.token);
            localStorage.setItem('user', JSON.stringify(this.user));
            this.updateUI();
            document.getElementById('loginModal').style.display = 'none';
            alert('เข้าสู่ระบบสำเร็จ!');
            return;
        }

        // ถ้า API ไม่ได้ ใช้ localStorage
        this.localLogin(username, password);
    }

    localLogin(username, password) {
        const users = JSON.parse(localStorage.getItem('localUsers') || '[]');
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            this.user = { id: user.id, username: user.username, email: user.email };
            this.token = 'local_' + Date.now(); // token จำลอง
            localStorage.setItem('token', this.token);
            localStorage.setItem('user', JSON.stringify(this.user));
            this.updateUI();
            document.getElementById('loginModal').style.display = 'none';
            alert('เข้าสู่ระบบสำเร็จ! (โหมดออฟไลน์)');
        } else {
            alert('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
        }
    }

    async register() {
        const username = document.getElementById('registerUsername').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;

        if (!username || !email || !password) {
            alert('กรุณากรอกข้อมูลให้ครบถ้วน');
            return;
        }

        // ลอง API ก่อน
        const apiResult = await this.postAuth('/auth/register', { username, email, password });

        if (apiResult && apiResult.user) {
            this.user = apiResult.user;
            this.token = apiResult.token;
            localStorage.setItem('token', this.token);
            localStorage.setItem('user', JSON.stringify(this.user));
            this.updateUI();
            document.getElementById('registerModal').style.display = 'none';
            alert('สมัครสมาชิกสำเร็จ!');
            return;
        }

        // ถ้า API ไม่ได้ ใช้ localStorage
        this.localRegister(username, email, password);
    }

    localRegister(username, email, password) {
        const users = JSON.parse(localStorage.getItem('localUsers') || '[]');

        // ตรวจสอบว่ามีผู้ใช้อยู่แล้วหรือไม่
        if (users.find(u => u.username === username || u.email === email)) {
            alert('ชื่อผู้ใช้หรืออีเมลนี้ถูกใช้งานแล้ว');
            return;
        }

        const newUser = {
            id: Date.now(),
            username,
            email,
            password, // ในความเป็นจริงควร hash
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('localUsers', JSON.stringify(users));

        this.user = { id: newUser.id, username: newUser.username, email: newUser.email };
        this.token = 'local_' + Date.now();
        localStorage.setItem('token', this.token);
        localStorage.setItem('user', JSON.stringify(this.user));

        this.updateUI();
        document.getElementById('registerModal').style.display = 'none';
        alert('สมัครสมาชิกสำเร็จ! (โหมดออฟไลน์)');
    }

    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.updateUI();
        alert('ออกจากระบบแล้ว');
    }

    updateUI() {
        const loginBtn = document.getElementById('loginBtn');
        const registerBtn = document.getElementById('registerBtn');

        if (this.user) {
            // ผู้ใช้เข้าสู่ระบบแล้ว
            if (loginBtn) loginBtn.style.display = 'none';
            if (registerBtn) registerBtn.style.display = 'none';

            // เพิ่มปุ่มสำหรับผู้ใช้ที่เข้าสู่ระบบ
            const navLinks = document.querySelector('.nav-links');
            if (navLinks && !document.getElementById('userMenu')) {
                const userMenu = document.createElement('div');
                userMenu.id = 'userMenu';
                userMenu.innerHTML = `
                    <span>สวัสดี ${this.user.username}</span>
                    <button id="logoutBtn" class="btn-secondary">ออกจากระบบ</button>
                `;
                navLinks.appendChild(userMenu);

                document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
            }
        } else {
            // ผู้ใช้ยังไม่ได้เข้าสู่ระบบ
            if (loginBtn) loginBtn.style.display = 'inline-block';
            if (registerBtn) registerBtn.style.display = 'inline-block';

            // ลบเมนูผู้ใช้
            const userMenu = document.getElementById('userMenu');
            if (userMenu) userMenu.remove();
        }
    }

    isLoggedIn() {
        return !!this.token && !!this.user;
    }

    getToken() {
        return this.token;
    }

    getUser() {
        return this.user;
    }
}

// สร้าง instance และ export
const auth = new Auth();
window.auth = auth; // ให้เข้าถึงได้จาก global scope