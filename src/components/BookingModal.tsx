import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  MapPin,
  Shield,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  AddonOption,
  BookingRecord,
  BranchOption,
  TripSearchState,
  Vehicle,
} from '../types';
import {
  calculateRentalDays,
  formatTHB,
  formatThaiDate,
  formatThaiDateTime,
  getBranchName,
} from '../utils/format';

interface BookingModalProps {
  vehicle: Vehicle;
  trip: TripSearchState;
  branches: BranchOption[];
  addons: AddonOption[];
  onClose: () => void;
  onBookingCreated: (booking: BookingRecord) => void;
}

interface FormState {
  pickupBranch: string;
  returnBranch: string;
  pickupAt: string;
  returnAt: string;
  selectedAddons: string[];
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  idType: 'national_id' | 'passport';
  idNumber: string;
  driverLicenseNo: string;
  driverLicenseExpiry: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  notes: string;
  pdpaConsent: boolean;
}

export function BookingModal({
  vehicle,
  trip,
  branches,
  addons,
  onClose,
  onBookingCreated,
}: BookingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const [form, setForm] = useState<FormState>({
    pickupBranch: trip.pickupBranch,
    returnBranch: trip.returnBranch,
    pickupAt: trip.pickupAt,
    returnAt: trip.returnAt,
    selectedAddons: ['zero_deductible'],
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    idType: 'national_id',
    idNumber: '',
    driverLicenseNo: '',
    driverLicenseExpiry: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    notes: '',
    pdpaConsent: false,
  });

  const rentalDays = useMemo(
    () => calculateRentalDays(form.pickupAt, form.returnAt),
    [form.pickupAt, form.returnAt],
  );

  const baseAmount = vehicle.daily_rate * rentalDays;
  const addonsAmount = useMemo(() => {
    return form.selectedAddons.reduce((sum, id) => {
      const addon = addons.find((a) => a.id === id);
      if (!addon) return sum;
      return sum + (addon.is_flat ? addon.price_per_day : addon.price_per_day * rentalDays);
    }, 0);
  }, [form.selectedAddons, addons, rentalDays]);

  const totalAmount = baseAmount + addonsAmount;

  const toggleAddon = (id: string) => {
    setForm((prev) => ({
      ...prev,
      selectedAddons: prev.selectedAddons.includes(id)
        ? prev.selectedAddons.filter((item) => item !== id)
        : [...prev.selectedAddons, id],
    }));
  };

  const validateStep1 = (): boolean => {
    const errs: Record<string, string> = {};
    const pMs = Date.parse(form.pickupAt);
    const rMs = Date.parse(form.returnAt);
    if (Number.isNaN(pMs)) errs.pickup_at = 'กรุณาระบุวัน–เวลารับรถ';
    if (Number.isNaN(rMs) || (!Number.isNaN(pMs) && rMs <= pMs)) {
      errs.return_at = 'วัน–เวลาคืนรถต้องอยู่หลังเวลารับรถ';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errs: Record<string, string> = {};
    if (form.customerName.trim().length < 2) {
      errs.customer_name = 'กรุณากรอกชื่อ–นามสกุลผู้เช่า';
    }
    const phoneDigits = form.customerPhone.replace(/[\s-]/g, '');
    if (!/^0\d{8,9}$/.test(phoneDigits) && !/^\+\d{9,14}$/.test(phoneDigits)) {
      errs.customer_phone = 'กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (เช่น 0812345678)';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail.trim())) {
      errs.customer_email = 'กรุณากรอกอีเมลให้ถูกต้อง';
    }
    const cleanId = form.idNumber.replace(/[\s-]/g, '').toUpperCase();
    if (form.idType === 'national_id') {
      if (!/^\d{13}$/.test(cleanId)) {
        errs.id_number = 'เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก';
      }
    } else if (!/^[A-Z0-9]{6,15}$/.test(cleanId)) {
      errs.id_number = 'หมายเลขหนังสือเดินทางต้องมี 6–15 ตัวอักษร';
    }
    if (form.driverLicenseNo.trim().length < 6) {
      errs.driver_license_no = 'กรุณากรอกหมายเลขใบขับขี่อย่างน้อย 6 หลัก';
    }
    const expiryMs = form.driverLicenseExpiry ? Date.parse(form.driverLicenseExpiry) : NaN;
    const returnMs = Date.parse(form.returnAt);
    if (Number.isNaN(expiryMs)) {
      errs.driver_license_expiry = 'กรุณาระบุวันหมดอายุใบขับขี่';
    } else if (!Number.isNaN(returnMs) && expiryMs < returnMs) {
      errs.driver_license_expiry = 'วันหมดอายุใบขับขี่ต้องไม่น้อยกว่าวันคืนรถ';
    }
    if (!form.pdpaConsent) {
      errs.pdpa_consent = 'กรุณายอมรับเงื่อนไขการเช่าและนโยบายคุ้มครองข้อมูลส่วนบุคคล';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (!validateStep2()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicle_id: vehicle.id,
          pickup_branch: form.pickupBranch,
          return_branch: form.returnBranch,
          pickup_at: form.pickupAt,
          return_at: form.returnAt,
          customer_name: form.customerName.trim(),
          customer_phone: form.customerPhone.trim(),
          customer_email: form.customerEmail.trim(),
          id_type: form.idType,
          id_number: form.idNumber.trim(),
          driver_license_no: form.driverLicenseNo.trim(),
          driver_license_expiry: form.driverLicenseExpiry,
          emergency_contact_name: form.emergencyContactName.trim(),
          emergency_contact_phone: form.emergencyContactPhone.trim(),
          notes: form.notes.trim(),
          pdpa_consent: form.pdpaConsent,
          addons: form.selectedAddons,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.errors) setFieldErrors(data.errors);
        setServerError(data.error || 'ไม่สามารถบันทึกการจองได้ กรุณาลองใหม่อีกครั้ง');
        return;
      }

      setConfirmedBooking(data.booking);
      onBookingCreated(data.booking);
      setStep(3);
    } catch {
      setServerError('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!confirmedBooking) return;
    await navigator.clipboard.writeText(confirmedBooking.booking_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6">
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#DFDDD4] bg-[#FAF9F6] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E6E4DD] bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#A68B64] uppercase">
              {step === 1 && 'Step 1 of 3 · กำหนดการและบริการเสริม'}
              {step === 2 && 'Step 2 of 3 · ข้อมูลผู้เช่าที่จำเป็น'}
              {step === 3 && 'Step 3 of 3 · ยืนยันการจองสำเร็จ'}
            </p>
            <h3 className="mt-0.5 text-lg font-semibold text-[#141615]">
              {vehicle.brand} {vehicle.model}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="rounded-full p-2 text-[#575651] transition hover:bg-[#F3F1EB] hover:text-[#141615]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="grid grid-cols-3 bg-[#EFECE5]">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1 transition-all duration-300 ${
                step >= idx ? 'bg-[#163A32]' : 'bg-transparent'
              }`}
            />
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 && (
            <div className="space-y-6">
              {/* Vehicle Compact Card */}
              <div className="flex flex-col gap-4 rounded-2xl border border-[#E5E2DA] bg-white p-4 sm:flex-row sm:items-center">
                <img
                  src={vehicle.image_url}
                  alt={vehicle.model}
                  className="studio-surface h-24 w-full rounded-xl object-cover sm:w-36"
                />
                <div className="flex-1">
                  <span className="rounded-full bg-[#163A32]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#163A32]">
                    {vehicle.category} · ระยะทาง {vehicle.range_km} กม.
                  </span>
                  <h4 className="mt-1.5 text-base font-semibold text-[#141615]">
                    {vehicle.brand} {vehicle.model} ({vehicle.year})
                  </h4>
                  <p className="text-xs text-[#575651]">{vehicle.tagline_th}</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-lg font-semibold text-[#163A32]">
                    {formatTHB(vehicle.daily_rate)}
                  </p>
                  <p className="text-xs text-[#7A7872]">ต่อวัน</p>
                </div>
              </div>

              {/* Trip Fields */}
              <div className="grid gap-4 rounded-2xl border border-[#E5E2DA] bg-white p-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#575651]">
                    <MapPin className="h-3.5 w-3.5 text-[#163A32]" />
                    <span>สาขารับรถ</span>
                  </label>
                  <select
                    value={form.pickupBranch}
                    onChange={(e) => setForm({ ...form, pickupBranch: e.target.value })}
                    className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name_th}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#575651]">
                    <MapPin className="h-3.5 w-3.5 text-[#A68B64]" />
                    <span>สาขาคืนรถ</span>
                  </label>
                  <select
                    value={form.returnBranch}
                    onChange={(e) => setForm({ ...form, returnBranch: e.target.value })}
                    className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name_th}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#575651]">
                    <Calendar className="h-3.5 w-3.5 text-[#163A32]" />
                    <span>วัน–เวลารับรถ</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={form.pickupAt}
                    onChange={(e) => setForm({ ...form, pickupAt: e.target.value })}
                    className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                  />
                  {fieldErrors.pickup_at && (
                    <p className="mt-1 text-xs text-rose-600">{fieldErrors.pickup_at}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#575651]">
                    <Calendar className="h-3.5 w-3.5 text-[#163A32]" />
                    <span>วัน–เวลาคืนรถ</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={form.returnAt}
                    onChange={(e) => setForm({ ...form, returnAt: e.target.value })}
                    className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                  />
                  {fieldErrors.return_at && (
                    <p className="mt-1 text-xs text-rose-600">{fieldErrors.return_at}</p>
                  )}
                </div>
              </div>

              {/* Add-ons */}
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#141615]">
                  <Shield className="h-4 w-4 text-[#163A32]" />
                  <span>เลือกความคุ้มครองและบริการเสริม</span>
                </h4>
                <div className="space-y-2.5">
                  {addons.map((addon) => {
                    const checked = form.selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex w-full items-start justify-between gap-4 rounded-2xl border p-4 text-left transition ${
                          checked
                            ? 'border-[#163A32] bg-[#163A32]/[0.04]'
                            : 'border-[#E5E2DA] bg-white hover:border-[#C9C6BC]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              checked
                                ? 'border-[#163A32] bg-[#163A32] text-white'
                                : 'border-[#C9C6BC] bg-white'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#141615]">{addon.name_th}</p>
                            <p className="mt-0.5 text-xs text-[#575651]">{addon.description_th}</p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold text-[#141615]">
                            +{formatTHB(addon.price_per_day)}
                          </p>
                          <p className="text-[11px] text-[#7A7872]">
                            {addon.is_flat ? 'ต่อทริป' : 'ต่อวัน'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Summary */}
              <div className="rounded-2xl border border-[#DFDDD4] bg-white p-5 text-sm">
                <div className="flex justify-between text-[#575651]">
                  <span>
                    ค่าเช่ารถ ({formatTHB(vehicle.daily_rate)} × {rentalDays} วัน)
                  </span>
                  <span className="font-medium text-[#141615]">{formatTHB(baseAmount)}</span>
                </div>
                <div className="mt-2 flex justify-between text-[#575651]">
                  <span>บริการเสริมที่เลือก</span>
                  <span className="font-medium text-[#141615]">{formatTHB(addonsAmount)}</span>
                </div>
                <div className="mt-3 flex justify-between border-t border-[#EFECE5] pt-3 text-base font-semibold text-[#141615]">
                  <span>ยอดค่าเช่าสุทธิ</span>
                  <span className="text-[#163A32]">{formatTHB(totalAmount)}</span>
                </div>
                <div className="mt-2 flex justify-between text-xs text-[#7A7872]">
                  <span>เงินมัดจำประกันรถ (ชำระวันรับรถ และคืนเต็มจำนวนเมื่อคืนรถ)</span>
                  <span>{formatTHB(vehicle.deposit_amount)}</span>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <form id="booking-kyc-form" onSubmit={handleSubmit} className="space-y-6">
              {serverError && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {serverError}
                </div>
              )}

              {/* Customer Contact */}
              <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
                <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#141615]">
                  <UserCheck className="h-4 w-4 text-[#163A32]" />
                  <span>ข้อมูลผู้เช่าหลัก (สำหรับสัญญาเช่าและการติดต่อ)</span>
                </h4>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      ชื่อ–นามสกุล (ตรงตามบัตรประชาชน / พาสปอร์ต) *
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น พิมพ์ชนก รัตนากร"
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                    />
                    {fieldErrors.customer_name && (
                      <p className="mt-1 text-xs text-rose-600">{fieldErrors.customer_name}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      เบอร์โทรศัพท์มือถือ *
                    </label>
                    <input
                      type="tel"
                      placeholder="0812345678"
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                    />
                    {fieldErrors.customer_phone && (
                      <p className="mt-1 text-xs text-rose-600">{fieldErrors.customer_phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      อีเมล (สำหรับส่งใบยืนยันการจอง) *
                    </label>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={form.customerEmail}
                      onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                      className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                    />
                    {fieldErrors.customer_email && (
                      <p className="mt-1 text-xs text-rose-600">{fieldErrors.customer_email}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Essential Identity & Driver License */}
              <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
                <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#141615]">
                  <FileText className="h-4 w-4 text-[#163A32]" />
                  <span>เอกสารยืนยันตัวตนและใบอนุญาตขับขี่</span>
                </h4>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      ประเภทเอกสารยืนยันตัวตน *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, idType: 'national_id', idNumber: '' })}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                          form.idType === 'national_id'
                            ? 'border-[#163A32] bg-[#163A32] text-white'
                            : 'border-[#DFDDD4] bg-[#FAF9F6] text-[#575651]'
                        }`}
                      >
                        บัตรประชาชน
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, idType: 'passport', idNumber: '' })}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                          form.idType === 'passport'
                            ? 'border-[#163A32] bg-[#163A32] text-white'
                            : 'border-[#DFDDD4] bg-[#FAF9F6] text-[#575651]'
                        }`}
                      >
                        หนังสือเดินทาง
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      {form.idType === 'national_id'
                        ? 'เลขบัตรประชาชน (13 หลัก) *'
                        : 'หมายเลขหนังสือเดินทาง (Passport No.) *'}
                    </label>
                    <input
                      type="text"
                      maxLength={form.idType === 'national_id' ? 13 : 15}
                      placeholder={form.idType === 'national_id' ? '1100400123456' : 'AA1234567'}
                      value={form.idNumber}
                      onChange={(e) => setForm({ ...form, idNumber: e.target.value })}
                      className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                    />
                    {fieldErrors.id_number && (
                      <p className="mt-1 text-xs text-rose-600">{fieldErrors.id_number}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      หมายเลขใบอนุญาตขับขี่ *
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น 65001928"
                      value={form.driverLicenseNo}
                      onChange={(e) => setForm({ ...form, driverLicenseNo: e.target.value })}
                      className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                    />
                    {fieldErrors.driver_license_no && (
                      <p className="mt-1 text-xs text-rose-600">{fieldErrors.driver_license_no}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      วันหมดอายุใบขับขี่ *
                    </label>
                    <input
                      type="date"
                      value={form.driverLicenseExpiry}
                      onChange={(e) => setForm({ ...form, driverLicenseExpiry: e.target.value })}
                      className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                    />
                    {fieldErrors.driver_license_expiry && (
                      <p className="mt-1 text-xs text-rose-600">
                        {fieldErrors.driver_license_expiry}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Emergency Contact & Notes */}
              <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
                <h4 className="mb-4 text-sm font-semibold text-[#141615]">
                  ผู้ติดต่อฉุกเฉินและหมายเหตุเพิ่มเติม
                </h4>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      ชื่อผู้ติดต่อฉุกเฉิน (แนะนำ)
                    </label>
                    <input
                      type="text"
                      placeholder="ชื่อญาติหรือผู้ติดต่อสำรอง"
                      value={form.emergencyContactName}
                      onChange={(e) =>
                        setForm({ ...form, emergencyContactName: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      เบอร์โทรผู้ติดต่อฉุกเฉิน
                    </label>
                    <input
                      type="tel"
                      placeholder="089xxxxxxx"
                      value={form.emergencyContactPhone}
                      onChange={(e) =>
                        setForm({ ...form, emergencyContactPhone: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-[#575651]">
                      หมายเหตุ / เลขเที่ยวบิน (ถ้ามี)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="เช่น เที่ยวบิน TG601 ถึงสุวรรณภูมิ 13:20 น. หรือขอชาร์จแบต 100%"
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      className="w-full rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#163A32] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* PDPA Consent */}
              <div className="rounded-2xl border border-[#E5E2DA] bg-white p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={form.pdpaConsent}
                    onChange={(e) => setForm({ ...form, pdpaConsent: e.target.checked })}
                    className="mt-1 h-4 w-4 rounded border-[#C9C6BC] accent-[#163A32]"
                  />
                  <span className="text-xs leading-relaxed text-[#575651]">
                    ข้าพเจ้ายืนยันว่าข้อมูลข้างต้นเป็นความจริง และยินยอมให้ ECOCAR จัดเก็บและใช้ข้อมูลส่วนบุคคลเพื่อการยืนยันตัวตน ทำสัญญาเช่า และดูแลความปลอดภัยตลอดระยะเวลาเช่ารถตามนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)
                  </span>
                </label>
                {fieldErrors.pdpa_consent && (
                  <p className="mt-2 text-xs text-rose-600">{fieldErrors.pdpa_consent}</p>
                )}
              </div>
            </form>
          )}

          {step === 3 && confirmedBooking && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#163A32]/20 bg-white p-6 text-center shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#163A32]/10 text-[#163A32]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h4 className="mt-3 text-2xl font-semibold text-[#141615]">
                  บันทึกการจองเรียบร้อยแล้ว
                </h4>
                <p className="mt-1 text-sm text-[#575651]">
                  กรุณาเก็บรหัสการจองนี้ไว้เพื่อแสดงต่อเจ้าหน้าที่ในวันรับรถ
                </p>

                <div className="mx-auto mt-5 inline-flex items-center gap-3 rounded-2xl border border-[#DFDDD4] bg-[#FAF9F6] px-5 py-3">
                  <div className="text-left">
                    <span className="block text-[10px] tracking-[0.2em] text-[#7A7872] uppercase">
                      Booking Reference
                    </span>
                    <span className="font-mono text-xl font-semibold tracking-wider text-[#163A32]">
                      {confirmedBooking.booking_code}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="rounded-xl border border-[#DFDDD4] bg-white px-3 py-1.5 text-xs font-medium text-[#141615] transition hover:bg-[#F3F1EB]"
                  >
                    {copiedCode ? (
                      <span className="inline-flex items-center gap-1 text-[#163A32]">
                        <Check className="h-3.5 w-3.5" /> คัดลอกแล้ว
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Copy className="h-3.5 w-3.5" /> คัดลอก
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid gap-4 rounded-2xl border border-[#E5E2DA] bg-white p-5 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#7A7872]">รถยนต์ที่จอง</p>
                  <p className="mt-0.5 font-semibold text-[#141615]">
                    {confirmedBooking.vehicle_name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A7872]">ผู้เช่า</p>
                  <p className="mt-0.5 font-semibold text-[#141615]">
                    {confirmedBooking.customer_name} · {confirmedBooking.customer_phone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A7872]">รับรถ</p>
                  <p className="mt-0.5 font-medium text-[#141615]">
                    {getBranchName(branches, confirmedBooking.pickup_branch)}
                  </p>
                  <p className="text-xs text-[#575651]">
                    {formatThaiDateTime(confirmedBooking.pickup_at)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A7872]">คืนรถ</p>
                  <p className="mt-0.5 font-medium text-[#141615]">
                    {getBranchName(branches, confirmedBooking.return_branch)}
                  </p>
                  <p className="text-xs text-[#575651]">
                    {formatThaiDateTime(confirmedBooking.return_at)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A7872]">เอกสารยืนยันตัวตน & ใบขับขี่</p>
                  <p className="mt-0.5 text-xs text-[#141615]">
                    {confirmedBooking.id_type === 'national_id' ? 'บัตรประชาชน' : 'พาสปอร์ต'}:{' '}
                    {confirmedBooking.id_number} · ใบขับขี่ {confirmedBooking.driver_license_no} (หมดอายุ{' '}
                    {formatThaiDate(confirmedBooking.driver_license_expiry)})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A7872]">ยอดค่าเช่าสุทธิ ({confirmedBooking.rental_days} วัน)</p>
                  <p className="mt-0.5 text-lg font-semibold text-[#163A32]">
                    {formatTHB(confirmedBooking.total_amount)}
                  </p>
                  <p className="text-xs text-[#7A7872]">
                    มัดจำประกันวันรับรถ {formatTHB(confirmedBooking.deposit_amount)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-[#E6E4DD] bg-white px-6 py-4">
          {step === 1 && (
            <>
              <div>
                <p className="text-xs text-[#7A7872]">ยอดรวม {rentalDays} วัน</p>
                <p className="text-lg font-semibold text-[#163A32]">{formatTHB(totalAmount)}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#163A32] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#0F2A24]"
              >
                <span>ถัดไป: กรอกข้อมูลผู้เช่า</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDDD4] px-5 py-2.5 text-sm font-medium text-[#575651] transition hover:bg-[#FAF9F6]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>ย้อนกลับ</span>
              </button>
              <button
                type="submit"
                form="booking-kyc-form"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-[#163A32] px-7 py-2.5 text-sm font-medium text-white transition hover:bg-[#0F2A24] disabled:opacity-60"
              >
                <span>{submitting ? 'กำลังบันทึกข้อมูล...' : 'ยืนยันการจอง'}</span>
                <Check className="h-4 w-4" />
              </button>
            </>
          )}

          {step === 3 && (
            <div className="flex w-full justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#141615] px-7 py-2.5 text-sm font-medium text-white transition hover:bg-[#163A32]"
              >
                เสร็จสิ้น
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
