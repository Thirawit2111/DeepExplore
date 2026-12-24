const mongoose = require('mongoose');
const { Booking } = require('./models/Booking');

const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb+srv://deepexplore:DeepExplore2026@natzx01.icvjakj.mongodb.net/deepexplore?retryWrites=true&w=majority';

// ข้อมูลตัวอย่าง 5 รายการสำหรับเก็บใน MongoDB Collection (bookings)
const sampleBookings = [
  {
    bookingCode: 'DE-OCN101',
    packageName: 'Ocean Explorer · 100 m',
    customerName: 'ธนากร วัฒนากูล',
    email: 'thanakorn.w@example.com',
    travelDate: '2027-01-18',
    people: 2,
    totalPrice: 258000,
    status: 'Confirmed',
    notes: 'ต้องการที่นั่งใกล้หน้าต่างด้านหน้า'
  },
  {
    bookingCode: 'DE-DEP202',
    packageName: 'Deep Explorer · 1,000 m',
    customerName: 'พิมพ์ชนก ศรีสุวรรณ',
    email: 'pimchanok.s@example.com',
    travelDate: '2027-01-25',
    people: 1,
    totalPrice: 590000,
    status: 'Confirmed',
    notes: 'นำกล้องถ่ายภาพใต้น้ำไปด้วย'
  },
  {
    bookingCode: 'DE-ABY303',
    packageName: 'Abyss Explorer · 4,000 m',
    customerName: 'ณัฐพล เจริญกิจ',
    email: 'nattapol.c@example.com',
    travelDate: '2027-02-04',
    people: 3,
    totalPrice: 7470000,
    status: 'Pending',
    notes: 'รอผลตรวจสุขภาพก่อนออกเดินทาง'
  },
  {
    bookingCode: 'DE-CHL404',
    packageName: 'Challenger Mission · 10,000 m',
    customerName: 'กิตติภพ อรุณรุ่ง',
    email: 'kittiphop.a@example.com',
    travelDate: '2027-02-14',
    people: 1,
    totalPrice: 9900000,
    status: 'Confirmed',
    notes: 'ขอรับฟังการบรรยายจากนักวิทยาศาสตร์ทางทะเลเพิ่มเติม'
  },
  {
    bookingCode: 'DE-OCN505',
    packageName: 'Ocean Explorer · 100 m',
    customerName: 'สุภาวดี มณีรัตน์',
    email: 'supawadee.m@example.com',
    travelDate: '2027-02-20',
    people: 4,
    totalPrice: 516000,
    status: 'Cancelled',
    notes: 'ขอเลื่อนกำหนดการเดินทางเป็นเดือนถัดไป'
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB for seeding...');

    await Booking.deleteMany({});
    const inserted = await Booking.insertMany(sampleBookings);
    console.log(`🌊 Inserted ${inserted.length} sample bookings successfully!`);
  } catch (err) {
    console.error('❌ Error seeding database:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
