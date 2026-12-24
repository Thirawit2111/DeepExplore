# Deep Explore — Full Stack Submersible Tour Booking System

ระบบจองทริปดำน้ำสำรวจใต้ทะเลลึก **Deep Explore** แบบ Full Stack Web Application พัฒนาด้วย **HTML, CSS, Bootstrap 5, JavaScript (DOM), Node.js, Express และ MongoDB (Mongoose)** รองรับการทำงานครบทั้ง 4 รูปแบบ (**CRUD**: เพิ่ม ดู แก้ไข ลบ) ผ่านหน้าเว็บและ REST API

---

## รายชื่อสมาชิกและหน้าที่รับผิดชอบ

| ลำดับ | รหัสนักศึกษา | ชื่อ-นามสกุล | หน้าที่รับผิดชอบ |
| :---: | :---: | :--- | :--- |
| 1 | 6840010392 | ถิรวิทย์ จารัตน์ (`@Thirawit2111`) | Frontend หน้าแรก (`index.html`, `style.css`, `main.js`), Bootstrap Navbar/Grid และดูแล GitHub Repository |
| 2 | 6840009793 | ธนศักดิ์ ทวีนากทอง | Frontend หน้ารายการจอง (`bookings.html`, `bookings.js`), ระบบค้นหา/กรองข้อมูล (JS/DOM) และการลบรายการ (`DELETE`) |
| 3 | 6840009921 | บารมี ศิริกุล | Frontend หน้าฟอร์มเพิ่มและแก้ไข (`booking-form.html`, `booking-form.js`), ตรวจสอบฟอร์ม (Validation) และคำนวณราคาเรียลไทม์ |
| 4 | 6840010384 | นัทธกาญจน์ จิตวิขาม | Backend Node.js & Express (`app.js`), ออกแบบ REST API ครบ `GET`, `POST`, `PUT`, `DELETE` และ Path Parameter `:id` |
| 5 | 6840011071 | ชัชชนันท์ จัดการ | Database MongoDB Atlas & Mongoose Schema (`models/Booking.js`, `seed.js`), ทดสอบ API ด้วย Postman และเอกสาร `README.md` |

---

## โครงสร้างโปรเจกต์

```text
DeepExplore/
├── app.js                   # Express Server + REST API (/api/bookings) + เชื่อมต่อ MongoDB
├── seed.js                  # สคริปต์สร้างข้อมูลตัวอย่าง 5 รายการลง MongoDB
├── package.json             # รายการ dependencies และ scripts
├── models/
│   └── Booking.js           # Mongoose Schema และ Model ของข้อมูลหลัก (Booking)
└── public/                  # ไฟล์ Frontend (ให้บริการด้วย express.static)
    ├── index.html           # หน้าที่ 1: หน้าแรก แสดงแพ็กเกจ + ฟอร์มจองด่วน
    ├── bookings.html        # หน้าที่ 2: หน้าแสดงรายการจอง ค้นหา กรอง และลบข้อมูล
    ├── booking-form.html    # หน้าที่ 3: หน้าฟอร์มเพิ่มและแก้ไขการจอง + คำนวณราคาเรียลไทม์
    ├── style.css            # สไตล์ธีมทะเลลึก + Glassmorphism
    ├── main.js              # Depth Meter + โหลดยอดจอง + ระบบจองด่วนหน้าแรก
    ├── bookings.js          # ดึงรายการจอง (GET), กรองข้อมูล และลบข้อมูล (DELETE)
    ├── booking-form.js      # ตรวจสอบฟอร์ม (JS/DOM), คำนวณราคา และส่ง POST / PUT
    └── package-1..4.jpg     # รูปภาพประกอบแพ็กเกจดำน้ำ
```

---

## วิธีติดตั้งและรันระบบ

### 1. สิ่งที่ต้องมีในเครื่อง
- [Node.js](https://nodejs.org/) (แนะนำเวอร์ชัน 18 ขึ้นไป)
- [MongoDB](https://www.mongodb.com/) (ติดตั้งในเครื่องแบบ Local ที่ `mongodb://127.0.0.1:27017` หรือใช้ **MongoDB Atlas**)

### 2. โคลนโปรเจกต์และติดตั้งแพ็กเกจ
```bash
git clone https://github.com/Thirawit2111/DeepExplore.git
cd DeepExplore
npm install
```

### 3. การเชื่อมต่อฐานข้อมูล MongoDB Atlas
โปรเจกต์ตั้งค่าเชื่อมต่อกับ **MongoDB Atlas** (Database: `deepexplore`, Collection: `bookings`) ไว้เรียบร้อยแล้วใน `app.js` และ `seed.js` สามารถรันได้ทันทีโดยไม่ต้องติดตั้ง MongoDB ในเครื่อง

### 4. เพิ่มข้อมูลตัวอย่าง 5 รายการลงฐานข้อมูล (Seed Data — ทำครั้งแรกครั้งเดียว)
```bash
npm run seed
```

### 5. รันเซิร์ฟเวอร์
```bash
npm start
```
เมื่อรันสำเร็จ เปิดเบราว์เซอร์ไปที่:
- หน้าแรก: `http://localhost:3000/`
- หน้ารายการจอง: `http://localhost:3000/bookings.html`
- หน้าฟอร์มเพิ่ม/แก้ไขการจอง: `http://localhost:3000/booking-form.html`

> **ทิปสำหรับทดสอบ Postman:** สามารถกด **Import** ไฟล์ `DeepExplore.postman_collection.json` เข้าไปในโปรแกรม Postman เพื่อยิงทดสอบครบทั้ง `GET`, `POST`, `PUT`, `DELETE` ได้ทันที

---

## รายการ REST API (`/api/bookings`)

ฐานข้อมูลเก็บ Collection ชื่อ `bookings` มีฟิลด์หลักได้แก่ `bookingCode`, `packageName`, `customerName`, `email`, `travelDate`, `people`, `totalPrice`, `status`, `notes`

| Method | Endpoint | คำอธิบาย |
| :--- | :--- | :--- |
| `GET` | `/api/bookings` | ดึงรายการจองทั้งหมดจาก MongoDB (รองรับ `?status=...` และ `?packageName=...`) |
| `GET` | `/api/bookings/:id` | ดึงข้อมูลการจอง 1 รายการด้วย Path Parameter `:id` |
| `POST` | `/api/bookings` | เพิ่มรายการจองใหม่ลง MongoDB (รับ JSON หรือ Form ผ่าน `req.body`) |
| `PUT` | `/api/bookings/:id` | แก้ไขข้อมูลการจองตาม `:id` (รับข้อมูลใหม่ผ่าน `req.body`) |
| `DELETE` | `/api/bookings/:id` | ลบรายการจองตาม `:id` ออกจาก MongoDB |

### ตัวอย่าง Body (JSON) สำหรับทดสอบใน Postman

**1. `POST http://localhost:3000/api/bookings`**
```json
{
  "packageName": "Deep Explorer · 1,000 m",
  "customerName": "สมชาย ใจดี",
  "email": "somchai@example.com",
  "travelDate": "2027-03-10",
  "people": 2,
  "status": "Confirmed",
  "notes": "ทดสอบสร้างรายการจองผ่าน Postman"
}
```

**2. `PUT http://localhost:3000/api/bookings/<ใส่ _id ที่ได้จาก POST หรือ GET>`**
```json
{
  "packageName": "Abyss Explorer · 4,000 m",
  "customerName": "สมชาย ใจดี",
  "email": "somchai@example.com",
  "travelDate": "2027-03-15",
  "people": 3,
  "status": "Pending",
  "notes": "อัปเกรดแพ็กเกจและเปลี่ยนวันเดินทาง"
}
```

**3. `DELETE http://localhost:3000/api/bookings/<ใส่ _id ที่ต้องการลบ>`**
- ไม่ต้องส่ง Body เมื่อลบสำเร็จระบบจะตอบกลับสถานะ `200 OK` พร้อมข้อความยืนยันการลบ
