# 🎮 Game Keys Market

ตลาดขายรหัสเกมออนไลน์ที่สวยงาม พร้อมระบบเข้าสู่ระบบ สมัครสมาชิก และแผงควบคุมแอดมิน 🌸

![Status](https://img.shields.io/badge/Status-Ready-green)
![License](https://img.shields.io/badge/License-MIT-blue)
![Node](https://img.shields.io/badge/Node-18+-brightgreen)

## ✨ คุณสมบัติหลัก

### 👥 สำหรับผู้ใช้
- ✅ ล็อกอิน & ลงทะเบียน (JWT Authentication)
- ✅ ร้านค้าเกมน่ารักในสไตล์ MASHIRO MARKET
- ✅ ค้นหาและกรองเกมง่ายๆ
- ✅ ประวัติการซื้อและโปรไฟล์
- ✅ ระบบรับรองความปลอดภัย Bcrypt

### 🔐 สำหรับแอดมิน
- ✅ จัดการเกม (Add/Edit/Delete)
- ✅ จัดการคำสั่งซื้อ
- ✅ จัดการผู้ใช้
- ✅ สถิติ & รายงาน

### 🎨 ดีไซน์
- ✅ **Salmon Pink Color Scheme** 🌸
- ✅ Responsive Design (Desktop/Mobile)
- ✅ UI ที่สวยงามและใช้งานง่าย

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Backend** | Node.js, Express.js |
| **Database** | SQLite |
| **Auth** | JWT, Bcrypt |
| **Deployment** | Docker, GitHub Actions |

**No build tools needed!** ✨

## 📁 โครงสร้างไฟล์

```
MASHIRO-MARKET/
├── 🎨 frontend/              (12 ไฟล์ - Cute UI)
│   ├── index.html, login.html, register.html
│   ├── shop.html, profile.html, admin.html
│   └── styles.css, script.js, auth.js, shop.js, profile.js, admin.js
│
├── 🔧 backend/               (Node.js + Express)
│   ├── server.js             (RESTful API)
   ├── package.json          (Dependencies)
   ├── .env                   (Config template)
   └── .env.example           (Environment example)
│
├── 📦 database/              (SQLite)
│   ├── schema.sql
│   └── gamekeys.db (auto-created)
│
├── 🐳 Dockerfile             (Docker support)
├── docker-compose.yml        (Easy deployment)
├── .gitignore               (Ignored files)
├── .github/workflows/        (CI/CD)
│
└── 📚 Documentation
    ├── README.md            (This file)
    ├── QUICKSTART.md        (30-second setup)
    ├── GITHUB_SETUP.md      (GitHub guide)
    ├── DEPLOY.md            (Deployment guide)
    ├── API_DOCS.md          (API reference)
    └── COMMANDS.md          (Command cheat sheet)
```

### วิธีที่ 1️⃣: One-Click ที่สุด (Windows)
```bash
start.bat
```

### วิธีที่ 2️⃣: One-Click (Mac/Linux)
```bash
chmod +x start.sh
./start.sh
```

### วิธีที่ 3️⃣: Manual
```bash
# ติดตั้ง dependencies
cd backend
npm install

# เริ่ม server
npm start
```

จากนั้นเปิด: `http://localhost:3000`

### วิธีที่ 3️⃣: Manual
```bash
# ติดตั้ง dependencies
cd backend
npm install

# เริ่ม server
npm start
```

จากนั้นเปิด: `http://localhost:3
python -m http.server 8000
```

จากนั้นเข้าไปที่ `http://localhost:8000`

## 🎨 สี Salmon Pink

- **Primary**: `#FF9999` (Salmon Pink)
- **Light**: `#FFB3B3` (Light Salmon)
- **Lighter**: `#FFCCCC` (Very Light Salmon)
- **Dark**: `#FF6B6B` (Dark Salmon)

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - สมัครสมาชิก
- `POST /api/auth/login` - เข้าสู่ระบบ

### Games
- `GET /api/games` - ดึงเกมทั้งหมด
- `GET /api/games/:id` - ดึงเกมโดยID
- `POST /api/games` - เพิ่มเกม (Admin)
- `PUT /api/games/:id` - แก้ไขเกม (Admin)
- `DELETE /api/games/:id` - ลบเกม (Admin)

### Orders
- `POST /api/orders` - สร้างคำสั่งซื้อ
- `GET /api/orders` - ดึงคำสั่งซื้อของผู้ใช้

### User
- `GET /api/user/profile` - ดึงข้อมูลโปรไฟล์

### Admin
- `GET /api/admin/orders` - ดึงคำสั่งซื้อทั้งหมด
- `GET /api/admin/users` - ดึงผู้ใช้ทั้งหมด
- `GET /api/admin/stats` - ดึงสถิติ

## 📖 การใช้งาน

### สำหรับผู้ใช้ปกติ
1. ไปที่หน้าแรก `index.html`
2. คลิก "สมัครสมาชิก" แล้วกรอกรายละเอียด
3. เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน
4. ไปที่ "ร้านค้า" เพื่อซื้อรหัสเกม
5. ดูประวัติการซื้อในหน้า "โปรไฟล์"

### สำหรับแอดมิน
1. เข้าสู่ระบบด้วยบัญชีแอดมิน
2. คลิก "Admin" ในเมนู
3. จัดการเกม คำสั่งซื้อ ผู้ใช้ และสถิติ

## 🔐 ความปลอดภัย

- Passwords encrypted with Bcrypt
- JWT Token based authentication
- Role-based access control
- CORS enabled
- Input validation

## 📝 หมายเหตุ

- Default JWT Secret: `'your-secret-key-change-in-production'`
- เปลี่ยนให้เป็น secret key ที่ปลอดภัยก่อนใช้ในปัญหา
- ใช้ HTTPS ในสภาพแวดล้อมการผลิต

## 🎯 ขั้นตอนถัดไป

- [ ] เพิ่มระบบการชำระเงิน (Stripe/Paypal)
- [ ] เพิ่มการแจ้งเตือนทางอีเมล
- [ ] เพิ่มระบบรีวิวและการให้คะแนน
- [ ] เพิ่มการสนับสนุนหลายภาษา
- [ ] การปรับปรุง UI/UX

## 📧 ติดต่อ

สำหรับคำถามหรือข้อแนะนำ กรุณาติดต่อ: [อีเมลของคุณ]

---

Made with ❤️ and Salmon Pink 🌸