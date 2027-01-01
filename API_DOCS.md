# MASHIRO MARKET API

ส่งและรับ JSON ใช้ `Authorization: Bearer <token>` สำหรับบัญชีและคำสั่งซื้อ เส้นทางจัดการร้านตรวจสิทธิ์จากฐานข้อมูล

| วิธี | เส้นทาง | ข้อมูล |
| --- | --- | --- |
| POST | `/api/auth/register` | `username`, `email`, `password` |
| POST | `/api/auth/login` | `email` และ `password` หรือ `username` และ `password` |
| GET | `/api/user/profile` | บัญชีที่เข้าสู่ระบบ |
| GET | `/api/games` | รายการเกม |
| GET | `/api/games/:id` | รายละเอียดเกม |
| POST | `/api/games` | ผู้ดูแลส่ง `title`, `description`, `price`, `stock` และ `emoji` (ไม่บังคับ) |
| PUT | `/api/games/:id` | ผู้ดูแลแก้ไขข้อมูลเกม |
| DELETE | `/api/games/:id` | ผู้ดูแลลบเกมที่ยังไม่มีคำสั่งซื้อ |
| POST | `/api/orders` | `gameId`, `expectedPrice` และ `requestId` (สองช่องหลังไม่บังคับ) |
| GET | `/api/orders` | คำสั่งซื้อของบัญชีที่เข้าสู่ระบบ |
| GET | `/api/admin/orders` | คำสั่งซื้อทั้งหมด |
| PATCH | `/api/admin/orders/:id` | ผู้ดูแลส่ง `status` เป็น `completed` พร้อม `gameKey` หรือส่ง `cancelled` |
| GET | `/api/admin/users` | รายชื่อสมาชิก |
| GET | `/api/admin/stats` | จำนวนเกม สมาชิก คำสั่งซื้อ และมูลค่าคำสั่งซื้อที่ดำเนินการแล้ว |

คำสั่งซื้อใหม่มีสถานะ `pending` และจะกันสต็อกหนึ่งคีย์ การส่ง `requestId` เดิมของบัญชีเดิมจะคืนผลลัพธ์คำสั่งซื้อเดิม การส่ง `expectedPrice` ช่วยให้ระบบปฏิเสธคำขอเมื่อราคาเปลี่ยนก่อนยืนยัน
