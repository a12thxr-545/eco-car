import { BatteryCharging, FileCheck2, KeyRound, ShieldCheck } from 'lucide-react';

export function HowItWorksSection() {
  const pillars = [
    {
      icon: ShieldCheck,
      title: 'ประกันชั้น 1 และความคุ้มครองแบตเตอรี่',
      desc: 'เดินทางอุ่นใจด้วยประกันภัยรถยนต์ไฟฟ้าโดยเฉพาะ พร้อมทีมช่วยเหลือฉุกเฉิน 24 ชั่วโมงทั่วประเทศ',
    },
    {
      icon: BatteryCharging,
      title: 'ส่งมอบพร้อมแบตเตอรี่ 90%+',
      desc: 'รถทุกคันผ่านการตรวจเช็กสุขภาพแบตเตอรี่ ลมยาง และฆ่าเชื้อห้องโดยสารก่อนส่งมอบถึงมือคุณ',
    },
    {
      icon: FileCheck2,
      title: 'เก็บข้อมูลที่จำเป็นครบถ้วนและปลอดภัย',
      desc: 'ยืนยันตัวตนด้วยบัตรประชาชนหรือพาสปอร์ตและใบขับขี่ล่วงหน้า ลดเวลารอที่เคาน์เตอร์เหลือไม่ถึง 3 นาที',
    },
  ];

  const steps = [
    {
      no: '01',
      icon: KeyRound,
      title: 'เลือกรถและวัน–เวลาเดินทาง',
      desc: 'เลือกสาขารับรถที่สะดวก พร้อมดูความพร้อมใช้งานและยอดค่าเช่าสุทธิแบบเรียลไทม์',
    },
    {
      no: '02',
      icon: FileCheck2,
      title: 'กรอกข้อมูลผู้เช่าที่จำเป็น',
      desc: 'กรอกชื่อ เบอร์โทร อีเมล เลขบัตรประชาชน/พาสปอร์ต และข้อมูลใบขับขี่เพื่อออกสัญญาเช่าอัตโนมัติ',
    },
    {
      no: '03',
      icon: BatteryCharging,
      title: 'รับรหัสการจองและรับรถทันที',
      desc: 'รับ Booking Code ทันทีหลังยืนยัน แสดงตัวพร้อมใบขับขี่ตัวจริง ณ จุดรับรถแล้วออกเดินทางได้เลย',
    },
  ];

  return (
    <>
      <section id="experience" className="border-y border-[#E6E4DD] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#A68B64] uppercase">
              The Atelier Standard
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#141615]">
              มาตรฐานการดูแลที่เรียบง่ายและใส่ใจทุกรายละเอียด
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {pillars.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#ECEAE3] bg-[#FAF9F6] p-7"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#163A32]/10 text-[#163A32]">
                  <item.icon className="h-5 w-5 stroke-[1.7]" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#141615]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#575651]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="steps" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-[#A68B64] uppercase">
              Seamless Process
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#141615]">
              เช่ารถไฟฟ้าใน 3 ขั้นตอน
            </h2>
          </div>
          <p className="text-sm text-[#575651]">
            เอกสารที่ต้องใช้: บัตรประชาชนหรือหนังสือเดินทาง และใบอนุญาตขับขี่ที่ยังไม่หมดอายุ
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div
              key={s.no}
              className="relative rounded-2xl border border-[#E6E4DD] bg-white p-7"
            >
              <span className="font-serif text-4xl font-medium text-[#C5BFB2]">{s.no}</span>
              <h3 className="mt-4 text-lg font-semibold text-[#141615]">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#575651]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
