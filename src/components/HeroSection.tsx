import { ArrowRight, Calendar, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import type { BranchOption, TripSearchState } from '../types';
import { calculateRentalDays } from '../utils/format';

interface HeroSectionProps {
  branches: BranchOption[];
  trip: TripSearchState;
  onChangeTrip: (next: TripSearchState) => void;
  onExploreFleet: () => void;
}

export function HeroSection({
  branches,
  trip,
  onChangeTrip,
  onExploreFleet,
}: HeroSectionProps) {
  const rentalDays = calculateRentalDays(trip.pickupAt, trip.returnAt);
  const isInvalidRange =
    Boolean(trip.pickupAt && trip.returnAt) &&
    Date.parse(trip.returnAt) <= Date.parse(trip.pickupAt);

  return (
    <section id="top" className="relative overflow-hidden border-b border-[#E6E4DD]">
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 lg:pb-24 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E2DFD7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#575651]">
              <Sparkles className="h-3.5 w-3.5 text-[#A68B64]" />
              <span>100% Pure Electric Fleet · ประกันชั้น 1 ทุกคัน</span>
            </div>

            <h1 className="mt-6 text-4xl font-semibold leading-[1.18] tracking-tight text-[#141615] sm:text-5xl lg:text-[54px]">
              ขับเคลื่อนอย่างสง่างาม
              <span className="mt-1 block font-normal text-[#163A32]">
                เงียบสงบ ไร้กังวลทุกเส้นทาง
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#575651] sm:text-lg">
              บริการเช่ารถยนต์ไฟฟ้าคัดสรรพิเศษ ดูแลความสะอาดระดับโรงแรมห้าดาว
              จองออนไลน์ง่ายใน 3 ขั้นตอน เก็บข้อมูลครบถ้วนปลอดภัย พร้อมรับรถที่สาขาหรือสนามบินทันที
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-[#575651] sm:text-sm">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#163A32]" />
                <span>ฟรีประกันภัยชั้น 1</span>
              </div>
              <div className="h-3.5 w-px bg-[#DFDDD5]" />
              <div>ชาร์จแบต 90%+ ก่อนส่งมอบ</div>
              <div className="h-3.5 w-px bg-[#DFDDD5]" />
              <div>ดูแลฉุกเฉิน 24 ชั่วโมง</div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#E4E1D8] bg-[#ECEAE4] shadow-[0_24px_60px_-28px_rgba(20,22,21,0.18)]">
              <img
                src="/images/hero-ev.jpg"
                alt="ECOCAR Luxury Electric Vehicle Gallery"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent p-6 text-white">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] tracking-[0.2em] text-white/75 uppercase">
                      Curated 2026 Collection
                    </p>
                    <p className="mt-1 text-base font-medium sm:text-lg">
                      เริ่มต้นเพียง ฿1,490 / วัน
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onExploreFleet}
                    className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-medium text-[#141615] backdrop-blur transition hover:bg-white"
                  >
                    <span>ชมรถทั้งหมด</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Minimalist Trip Selector Card */}
        <div className="mt-10 rounded-2xl border border-[#DFDDD4] bg-white p-4 shadow-[0_18px_45px_-28px_rgba(20,22,21,0.12)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE5] pb-3.5">
            <div className="flex items-center gap-2 text-sm font-medium text-[#141615]">
              <Calendar className="h-4 w-4 text-[#163A32]" />
              <span>กำหนดวัน–เวลาและสถานที่รับรถ</span>
            </div>
            <div className="flex items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#575651]">
                <input
                  type="checkbox"
                  checked={!trip.sameReturnBranch}
                  onChange={(e) => {
                    const diff = e.target.checked;
                    onChangeTrip({
                      ...trip,
                      sameReturnBranch: !diff,
                      returnBranch: diff ? trip.returnBranch : trip.pickupBranch,
                    });
                  }}
                  className="h-3.5 w-3.5 rounded border-[#C9C6BC] accent-[#163A32]"
                />
                <span>คืนรถต่างสาขา</span>
              </label>
              <span className="rounded-full bg-[#163A32]/8 px-3 py-1 text-xs font-medium text-[#163A32]">
                ระยะเวลาเช่า {rentalDays} วัน
              </span>
            </div>
          </div>

          <div
            className={`grid gap-3.5 ${
              trip.sameReturnBranch ? 'md:grid-cols-4' : 'md:grid-cols-5'
            }`}
          >
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#6B6962]">
                <MapPin className="h-3.5 w-3.5 text-[#163A32]" />
                <span>สาขารับรถ</span>
              </label>
              <select
                value={trip.pickupBranch}
                onChange={(e) =>
                  onChangeTrip({
                    ...trip,
                    pickupBranch: e.target.value,
                    returnBranch: trip.sameReturnBranch ? e.target.value : trip.returnBranch,
                  })
                }
                className="w-full rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141615] outline-none transition focus:border-[#163A32] focus:bg-white"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name_th}
                  </option>
                ))}
              </select>
            </div>

            {!trip.sameReturnBranch && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#6B6962]">
                  <MapPin className="h-3.5 w-3.5 text-[#A68B64]" />
                  <span>สาขาคืนรถ</span>
                </label>
                <select
                  value={trip.returnBranch}
                  onChange={(e) =>
                    onChangeTrip({ ...trip, returnBranch: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141615] outline-none transition focus:border-[#163A32] focus:bg-white"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name_th}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#6B6962]">
                วัน–เวลารับรถ
              </label>
              <input
                type="datetime-local"
                value={trip.pickupAt}
                onChange={(e) => onChangeTrip({ ...trip, pickupAt: e.target.value })}
                className="w-full rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#141615] outline-none transition focus:border-[#163A32] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#6B6962]">
                วัน–เวลาคืนรถ
              </label>
              <input
                type="datetime-local"
                value={trip.returnAt}
                onChange={(e) => onChangeTrip({ ...trip, returnAt: e.target.value })}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:bg-white ${
                  isInvalidRange
                    ? 'border-rose-400 bg-rose-50/50 text-rose-900'
                    : 'border-[#E2DFD6] bg-[#FAF9F6] text-[#141615] focus:border-[#163A32]'
                }`}
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={onExploreFleet}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#163A32] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0F2A24]"
              >
                <span>เช็ครถว่าง</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {isInvalidRange && (
            <p className="mt-2.5 text-xs text-rose-600">
              กรุณาเลือกวันและเวลาคืนรถให้อยู่หลังเวลารับรถ
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
