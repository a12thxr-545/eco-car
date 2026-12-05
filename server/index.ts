import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { ADDONS, BRANCHES, db } from './db.js';
import type { BookingRecord, BookingStatus, CreateBookingInput, Vehicle } from './types.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json());

interface VehicleRow {
  id: number;
  slug: string;
  brand: string;
  model: string;
  year: number;
  category: Vehicle['category'];
  daily_rate: number;
  deposit_amount: number;
  range_km: number;
  battery_kwh: number;
  charging_kw: number;
  power_hp: number;
  zero_to_hundred: string;
  seats: number;
  stock_count: number;
  image_url: string;
  tagline_th: string;
  highlights_json: string;
}

interface BookingRow {
  id: number;
  booking_code: string;
  vehicle_id: number;
  vehicle_name?: string;
  vehicle_category?: string;
  vehicle_image?: string;
  pickup_branch: string;
  return_branch: string;
  pickup_at: string;
  return_at: string;
  rental_days: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  id_type: 'national_id' | 'passport';
  id_number: string;
  driver_license_no: string;
  driver_license_expiry: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  notes: string;
  pdpa_consent: number;
  addons_json: string;
  base_amount: number;
  addons_amount: number;
  deposit_amount: number;
  total_amount: number;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
}

function mapVehicle(row: VehicleRow): Vehicle {
  return {
    id: row.id,
    slug: row.slug,
    brand: row.brand,
    model: row.model,
    year: row.year,
    category: row.category,
    daily_rate: row.daily_rate,
    deposit_amount: row.deposit_amount,
    range_km: row.range_km,
    battery_kwh: row.battery_kwh,
    charging_kw: row.charging_kw,
    power_hp: row.power_hp,
    zero_to_hundred: row.zero_to_hundred,
    seats: row.seats,
    stock_count: row.stock_count,
    image_url: row.image_url,
    tagline_th: row.tagline_th,
    highlights: JSON.parse(row.highlights_json) as string[],
  };
}

function mapBooking(row: BookingRow): BookingRecord {
  return {
    id: row.id,
    booking_code: row.booking_code,
    vehicle_id: row.vehicle_id,
    vehicle_name: row.vehicle_name,
    vehicle_category: row.vehicle_category,
    vehicle_image: row.vehicle_image,
    pickup_branch: row.pickup_branch,
    return_branch: row.return_branch,
    pickup_at: row.pickup_at,
    return_at: row.return_at,
    rental_days: row.rental_days,
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    customer_email: row.customer_email,
    id_type: row.id_type,
    id_number: row.id_number,
    driver_license_no: row.driver_license_no,
    driver_license_expiry: row.driver_license_expiry,
    emergency_contact_name: row.emergency_contact_name,
    emergency_contact_phone: row.emergency_contact_phone,
    notes: row.notes,
    pdpa_consent: row.pdpa_consent,
    addons: JSON.parse(row.addons_json) as string[],
    base_amount: row.base_amount,
    addons_amount: row.addons_amount,
    deposit_amount: row.deposit_amount,
    total_amount: row.total_amount,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function countOverlappingBookings(vehicleId: number, pickupAt: string, returnAt: string): number {
  const row = db
    .prepare(
      `SELECT COUNT(*) as cnt FROM bookings
       WHERE vehicle_id = ?
         AND status IN ('confirmed', 'picked_up')
         AND pickup_at < ?
         AND return_at > ?`,
    )
    .get(vehicleId, returnAt, pickupAt) as { cnt: number };
  return row.cnt;
}

function generateBookingCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ECO-${yy}${mm}-${rand}`;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/meta', (_req: Request, res: Response) => {
  res.json({ branches: BRANCHES, addons: ADDONS });
});

app.get('/api/vehicles', (req: Request, res: Response) => {
  const pickupAt = typeof req.query.pickup_at === 'string' ? req.query.pickup_at : '';
  const returnAt = typeof req.query.return_at === 'string' ? req.query.return_at : '';

  const rows = db.prepare('SELECT * FROM vehicles ORDER BY daily_rate ASC').all() as unknown as VehicleRow[];
  const vehicles = rows.map((row) => {
    const vehicle = mapVehicle(row);
    let availableUnits = vehicle.stock_count;
    if (pickupAt && returnAt && returnAt > pickupAt) {
      const used = countOverlappingBookings(vehicle.id, pickupAt, returnAt);
      availableUnits = Math.max(0, vehicle.stock_count - used);
    }
    return {
      ...vehicle,
      available_units: availableUnits,
    };
  });

  res.json({ vehicles });
});

app.get('/api/bookings', (req: Request, res: Response) => {
  const statusFilter = typeof req.query.status === 'string' ? req.query.status : '';
  const query = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

  const rows = db
    .prepare(
      `SELECT b.*, (v.brand || ' ' || v.model) as vehicle_name, v.category as vehicle_category, v.image_url as vehicle_image
       FROM bookings b
       JOIN vehicles v ON b.vehicle_id = v.id
       ORDER BY b.created_at DESC`,
    )
    .all() as unknown as BookingRow[];

  let bookings = rows.map(mapBooking);

  if (statusFilter && statusFilter !== 'all') {
    bookings = bookings.filter((b) => b.status === statusFilter);
  }
  if (query) {
    bookings = bookings.filter(
      (b) =>
        b.booking_code.toLowerCase().includes(query) ||
        b.customer_name.toLowerCase().includes(query) ||
        b.customer_phone.toLowerCase().includes(query) ||
        b.customer_email.toLowerCase().includes(query),
    );
  }

  res.json({ bookings });
});

app.get('/api/bookings/lookup', (req: Request, res: Response) => {
  const code = typeof req.query.code === 'string' ? req.query.code.trim().toUpperCase() : '';
  const contact = typeof req.query.contact === 'string' ? req.query.contact.trim().toLowerCase() : '';

  if (!code && !contact) {
    res.status(400).json({ error: 'กรุณาระบุรหัสการจอง หรือ เบอร์โทรศัพท์ / อีเมล' });
    return;
  }

  const rows = db
    .prepare(
      `SELECT b.*, (v.brand || ' ' || v.model) as vehicle_name, v.category as vehicle_category, v.image_url as vehicle_image
       FROM bookings b
       JOIN vehicles v ON b.vehicle_id = v.id
       WHERE (? != '' AND UPPER(b.booking_code) = ?)
          OR (? != '' AND (LOWER(b.customer_email) = ? OR REPLACE(b.customer_phone, '-', '') = ?))
       ORDER BY b.created_at DESC`,
    )
    .all(code, code, contact, contact, contact.replace(/-/g, '')) as unknown as BookingRow[];

  res.json({ bookings: rows.map(mapBooking) });
});

app.get('/api/bookings/export.csv', (_req: Request, res: Response) => {
  const rows = db
    .prepare(
      `SELECT b.*, (v.brand || ' ' || v.model) as vehicle_name
       FROM bookings b
       JOIN vehicles v ON b.vehicle_id = v.id
       ORDER BY b.created_at DESC`,
    )
    .all() as unknown as BookingRow[];

  const headers = [
    'Booking Code',
    'Status',
    'Vehicle',
    'Pickup Branch',
    'Return Branch',
    'Pickup At',
    'Return At',
    'Days',
    'Customer Name',
    'Phone',
    'Email',
    'ID Type',
    'ID Number',
    'Driver License No',
    'License Expiry',
    'Emergency Contact',
    'Emergency Phone',
    'Total THB',
    'Deposit THB',
    'Notes',
    'Created At',
  ];

  const escapeCsv = (val: unknown) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const lines = [
    headers.map(escapeCsv).join(','),
    ...rows.map((r) =>
      [
        r.booking_code,
        r.status,
        r.vehicle_name,
        r.pickup_branch,
        r.return_branch,
        r.pickup_at,
        r.return_at,
        r.rental_days,
        r.customer_name,
        r.customer_phone,
        r.customer_email,
        r.id_type,
        r.id_number,
        r.driver_license_no,
        r.driver_license_expiry,
        r.emergency_contact_name,
        r.emergency_contact_phone,
        r.total_amount,
        r.deposit_amount,
        r.notes,
        r.created_at,
      ]
        .map(escapeCsv)
        .join(','),
    ),
  ];

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="ecocar-bookings.csv"');
  res.send('\uFEFF' + lines.join('\n'));
});

app.post('/api/bookings', (req: Request, res: Response) => {
  const body = req.body as Partial<CreateBookingInput>;

  const errors: Record<string, string> = {};

  if (!body.vehicle_id) errors.vehicle_id = 'กรุณาเลือกรุ่นรถยนต์ไฟฟ้า';
  if (!body.pickup_branch || !BRANCHES.some((b) => b.id === body.pickup_branch)) {
    errors.pickup_branch = 'กรุณาเลือกสาขารับรถ';
  }
  if (!body.return_branch || !BRANCHES.some((b) => b.id === body.return_branch)) {
    errors.return_branch = 'กรุณาเลือกสาขาคืนรถ';
  }

  const pickupMs = body.pickup_at ? Date.parse(body.pickup_at) : NaN;
  const returnMs = body.return_at ? Date.parse(body.return_at) : NaN;
  if (Number.isNaN(pickupMs)) errors.pickup_at = 'กรุณาระบุวันและเวลารับรถ';
  if (Number.isNaN(returnMs)) errors.return_at = 'กรุณาระบุวันและเวลาคืนรถ';
  if (!Number.isNaN(pickupMs) && !Number.isNaN(returnMs) && returnMs <= pickupMs) {
    errors.return_at = 'วัน-เวลาคืนรถต้องอยู่หลังเวลารับรถ';
  }

  const customerName = (body.customer_name ?? '').trim();
  if (customerName.length < 2) errors.customer_name = 'กรุณากรอกชื่อ–นามสกุลผู้เช่า';

  const phoneDigits = (body.customer_phone ?? '').replace(/[\s-]/g, '');
  if (!/^0\d{8,9}$/.test(phoneDigits) && !/^\+\d{9,14}$/.test(phoneDigits)) {
    errors.customer_phone = 'กรุณากรอกเบอร์โทรศัพท์ที่ติดต่อได้ (เช่น 0812345678)';
  }

  const email = (body.customer_email ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.customer_email = 'กรุณากรอกอีเมลให้ถูกต้อง';
  }

  const idType = body.id_type === 'passport' ? 'passport' : 'national_id';
  const idNumber = (body.id_number ?? '').replace(/[\s-]/g, '').toUpperCase();
  if (idType === 'national_id') {
    if (!/^\d{13}$/.test(idNumber)) {
      errors.id_number = 'เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก';
    }
  } else if (!/^[A-Z0-9]{6,15}$/.test(idNumber)) {
    errors.id_number = 'หมายเลขหนังสือเดินทางต้องมี 6–15 ตัวอักษร';
  }

  const licenseNo = (body.driver_license_no ?? '').trim();
  if (licenseNo.length < 6) {
    errors.driver_license_no = 'กรุณากรอกหมายเลขใบขับขี่ให้ถูกต้อง (อย่างน้อย 6 หลัก)';
  }

  const licenseExpiry = (body.driver_license_expiry ?? '').trim();
  const licenseExpiryMs = licenseExpiry ? Date.parse(licenseExpiry) : NaN;
  if (Number.isNaN(licenseExpiryMs)) {
    errors.driver_license_expiry = 'กรุณาระบุวันหมดอายุใบขับขี่';
  } else if (!Number.isNaN(returnMs) && licenseExpiryMs < returnMs) {
    errors.driver_license_expiry = 'ใบขับขี่ต้องไม่หมดอายุก่อนวันคืนรถ';
  }

  if (!body.pdpa_consent) {
    errors.pdpa_consent = 'กรุณายอมรับข้อตกลงและนโยบายคุ้มครองข้อมูลส่วนบุคคล';
  }

  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: 'ข้อมูลไม่ครบถ้วนหรือรูปแบบไม่ถูกต้อง', errors });
    return;
  }

  const vehicleRow = db
    .prepare('SELECT * FROM vehicles WHERE id = ?')
    .get(body.vehicle_id!) as unknown as VehicleRow | undefined;

  if (!vehicleRow) {
    res.status(404).json({ error: 'ไม่พบรถยนต์ไฟฟ้าที่เลือก' });
    return;
  }

  const overlapping = countOverlappingBookings(vehicleRow.id, body.pickup_at!, body.return_at!);
  if (overlapping >= vehicleRow.stock_count) {
    res.status(409).json({
      error: `ขออภัย ${vehicleRow.brand} ${vehicleRow.model} ถูกจองเต็มในช่วงเวลาดังกล่าว กรุณาเลือกเวลาอื่นหรือรุ่นอื่น`,
    });
    return;
  }

  const rentalDays = Math.max(1, Math.ceil((returnMs - pickupMs) / (1000 * 60 * 60 * 24)));
  const selectedAddonIds = Array.isArray(body.addons)
    ? body.addons.filter((id) => ADDONS.some((a) => a.id === id))
    : [];

  const baseAmount = vehicleRow.daily_rate * rentalDays;
  const addonsAmount = selectedAddonIds.reduce((sum, id) => {
    const addon = ADDONS.find((a) => a.id === id);
    if (!addon) return sum;
    return sum + (addon.is_flat ? addon.price_per_day : addon.price_per_day * rentalDays);
  }, 0);
  const totalAmount = baseAmount + addonsAmount;

  let bookingCode = generateBookingCode();
  while (db.prepare('SELECT 1 FROM bookings WHERE booking_code = ?').get(bookingCode)) {
    bookingCode = generateBookingCode();
  }

  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO bookings (
        booking_code, vehicle_id, pickup_branch, return_branch, pickup_at, return_at,
        rental_days, customer_name, customer_phone, customer_email,
        id_type, id_number, driver_license_no, driver_license_expiry,
        emergency_contact_name, emergency_contact_phone, notes, pdpa_consent,
        addons_json, base_amount, addons_amount, deposit_amount, total_amount,
        status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      bookingCode,
      vehicleRow.id,
      body.pickup_branch!,
      body.return_branch!,
      body.pickup_at!,
      body.return_at!,
      rentalDays,
      customerName,
      phoneDigits,
      email,
      idType,
      idNumber,
      licenseNo,
      licenseExpiry,
      (body.emergency_contact_name ?? '').trim(),
      (body.emergency_contact_phone ?? '').trim(),
      (body.notes ?? '').trim(),
      1,
      JSON.stringify(selectedAddonIds),
      baseAmount,
      addonsAmount,
      vehicleRow.deposit_amount,
      totalAmount,
      'confirmed',
      now,
      now,
    );

  const createdRow = db
    .prepare(
      `SELECT b.*, (v.brand || ' ' || v.model) as vehicle_name, v.category as vehicle_category, v.image_url as vehicle_image
       FROM bookings b
       JOIN vehicles v ON b.vehicle_id = v.id
       WHERE b.id = ?`,
    )
    .get(result.lastInsertRowid) as unknown as BookingRow;

  res.status(201).json({ booking: mapBooking(createdRow) });
});

app.patch('/api/bookings/:id/status', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const status = req.body?.status as BookingStatus | undefined;
  const validStatuses: BookingStatus[] = ['confirmed', 'picked_up', 'completed', 'cancelled'];

  if (!id || !status || !validStatuses.includes(status)) {
    res.status(400).json({ error: 'สถานะไม่ถูกต้อง' });
    return;
  }

  const existing = db.prepare('SELECT id FROM bookings WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'ไม่พบข้อมูลการจอง' });
    return;
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE bookings SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);

  const updated = db
    .prepare(
      `SELECT b.*, (v.brand || ' ' || v.model) as vehicle_name, v.category as vehicle_category, v.image_url as vehicle_image
       FROM bookings b
       JOIN vehicles v ON b.vehicle_id = v.id
       WHERE b.id = ?`,
    )
    .get(id) as unknown as BookingRow;

  res.json({ booking: mapBooking(updated) });
});

// Serve static production bundle if built
const distDir = path.resolve(process.cwd(), 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req: Request, res: Response) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`ECOCAR API server running on http://localhost:${PORT}`);
});
