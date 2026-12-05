import { ClipboardList, Search, Zap } from 'lucide-react';

interface NavbarProps {
  onOpenLookup: () => void;
  onOpenOperations: () => void;
  bookingsCount: number;
}

export function Navbar({ onOpenLookup, onOpenOperations, bookingsCount }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E4DD]/90 bg-[#FAF9F6]/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#163A32] text-white transition-transform duration-300 group-hover:scale-105">
            <Zap className="h-4 w-4 stroke-[1.8]" />
          </div>
          <div className="leading-none">
            <span className="block text-[15px] font-semibold tracking-[0.22em] text-[#141615]">
              ECOCAR
            </span>
            <span className="mt-0.5 block text-[10px] tracking-[0.18em] text-[#7A7872] uppercase">
              Electric Atelier
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-8 text-sm text-[#575651] md:flex">
          <a href="#fleet" className="transition-colors hover:text-[#141615]">
            รุ่นรถยนต์ไฟฟ้า
          </a>
          <a href="#experience" className="transition-colors hover:text-[#141615]">
            มาตรฐานบริการ
          </a>
          <a href="#steps" className="transition-colors hover:text-[#141615]">
            ขั้นตอนการเช่า
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenLookup}
            className="inline-flex items-center gap-2 rounded-full border border-[#DDDAD0] bg-white px-4 py-2 text-xs font-medium text-[#141615] transition-all hover:border-[#163A32]/40 hover:bg-[#F4F2EC] sm:text-sm"
          >
            <Search className="h-3.5 w-3.5 text-[#163A32]" />
            <span>ตรวจสอบการจอง</span>
          </button>

          <button
            type="button"
            onClick={onOpenOperations}
            className="inline-flex items-center gap-2 rounded-full bg-[#141615] px-4 py-2 text-xs font-medium text-white transition-all hover:bg-[#163A32] sm:text-sm"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">ข้อมูลการจอง</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/15 px-1.5 text-[11px] font-semibold">
              {bookingsCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
