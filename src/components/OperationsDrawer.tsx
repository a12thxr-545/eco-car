import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  Search,
  X,
} from 'lucide-react';
import type { AddonOption, BookingRecord, BookingStatus, BranchOption } from '../types';
import {
  STATUS_META,
  formatTHB,
  formatThaiDate,
  formatThaiDateTime,
  getBranchName,
  maskIdNumber,
} from '../utils/format';

interface OperationsDrawerProps {
  bookings: BookingRecord[];
  branches: BranchOption[];
  addons: AddonOption[];
  onClose: () => void;
  onStatusUpdated: () => void;
}

export function OperationsDrawer({
  bookings,
  branches,
  addons,
  onClose,
  onStatusUpdated,
}: OperationsDrawerProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [revealIds, setRevealIds] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.booking_code.toLowerCase().includes(q) ||
        b.customer_name.toLowerCase().includes(q) ||
        b.customer_phone.toLowerCase().includes(q) ||
        b.customer_email.toLowerCase().includes(q) ||
        (b.vehicle_name ?? '').toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter]);

  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.status === 'confirmed' || b.status === 'picked_up');
    const revenue = bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.total_amount, 0);
    return {
      total: bookings.length,
      active: active.length,
      revenue,
    };
  }, [bookings]);

  const handleStatusChange = async (id: number, nextStatus: BookingStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        onStatusUpdated();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-4xl flex-col bg-[#FAF9F6] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6E4DD] bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#A68B64] uppercase">
              Operations & Customer Records
            </p>
            <h3 className="mt-0.5 text-lg font-semibold text-[#141615]">
              ระบบจัดเก็บข้อมูลการจองและผู้เช่า ({bookings.length} รายการ)
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/api/bookings/export.csv"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDDD4] bg-white px-4 py-2 text-xs font-medium text-[#141615] transition hover:bg-[#F3F1EB]"
            >
              <Download className="h-3.5 w-3.5 text-[#163A32]" />
              <span>ส่งออก CSV</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-[#575651] transition hover:bg-[#F3F1EB]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Summary KPIs + Controls */}
        <div className="border-b border-[#E6E4DD] bg-white/70 px-6 py-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-3.5">
              <p className="text-xs text-[#7A7872]">การจองทั้งหมด</p>
              <p className="mt-1 text-xl font-semibold text-[#141615]">{stats.total} รายการ</p>
            </div>
            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-3.5">
              <p className="text-xs text-[#7A7872]">กำลังดำเนินการ / รอรับรถ</p>
              <p className="mt-1 text-xl font-semibold text-[#163A32]">{stats.active} คัน</p>
            </div>
            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-3.5">
              <p className="text-xs text-[#7A7872]">ยอดค่าเช่าสะสม (ไม่รวมยกเลิก)</p>
              <p className="mt-1 text-xl font-semibold text-[#141615]">
                {formatTHB(stats.revenue)}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A7872]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อผู้เช่า, รหัสจอง, เบอร์โทร, รุ่นรถ..."
                className="w-full rounded-xl border border-[#DFDDD4] bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-[#163A32]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
                className="rounded-xl border border-[#DFDDD4] bg-white px-3 py-2 text-xs font-medium text-[#141615] outline-none"
              >
                <option value="all">ทุกสถานะ</option>
                <option value="confirmed">ยืนยันการจอง</option>
                <option value="picked_up">กำลังใช้งาน</option>
                <option value="completed">คืนรถสำเร็จ</option>
                <option value="cancelled">ยกเลิกแล้ว</option>
              </select>

              <button
                type="button"
                onClick={() => setRevealIds((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFDDD4] bg-white px-3 py-2 text-xs font-medium text-[#575651] transition hover:text-[#141615]"
              >
                {revealIds ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{revealIds ? 'ซ่อนเลขบัตร' : 'แสดงเลขบัตรเต็ม'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-6">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-10 text-center text-sm text-[#7A7872]">
              ไม่พบรายการจองที่ตรงกับเงื่อนไข
            </div>
          ) : (
            filtered.map((b) => {
              const meta = STATUS_META[b.status];
              const addonNames = b.addons
                .map((id) => addons.find((a) => a.id === id)?.name_th ?? id)
                .join(', ');

              return (
                <div
                  key={b.id}
                  className="rounded-2xl border border-[#E5E2DA] bg-white p-5 transition hover:border-[#C9C6BC]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFECE5] pb-3.5">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-sm font-semibold text-[#163A32]">
                          {b.booking_code}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <h4 className="mt-1 text-base font-semibold text-[#141615]">
                        {b.customer_name}{' '}
                        <span className="text-sm font-normal text-[#575651]">
                          · {b.vehicle_name}
                        </span>
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        disabled={updatingId === b.id}
                        value={b.status}
                        onChange={(e) =>
                          handleStatusChange(b.id, e.target.value as BookingStatus)
                        }
                        className="rounded-xl border border-[#DFDDD4] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#141615] outline-none focus:border-[#163A32]"
                      >
                        <option value="confirmed">ยืนยันการจอง</option>
                        <option value="picked_up">กำลังใช้งาน</option>
                        <option value="completed">คืนรถสำเร็จ</option>
                        <option value="cancelled">ยกเลิกแล้ว</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-3.5 grid gap-3 text-xs text-[#575651] sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] text-[#7A7872]">ข้อมูลติดต่อ</p>
                      <p className="mt-0.5 font-medium text-[#141615]">{b.customer_phone}</p>
                      <p>{b.customer_email}</p>
                      {b.emergency_contact_name && (
                        <p className="mt-1 text-[11px] text-[#7A7872]">
                          ฉุกเฉิน: {b.emergency_contact_name} ({b.emergency_contact_phone})
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-[11px] text-[#7A7872]">เอกสารยืนยันตัวตน & ใบขับขี่</p>
                      <p className="mt-0.5 font-medium text-[#141615]">
                        {b.id_type === 'national_id' ? 'บัตร ปชช.' : 'Passport'}:{' '}
                        {maskIdNumber(b.id_number, revealIds)}
                      </p>
                      <p>
                        ใบขับขี่: {b.driver_license_no} (หมดอายุ{' '}
                        {formatThaiDate(b.driver_license_expiry)})
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-[#7A7872]">กำหนดการ & ยอดเงิน</p>
                      <p className="mt-0.5 font-medium text-[#141615]">
                        {getBranchName(branches, b.pickup_branch)} →{' '}
                        {getBranchName(branches, b.return_branch)}
                      </p>
                      <p>
                        {formatThaiDateTime(b.pickup_at)} – {formatThaiDateTime(b.return_at)} (
                        {b.rental_days} วัน)
                      </p>
                      <p className="mt-0.5 font-semibold text-[#163A32]">
                        ค่าเช่า {formatTHB(b.total_amount)} · มัดจำ {formatTHB(b.deposit_amount)}
                      </p>
                    </div>
                  </div>

                  {(addonNames || b.notes) && (
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-[#EFECE5] pt-2.5 text-[11px] text-[#575651]">
                      {addonNames && (
                        <span>
                          <strong className="text-[#141615]">บริการเสริม:</strong> {addonNames}
                        </span>
                      )}
                      {b.notes && (
                        <span>
                          <strong className="text-[#141615]">หมายเหตุ:</strong> {b.notes}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
