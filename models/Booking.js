const mongoose = require('mongoose');

// ราคาต่อคนของแต่ละแพ็กเกจ (บาท)
const PACKAGE_PRICES = {
  'Ocean Explorer · 100 m': 129000,
  'Deep Explorer · 1,000 m': 590000,
  'Abyss Explorer · 4,000 m': 2490000,
  'Challenger Mission · 10,000 m': 9900000
};

// กำหนดโครงสร้างข้อมูล (Schema) สำหรับรายการจองทริปดำน้ำใน MongoDB
const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: [true, 'กรุณาระบุรหัสการจอง'],
      unique: true,
      trim: true
    },
    packageName: {
      type: String,
      required: [true, 'กรุณาเลือกแพ็กเกจดำน้ำ'],
      trim: true
    },
    customerName: {
      type: String,
      required: [true, 'กรุณากรอกชื่อ-นามสกุล'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'กรุณากรอกอีเมล'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'รูปแบบอีเมลไม่ถูกต้อง']
    },
    travelDate: {
      type: String,
      required: [true, 'กรุณาเลือกวันที่เดินทาง'],
      trim: true
    },
    people: {
      type: Number,
      required: [true, 'กรุณาระบุจำนวนผู้เดินทาง'],
      min: [1, 'จำนวนผู้เดินทางต้องอย่างน้อย 1 คน'],
      max: [4, 'จำนวนผู้เดินทางสูงสุด 4 คนต่อเที่ยว']
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'ราคารวมต้องไม่ติดลบ']
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Confirmed', 'Cancelled'],
        message: 'สถานะต้องเป็น Pending, Confirmed หรือ Cancelled เท่านั้น'
      },
      default: 'Confirmed'
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true // สร้างฟิลด์ createdAt และ updatedAt ให้อัตโนมัติ
  }
);

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = { Booking, PACKAGE_PRICES };
