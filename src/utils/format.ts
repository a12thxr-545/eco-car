import type { BookingStatus, BranchOption } from '../types';

export function formatTHB(amount: number): string {
  return `฿${amount.toLocaleString('th-TH')}`;
}

export function calculateRentalDays(pickupAt: string, returnAt: string): number {
  const start = Date.parse(pickupAt);
  const end = Date.parse(returnAt);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 1;
  return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
}

export function formatThaiDateTime(isoLocal: string): string {
  const dt = new Date(isoLocal);
  if (Number.isNaN(dt.getTime())) return isoLocal;
  return dt.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatThaiDate(dateStr: string): string {
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getBranchName(branches: BranchOption[], id: string): string {
  return branches.find((b) => b.id === id)?.name_th ?? id;
}

export function maskIdNumber(idNumber: string, revealed: boolean): string {
  if (revealed) return idNumber;
  if (idNumber.length <= 5) return '•••••';
  return `${idNumber.slice(0, 2)}•••••••${idNumber.slice(-3)}`;
}

export const STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  confirmed: {
    label: 'ยืนยันการจอง',
    badgeClass: 'bg-[#163A32]/10 text-[#163A32] border-[#163A32]/20',
  },
  picked_up: {
    label: 'กำลังใช้งาน',
    badgeClass: 'bg-amber-500/10 text-amber-800 border-amber-500/25',
  },
  completed: {
    label: 'คืนรถสำเร็จ',
    badgeClass: 'bg-stone-200/80 text-stone-700 border-stone-300',
  },
  cancelled: {
    label: 'ยกเลิกแล้ว',
    badgeClass: 'bg-rose-500/10 text-rose-700 border-rose-500/20',
  },
};

export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:00`;
}
