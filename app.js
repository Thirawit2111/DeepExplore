const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const { Booking, PACKAGE_PRICES } = require('./models/Booking');

const app = express();
const PORT = process.env.PORT || 3000;

// =========================================================================
// การเชื่อมต่อ MongoDB Atlas (Database: deepexplore, Collection: bookings)
// =========================================================================
const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb+srv://deepexplore:DeepExplore2026@natzx01.icvjakj.mongodb.net/deepexplore?retryWrites=true&w=majority';

// Middleware สำหรับอ่านข้อมูลจาก JSON และ HTML Form (req.body)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ให้บริการไฟล์หน้าเว็บ (HTML, CSS, JS, รูปภาพ) จากโฟลเดอร์ public
app.use(express.static(path.join(__dirname, 'public')));

// ฟังก์ชันเชื่อมต่อ MongoDB แบบ Cache (ใช้ได้ทั้ง Local และ Vercel Serverless)
let dbConnectPromise = null;
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!dbConnectPromise) {
    dbConnectPromise = mongoose
      .connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 })
      .catch((err) => {
        dbConnectPromise = null;
        throw err;
      });
  }
  return dbConnectPromise;
}

// ตรวจสอบการเชื่อมต่อ MongoDB ก่อนเข้า API ทุกครั้ง
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล MongoDB ได้', detail: err.message });
  }
});

// ฟังก์ชันช่วยสร้างรหัสการจอง เช่น DE-7K4M9P
function generateBookingCode() {
  return 'DE-' + Math.random().toString(36).slice(2, 8).toUpperCase();
}

// ฟังก์ชันช่วยคำนวณราคารวมจากแพ็กเกจและจำนวนผู้เดินทาง
function calculateTotalPrice(packageName, people, providedTotal) {
  const count = Number(people) || 1;
  const matchedKey = Object.keys(PACKAGE_PRICES).find(
    (key) => key.toLowerCase() === String(packageName || '').trim().toLowerCase()
  );
  if (matchedKey) {
    return PACKAGE_PRICES[matchedKey] * count;
  }
  if (providedTotal !== undefined && !Number.isNaN(Number(providedTotal))) {
    return Number(providedTotal);
  }
  return 129000 * count;
}

// =========================================================================
// REST API Endpoints สำหรับข้อมูลหลัก: /api/bookings
// =========================================================================

// 1. GET /api/bookings — ดึงรายการจองทั้งหมด (รองรับ filter ผ่าน query string)
app.get('/api/bookings', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    if (req.query.packageName && req.query.packageName !== 'All') {
      filter.packageName = req.query.packageName;
    }

    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลการจองได้', detail: err.message });
  }
});

// 2. GET /api/bookings/:id — ดึงข้อมูลการจอง 1 รายการด้วย Path Parameter :id
app.get('/api/bookings/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'รูปแบบ ID ไม่ถูกต้อง' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'ไม่พบรายการจองที่ต้องการ' });
    }
    res.status(200).json(booking);
  } catch (err) {
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูล', detail: err.message });
  }
});

// 3. POST /api/bookings — เพิ่มรายการจองใหม่ลงใน MongoDB
app.post('/api/bookings', async (req, res) => {
  try {
    const {
      bookingCode,
      packageName,
      customerName,
      email,
      travelDate,
      people,
      totalPrice,
      status,
      notes
    } = req.body;

    const peopleCount = Number(people);
    const computedPrice = calculateTotalPrice(packageName, peopleCount, totalPrice);

    const newBooking = new Booking({
      bookingCode: bookingCode ? String(bookingCode).trim() : generateBookingCode(),
      packageName,
      customerName,
      email,
      travelDate,
      people: peopleCount,
      totalPrice: computedPrice,
      status: status || 'Confirmed',
      notes: notes || ''
    });

    const savedBooking = await newBooking.save();
    res.status(201).json(savedBooking);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    if (err.code === 11000) {
      return res.status(400).json({ error: 'รหัสการจอง (bookingCode) ซ้ำในระบบ' });
    }
    res.status(500).json({ error: 'ไม่สามารถบันทึกข้อมูลการจองได้', detail: err.message });
  }
});

// 4. PUT /api/bookings/:id — แก้ไขข้อมูลการจองตาม Path Parameter :id
app.put('/api/bookings/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'รูปแบบ ID ไม่ถูกต้อง' });
    }

    const existing = await Booking.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'ไม่พบรายการจองที่ต้องการแก้ไข' });
    }

    const updatedPackage =
      req.body.packageName !== undefined ? req.body.packageName : existing.packageName;
    const updatedPeople =
      req.body.people !== undefined ? Number(req.body.people) : existing.people;

    const updateData = {
      packageName: updatedPackage,
      customerName:
        req.body.customerName !== undefined ? req.body.customerName : existing.customerName,
      email: req.body.email !== undefined ? req.body.email : existing.email,
      travelDate:
        req.body.travelDate !== undefined ? req.body.travelDate : existing.travelDate,
      people: updatedPeople,
      totalPrice: calculateTotalPrice(updatedPackage, updatedPeople, req.body.totalPrice),
      status: req.body.status !== undefined ? req.body.status : existing.status,
      notes: req.body.notes !== undefined ? req.body.notes : existing.notes
    };

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedBooking);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'ไม่สามารถแก้ไขข้อมูลการจองได้', detail: err.message });
  }
});

// 5. DELETE /api/bookings/:id — ลบรายการจองตาม Path Parameter :id
app.delete('/api/bookings/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'รูปแบบ ID ไม่ถูกต้อง' });
    }

    const deletedBooking = await Booking.findByIdAndDelete(req.params.id);
    if (!deletedBooking) {
      return res.status(404).json({ error: 'ไม่พบรายการจองที่ต้องการลบ' });
    }

    res.status(200).json({
      message: 'ลบรายการจองเรียบร้อยแล้ว',
      deleted: deletedBooking
    });
  } catch (err) {
    res.status(500).json({ error: 'ไม่สามารถลบข้อมูลการจองได้', detail: err.message });
  }
});

// เชื่อมต่อ MongoDB แล้วจึงเปิด Express Server (สำหรับการรันแบบ Local)
async function startServer() {
  try {
    await connectDB();
    console.log('✅ Connected to MongoDB:', MONGO_URI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@'));
    app.listen(PORT, () => {
      console.log(`🚀 Deep Explore server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
