import { useState } from 'react';
import { BatteryCharging, Check, Gauge, Users, Zap } from 'lucide-react';
import type { Vehicle, VehicleCategory } from '../types';
import { calculateRentalDays, formatTHB } from '../utils/format';

interface FleetSectionProps {
  vehicles: Vehicle[];
  loading: boolean;
  pickupAt: string;
  returnAt: string;
  onSelectVehicle: (vehicle: Vehicle) => void;
}

const CATEGORIES: { id: 'All' | VehicleCategory; label: string }[] = [
  { id: 'All', label: 'ทั้งหมด' },
  { id: 'City', label: 'City EV' },
  { id: 'Sedan', label: 'Executive Sedan' },
  { id: 'SUV', label: 'Family SUV' },
  { id: 'Luxury', label: 'Flagship Luxury' },
];

export function FleetSection({
  vehicles,
  loading,
  pickupAt,
  returnAt,
  onSelectVehicle,
}: FleetSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | VehicleCategory>('All');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const rentalDays = calculateRentalDays(pickupAt, returnAt);

  const filtered =
    selectedCategory === 'All'
      ? vehicles
      : vehicles.filter((v) => v.category === selectedCategory);

  return (
    <section id="fleet" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
      <div className="flex flex-col justify-between gap-6 border-b border-[#E6E4DD] pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-[#A68B64] uppercase">
            Electric Fleet
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#141615] sm:text-4xl">
            เลือกรุ่นรถยนต์ไฟฟ้าที่เหมาะกับคุณ
          </h2>
          <p className="mt-2 text-sm text-[#575651]">
            ราคาแสดงต่อวันและยอดรวมสำหรับ {rentalDays} วัน (ยังไม่รวมเงินมัดจำประกันคืนเต็มจำนวนเมื่อคืนรถ)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${
                  active
                    ? 'bg-[#141615] text-white'
                    : 'border border-[#E2DFD6] bg-white text-[#575651] hover:border-[#141615]/30 hover:text-[#141615]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-[460px] animate-pulse rounded-3xl border border-[#E6E4DD] bg-white"
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle) => {
            const available = vehicle.available_units > 0;
            const estimatedTotal = vehicle.daily_rate * rentalDays;
            const isExpanded = expandedId === vehicle.id;

            return (
              <article
                key={vehicle.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#E5E2DA] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#163A32]/30 hover:shadow-[0_24px_50px_-28px_rgba(20,22,21,0.16)]"
              >
                <div className="studio-surface relative aspect-[16/10] overflow-hidden">
                  <img
                    src={vehicle.image_url}
                    alt={`${vehicle.brand} ${vehicle.model}`}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium tracking-wide text-[#141615] backdrop-blur">
                      {vehicle.category} · {vehicle.year}
                    </span>
                  </div>
                  <div className="absolute right-4 top-4">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-medium backdrop-blur ${
                        available
                          ? 'bg-[#163A32]/90 text-white'
                          : 'bg-rose-900/85 text-white'
                      }`}
                    >
                      {available ? `ว่าง ${vehicle.available_units} คัน` : 'เต็มในช่วงเวลานี้'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium tracking-[0.14em] text-[#7A7872] uppercase">
                        {vehicle.brand}
                      </p>
                      <h3 className="mt-0.5 text-xl font-semibold text-[#141615]">
                        {vehicle.model}
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-semibold text-[#163A32]">
                        {formatTHB(vehicle.daily_rate)}
                      </p>
                      <p className="text-[11px] text-[#7A7872]">ต่อวัน</p>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#575651]">
                    {vehicle.tagline_th}
                  </p>

                  {/* Essential EV Specs */}
                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-[#EFECE5] bg-[#FAF9F6] p-3 text-center">
                    <div>
                      <div className="flex items-center justify-center gap-1 text-[11px] text-[#7A7872]">
                        <BatteryCharging className="h-3.5 w-3.5 text-[#163A32]" />
                        <span>ระยะวิ่ง</span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-[#141615]">
                        {vehicle.range_km} กม.
                      </p>
                    </div>
                    <div className="border-x border-[#E8E5DC]">
                      <div className="flex items-center justify-center gap-1 text-[11px] text-[#7A7872]">
                        <Zap className="h-3.5 w-3.5 text-[#A68B64]" />
                        <span>ชาร์จ DC</span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-[#141615]">
                        {vehicle.charging_kw} kW
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center justify-center gap-1 text-[11px] text-[#7A7872]">
                        <Users className="h-3.5 w-3.5 text-[#575651]" />
                        <span>ที่นั่ง</span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-[#141615]">
                        {vehicle.seats} ที่นั่ง
                      </p>
                    </div>
                  </div>

                  {/* Expandable extra specs */}
                  {isExpanded && (
                    <div className="mt-4 space-y-2 rounded-2xl border border-[#EFECE5] bg-[#FCFBF9] p-3.5 text-xs text-[#575651]">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Gauge className="h-3.5 w-3.5 text-[#163A32]" />
                          อัตราเร่ง 0–100 กม./ชม.
                        </span>
                        <span className="font-medium text-[#141615]">{vehicle.zero_to_hundred}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>ขนาดแบตเตอรี่ / พละกำลัง</span>
                        <span className="font-medium text-[#141615]">
                          {vehicle.battery_kwh} kWh · {vehicle.power_hp} แรงม้า
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>เงินมัดจำประกันรถ (ได้คืน)</span>
                        <span className="font-medium text-[#141615]">
                          {formatTHB(vehicle.deposit_amount)}
                        </span>
                      </div>
                      <div className="border-t border-[#EFECE5] pt-2">
                        <div className="flex flex-wrap gap-1.5">
                          {vehicle.highlights.map((item) => (
                            <span
                              key={item}
                              className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] text-[#575651] ring-1 ring-[#E6E4DD]"
                            >
                              <Check className="h-3 w-3 text-[#163A32]" />
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-auto pt-5">
                    <div className="mb-3 flex items-center justify-between text-xs text-[#7A7872]">
                      <span>ประมาณการ {rentalDays} วัน</span>
                      <span className="font-semibold text-[#141615]">
                        รวม {formatTHB(estimatedTotal)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : vehicle.id)}
                        className="rounded-xl border border-[#DFDDD4] px-3.5 py-2.5 text-xs font-medium text-[#575651] transition hover:border-[#141615]/40 hover:text-[#141615]"
                      >
                        {isExpanded ? 'ซ่อนสเปค' : 'สเปคเพิ่มเติม'}
                      </button>
                      <button
                        type="button"
                        disabled={!available}
                        onClick={() => onSelectVehicle(vehicle)}
                        className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                          available
                            ? 'bg-[#163A32] text-white hover:bg-[#0F2A24]'
                            : 'cursor-not-allowed bg-stone-200 text-stone-500'
                        }`}
                      >
                        {available ? 'จองรุ่นนี้' : 'ไม่ว่างในช่วงนี้'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
