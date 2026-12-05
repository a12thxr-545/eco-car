import { useState } from 'react';
import { Calendar, MapPin, Search, X } from 'lucide-react';
import type { BookingRecord, BranchOption } from '../types';
import {
  STATUS_META,
  formatTHB,
  formatThaiDateTime,
  getBranchName,
} from '../utils/format';

interface LookupModalProps {
  branches: BranchOption[];
  onClose: () => void;
  onStatusChanged: () => void;
}

export function LookupModal({ branches, onClose, onStatusChanged }: LookupModalProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BookingRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setError('กรุณากรอกรหัสการจอง (เช่น ECO-2612-A84K) หรือเบอร์โทร/อีเมล');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const isCode = trimmed.toUpperCase().startsWith('ECO-');
      const param = isCode
        ? `code=${encodeURIComponent(trimmed)}`
        : `contact=${encodeURIComponent(trimmed)}`;
      const res = await fetch(`/api/bookings/lookup?${param}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'ค้นหาไม่สำเร็จ');
        return;
      }
      setResults(data.bookings);
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId: number) => {
    const res = await fetch(`/api/bookings/${bookingId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    if (res.ok) {
      const data = await res.json();
      setResults((prev) =>
        prev ? prev.map((b) => (b.id === bookingId ? data.booking : b)) : prev,
      );
      onStatusChanged();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#DFDDD4] bg-[#FAF9F6] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E6E4DD] bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#A68B64] uppercase">
              Reservation Lookup
            </p>
            <h3 className="mt-0.5 text-lg font-semibold text-[#141615]">
              ตรวจสอบหรือจัดการการจองของคุณ
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#575651] transition hover:bg-[#F3F1EB]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A7872]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="รหัสการจอง (ECO-2612-A84K) หรือ เบอร์โทร / อีเมล"
                className="w-full rounded-xl border border-[#DFDDD4] bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#163A32]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#163A32] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0F2A24] disabled:opacity-60"
            >
              {loading ? 'กำลังค้นหา...' : 'ค้นหา'}
            </button>
          </form>

          <p className="mt-2 text-xs text-[#7A7872]">
            ตัวอย่างรหัสทดสอบ: <button type="button" onClick={() => setQuery('ECO-2612-A84K')} className="font-mono underline hover:text-[#163A32]">ECO-2612-A84K</button>
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {results && results.length === 0 && (
            <div className="mt-8 rounded-2xl border border-[#E5E2DA] bg-white p-8 text-center text-sm text-[#575651]">
              ไม่พบรายการจองที่ตรงกับข้อมูลที่ระบุ
            </div>
          )}

          {results && results.length > 0 && (
            <div className="mt-5 space-y-4">
              {results.map((b) => {
                const statusMeta = STATUS_META[b.status];
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-[#E5E2DA] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE5] pb-3">
                      <div>
                        <span className="font-mono text-sm font-semibold text-[#163A32]">
                          {b.booking_code}
                        </span>
                        <p className="mt-0.5 text-base font-semibold text-[#141615]">
                          {b.vehicle_name}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-xs text-[#575651]">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-[#163A32]" />
                        <span>
                          รับ: {getBranchName(branches, b.pickup_branch)} → คืน:{' '}
                          {getBranchName(branches, b.return_branch)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#163A32]" />
                        <span>
                          {formatThaiDateTime(b.pickup_at)} – {formatThaiDateTime(b.return_at)} ({b.rental_days} วัน)
                        </span>
                      </div>
                      <div className="pt-1 text-sm font-semibold text-[#141615]">
                        ผู้เช่า: {b.customer_name} · ยอดสุทธิ {formatTHB(b.total_amount)}
                      </div>
                    </div>

                    {b.status === 'confirmed' && (
                      <div className="mt-4 flex justify-end border-t border-[#EFECE5] pt-3">
                        <button
                          type="button"
                          onClick={() => handleCancel(b.id)}
                          className="rounded-xl border border-rose-200 px-3.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                        >
                          ยกเลิกการจองนี้
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
