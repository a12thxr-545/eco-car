import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { AddonOption, BranchOption, Vehicle } from './types.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'ecocar.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    category TEXT NOT NULL,
    daily_rate INTEGER NOT NULL,
    deposit_amount INTEGER NOT NULL,
    range_km INTEGER NOT NULL,
    battery_kwh REAL NOT NULL,
    charging_kw INTEGER NOT NULL,
    power_hp INTEGER NOT NULL,
    zero_to_hundred TEXT NOT NULL,
    seats INTEGER NOT NULL,
    stock_count INTEGER NOT NULL DEFAULT 2,
    image_url TEXT NOT NULL,
    tagline_th TEXT NOT NULL,
    highlights_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_code TEXT UNIQUE NOT NULL,
    vehicle_id INTEGER NOT NULL,
    pickup_branch TEXT NOT NULL,
    return_branch TEXT NOT NULL,
    pickup_at TEXT NOT NULL,
    return_at TEXT NOT NULL,
    rental_days INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    id_type TEXT NOT NULL,
    id_number TEXT NOT NULL,
    driver_license_no TEXT NOT NULL,
    driver_license_expiry TEXT NOT NULL,
    emergency_contact_name TEXT NOT NULL DEFAULT '',
    emergency_contact_phone TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    pdpa_consent INTEGER NOT NULL DEFAULT 1,
    addons_json TEXT NOT NULL DEFAULT '[]',
    base_amount INTEGER NOT NULL,
    addons_amount INTEGER NOT NULL,
    deposit_amount INTEGER NOT NULL,
    total_amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
  );
`);

export const BRANCHES: BranchOption[] = [
  {
    id: 'thonglor',
    name_th: 'สาขาทองหล่อ (Flagship Lounge)',
    address_th: 'ซอยสุขุมวิท 55 (ทองหล่อ 13) กรุงเทพฯ',
    hours_th: '08:00 – 21:00 น.',
  },
  {
    id: 'suvarnabhumi',
    name_th: 'สนามบินสุวรรณภูมิ (BKK)',
    address_th: 'จุดรับรถผู้โดยสารขาเข้า ประตู 4 ชั้น 2',
    hours_th: 'เปิดบริการ 24 ชั่วโมง',
  },
  {
    id: 'donmueang',
    name_th: 'สนามบินดอนเมือง (DMK)',
    address_th: 'อาคารผู้โดยสาร 1 ประตู 2',
    hours_th: '06:00 – 23:00 น.',
  },
  {
    id: 'chiangmai',
    name_th: 'เชียงใหม่ (นิมมานเหมินท์ / CNX)',
    address_th: 'นิมมานเหมินท์ ซอย 9 และรับส่งสนามบินเชียงใหม่',
    hours_th: '08:00 – 20:00 น.',
  },
  {
    id: 'phuket',
    name_th: 'ภูเก็ต (สนามบิน HKT / เชิงทะเล)',
    address_th: 'ท่าอากาศยานภูเก็ต อาคารภายในประเทศ',
    hours_th: '07:00 – 22:00 น.',
  },
];

export const ADDONS: AddonOption[] = [
  {
    id: 'zero_deductible',
    name_th: 'ประกันชั้น 1 คุ้มครองเต็มรูปแบบ (Zero Deductible)',
    description_th: 'ไม่มีค่าเสียหายส่วนแรก ครอบคลุมกระจก ยาง และแบตเตอรี่',
    price_per_day: 390,
  },
  {
    id: 'unlimited_charge',
    name_th: 'แพ็กเกจชาร์จไฟไม่จำกัด (EV Charge Pass)',
    description_th: 'ชาร์จฟรีทุกสถานีเครือข่ายพันธมิตรทั่วประเทศ ไม่ต้องคืนแบตเต็ม',
    price_per_day: 290,
  },
  {
    id: 'child_seat',
    name_th: 'เบาะนิรภัยเด็ก ISOFIX (Cybex)',
    description_th: 'ติดตั้งพร้อมทำความสะอาดฆ่าเชื้อก่อนส่งมอบทุกครั้ง',
    price_per_day: 180,
  },
  {
    id: 'concierge_delivery',
    name_th: 'บริการส่ง–รับรถถึงบ้าน / โรงแรม (เขตเมือง)',
    description_th: 'พนักงานขับรถส่งมอบและตรวจรับถึงหน้าประตู',
    price_per_day: 500,
    is_flat: true,
  },
];

const SEED_VEHICLES: Omit<Vehicle, 'id'>[] = [
  {
    slug: 'byd-dolphin-extended',
    brand: 'BYD',
    model: 'Dolphin Extended Range',
    year: 2026,
    category: 'City',
    daily_rate: 1490,
    deposit_amount: 5000,
    range_km: 490,
    battery_kwh: 60.48,
    charging_kw: 88,
    power_hp: 204,
    zero_to_hundred: '7.0 วินาที',
    seats: 5,
    stock_count: 3,
    image_url: '/images/ev-city.jpg',
    tagline_th: 'คล่องตัวในเมือง เงียบสงบ ประหยัดพลังงานสำหรับทุกวัน',
    highlights: ['Apple CarPlay ไร้สาย', 'กล้องรอบคัน 360°', 'หลังคากระจก Panoramic'],
  },
  {
    slug: 'tesla-model-3-highland',
    brand: 'Tesla',
    model: 'Model 3 Long Range',
    year: 2026,
    category: 'Sedan',
    daily_rate: 3290,
    deposit_amount: 10000,
    range_km: 629,
    battery_kwh: 78.1,
    charging_kw: 250,
    power_hp: 498,
    zero_to_hundred: '4.4 วินาที',
    seats: 5,
    stock_count: 3,
    image_url: '/images/ev-sedan.jpg',
    tagline_th: 'ดีไซน์มินิมอลไร้กาลเวลา ห้องโดยสารเงียบสนิทระดับผู้บริหาร',
    highlights: ['Autopilot พร้อมใช้งาน', 'จอดูหนังด้านหลัง', 'Supercharger Ready'],
  },
  {
    slug: 'byd-seal-performance',
    brand: 'BYD',
    model: 'Seal AWD Performance',
    year: 2026,
    category: 'Sedan',
    daily_rate: 2590,
    deposit_amount: 8000,
    range_km: 580,
    battery_kwh: 82.5,
    charging_kw: 150,
    power_hp: 530,
    zero_to_hundred: '3.8 วินาที',
    seats: 5,
    stock_count: 2,
    image_url: '/images/ev-sport.jpg',
    tagline_th: 'สมรรถนะสปอร์ตขับเคลื่อน 4 ล้อ ตอบสนองเฉียบคมทุกโค้ง',
    highlights: ['เครื่องเสียง Dynaudio 12 ตัว', 'เบาะหนัง Nappa ระบายอากาศ', 'HUD จอสะท้อนกระจก'],
  },
  {
    slug: 'tesla-model-y-long-range',
    brand: 'Tesla',
    model: 'Model Y Long Range',
    year: 2026,
    category: 'SUV',
    daily_rate: 3690,
    deposit_amount: 10000,
    range_km: 533,
    battery_kwh: 78.1,
    charging_kw: 250,
    power_hp: 514,
    zero_to_hundred: '5.0 วินาที',
    seats: 5,
    stock_count: 2,
    image_url: '/images/ev-suv.jpg',
    tagline_th: 'พื้นที่กว้างขวางสำหรับครอบครัวและสัมภาระเดินทางไกล',
    highlights: ['ห้องเก็บสัมภาระ 2,158 ลิตร', 'กรองอากาศ HEPA', 'ขับเคลื่อน 4 ล้อ Dual Motor'],
  },
  {
    slug: 'porsche-taycan-atelier',
    brand: 'Porsche',
    model: 'Taycan 4S Electric',
    year: 2026,
    category: 'Luxury',
    daily_rate: 9900,
    deposit_amount: 25000,
    range_km: 642,
    battery_kwh: 105.0,
    charging_kw: 320,
    power_hp: 598,
    zero_to_hundred: '3.7 วินาที',
    seats: 4,
    stock_count: 1,
    image_url: '/images/ev-flagship.jpg',
    tagline_th: 'ที่สุดแห่งยนตรกรรมไฟฟ้าหรู สถาปัตยกรรม 800V ชาร์จไวเหนือระดับ',
    highlights: ['ช่วงล่างถุงลม Adaptive Air', 'ชาร์จ 10–80% ใน 18 นาที', 'Concierge ดูแลส่วนตัว 24 ชม.'],
  },
];

function seedDatabase() {
  const countRow = db.prepare('SELECT COUNT(*) as count FROM vehicles').get() as { count: number };
  if (countRow.count === 0) {
    const insertVehicle = db.prepare(`
      INSERT INTO vehicles (
        slug, brand, model, year, category, daily_rate, deposit_amount,
        range_km, battery_kwh, charging_kw, power_hp, zero_to_hundred,
        seats, stock_count, image_url, tagline_th, highlights_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const v of SEED_VEHICLES) {
      insertVehicle.run(
        v.slug,
        v.brand,
        v.model,
        v.year,
        v.category,
        v.daily_rate,
        v.deposit_amount,
        v.range_km,
        v.battery_kwh,
        v.charging_kw,
        v.power_hp,
        v.zero_to_hundred,
        v.seats,
        v.stock_count,
        v.image_url,
        v.tagline_th,
        JSON.stringify(v.highlights),
      );
    }
  }

  const bookingCount = db.prepare('SELECT COUNT(*) as count FROM bookings').get() as { count: number };
  if (bookingCount.count === 0) {
    const now = new Date().toISOString();
    const insertBooking = db.prepare(`
      INSERT INTO bookings (
        booking_code, vehicle_id, pickup_branch, return_branch, pickup_at, return_at,
        rental_days, customer_name, customer_phone, customer_email,
        id_type, id_number, driver_license_no, driver_license_expiry,
        emergency_contact_name, emergency_contact_phone, notes, pdpa_consent,
        addons_json, base_amount, addons_amount, deposit_amount, total_amount,
        status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertBooking.run(
      'ECO-2612-A84K',
      2,
      'thonglor',
      'thonglor',
      '2026-12-10T10:00',
      '2026-12-13T10:00',
      3,
      'ณัฐวุฒิ วัฒนากูล',
      '0894561234',
      'nattawut.w@example.com',
      'national_id',
      '1100400891234',
      '65001928',
      '2029-08-15',
      'พิมพ์ชนก วัฒนากูล',
      '0812223344',
      'ขอชาร์จแบต 100% ก่อนรับรถ',
      1,
      JSON.stringify(['zero_deductible', 'unlimited_charge']),
      9870,
      2040,
      10000,
      11910,
      'confirmed',
      now,
      now,
    );

    insertBooking.run(
      'ECO-2612-M31P',
      4,
      'suvarnabhumi',
      'suvarnabhumi',
      '2026-12-15T14:00',
      '2026-12-17T14:00',
      2,
      'อลิสา เจริญสุข',
      '0867789900',
      'alisa.j@example.com',
      'national_id',
      '1101500234567',
      '64008812',
      '2028-11-20',
      'ธนพล เจริญสุข',
      '0891112233',
      'ไฟลต์ TG601 ถึงเวลา 13:20',
      1,
      JSON.stringify(['child_seat']),
      7380,
      360,
      10000,
      7740,
      'confirmed',
      now,
      now,
    );
  }
}

seedDatabase();
