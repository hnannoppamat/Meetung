import { useState } from "react";
import { CurrencyCode, ExchangeRates } from "../types";
import { useMeeTung } from "../context/MeeTungContext";
import { formatThb } from "../utils/format";

export function CurrencySettingsScreen() {
  const { state, updateRatesSettings, showToast } = useMeeTung();
  const [baseCurrency, setBaseCurrency] = useState<"THB" | "USD" | "SGD">(state.baseCurrency);
  const [rateMode, setRateMode] = useState<"auto" | "custom">(state.rateMode);
  const [rates, setRates] = useState<ExchangeRates>(state.rates);
  const [calcAmount, setCalcAmount] = useState("100");
  const [calcCurrency, setCalcCurrency] = useState<Exclude<CurrencyCode, "THB">>("USD");

  const activeRate = rates[calcCurrency] || 1;
  const calcThb = (parseFloat(calcAmount) || 0) * activeRate;

  const handleSave = () => {
    updateRatesSettings({
      baseCurrency,
      rateMode,
      rates,
    });
    showToast("บันทึกการตั้งค่าสกุลเงินและเรทเงินเรียบร้อยค่ะ!");
  };

  const trackedRows: Array<{
    code: Exclude<CurrencyCode, "THB">;
    name: string;
    desc: string;
    step: string;
    highlight?: boolean;
  }> = [
    { code: "USD", name: "ดอลลาร์สหรัฐ", desc: "ใช้จ่ายโฆษณา / Wise", step: "0.01", highlight: true },
    { code: "JPY", name: "เยนญี่ปุ่น", desc: "สั่งซื้อสินค้า / ท่องเที่ยว", step: "0.001" },
    { code: "EUR", name: "ยูโร", desc: "ค่าซอฟต์แวร์ / บริการ", step: "0.01" },
    { code: "CNY", name: "หยวนจีน", desc: "นำเข้าวัตถุดิบ", step: "0.01" },
  ];

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter-md items-start">
        <div className="w-full lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Base Currency Card */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-title-md text-accent"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  stars
                </span>
                <h2 className="font-title text-title-md text-light-on-surface">
                  สกุลเงินหลักของสมุดบัญชี
                </h2>
              </div>
              <span className="inline-flex items-center bg-accent/20 text-light-on-surface px-gutter-sm py-gutter-xs rounded-full border border-accent/40 whitespace-nowrap">
                <span className="font-label text-label-md">ค่าเริ่มต้น</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm bg-light-surface-container-low rounded-lg p-gutter-sm border border-light-outline-variant/40">
              <div className="flex flex-col min-w-0">
                <span className="font-title text-title-md text-light-on-surface">
                  THB — บาทไทย (฿)
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  ใช้คำนวณยอดรวมและรายงานภาษี
                </span>
              </div>
              <select
                id="base-currency"
                aria-label="เลือกสกุลเงินหลัก"
                value={baseCurrency}
                onChange={(e) => setBaseCurrency(e.target.value as "THB" | "USD" | "SGD")}
                className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md px-gutter-md py-gutter-xs shrink-0"
              >
                <option value="THB">THB (฿)</option>
                <option value="USD">USD ($)</option>
                <option value="SGD">SGD (S$)</option>
              </select>
            </div>
          </section>

          {/* Quick FX Calculator Card */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                calculate
              </span>
              <h2 className="font-title text-title-md text-light-on-surface">
                ลองคำนวณแปลงเรทเงินด่วน
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm items-center">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="calc-amount"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  จำนวนเงินต่างประเทศ
                </label>
                <input
                  id="calc-amount"
                  type="number"
                  value={calcAmount}
                  onChange={(e) => setCalcAmount(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-light-on-surface font-mono text-mono-md tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="calc-currency"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  สกุลเงิน
                </label>
                <select
                  id="calc-currency"
                  value={calcCurrency}
                  onChange={(e) =>
                    setCalcCurrency(e.target.value as Exclude<CurrencyCode, "THB">)
                  }
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-light-on-surface font-label text-label-lg"
                >
                  <option value="USD">USD (ดอลลาร์)</option>
                  <option value="JPY">JPY (เยน)</option>
                  <option value="EUR">EUR (ยูโร)</option>
                  <option value="CNY">CNY (หยวน)</option>
                </select>
              </div>
            </div>

            <div className="bg-accent/15 border border-accent/40 rounded-lg p-gutter-sm flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-light-on-surface">
                คิดเป็นเงินบาทไทยประมาณ:
              </span>
              <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
                {formatThb(calcThb)}
              </span>
            </div>
          </section>

          {/* Exchange Rate Update Mode */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">
              วิธีอัปเดตอัตราแลกเปลี่ยน
            </h2>

            <div
              role="tablist"
              aria-label="โหมดอัปเดตเรทเงิน"
              className="grid grid-cols-2 gap-gutter-xs bg-light-surface-container-high p-gutter-xs rounded-full"
            >
              <button
                role="tab"
                type="button"
                aria-selected={rateMode === "auto"}
                onClick={() => setRateMode("auto")}
                className={`py-gutter-xs px-gutter-sm rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                  rateMode === "auto"
                    ? "bg-light-surface-container-lowest text-light-primary shadow-sm"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                <span className="font-label text-label-md">อัตโนมัติทุกวัน</span>
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={rateMode === "custom"}
                onClick={() => setRateMode("custom")}
                className={`py-gutter-xs px-gutter-sm rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                  rateMode === "custom"
                    ? "bg-light-surface-container-lowest text-light-primary shadow-sm"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                <span className="font-label text-label-md">กำหนดเรทเอง</span>
              </button>
            </div>

            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              {rateMode === "auto"
                ? "ระบบดึงอัตราแลกเปลี่ยนอ้างอิงอัตโนมัติทุกเช้าเวลา 09:00 น. เพื่อความแม่นยำในการลงบัญชี"
                : "โหมดกำหนดเอง: แตะที่ตัวเลขเรทเงินด้านล่างเพื่อแก้ไขตามเรทที่ใช้จริงได้เลยค่ะ"}
            </p>
          </section>
        </div>

        {/* Tracked Currencies List + Save CTA */}
        <div className="w-full lg:col-span-6 flex flex-col gap-gutter-md">
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                เรทเงินสกุลหลักที่ใช้บ่อย
              </h2>
              <span className="font-label text-label-md text-light-primary whitespace-nowrap">
                เทียบ 1 หน่วยต่อ THB
              </span>
            </div>

            <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/50 shadow-sm divide-y divide-light-outline-variant/40">
              {trackedRows.map((row) => (
                <div
                  key={row.code}
                  className="p-gutter-md flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`w-10 h-10 rounded-full font-mono text-mono-md flex items-center justify-center shrink-0 ${
                        row.highlight
                          ? "bg-accent/20 text-light-on-surface border border-accent/40"
                          : "bg-light-surface-container text-light-on-surface"
                      }`}
                    >
                      {row.code}
                    </span>
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {row.name}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {row.desc}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <input
                      type="number"
                      step={row.step}
                      value={rates[row.code]}
                      readOnly={rateMode === "auto"}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!Number.isNaN(val)) {
                          setRates((prev) => ({ ...prev, [row.code]: val }));
                        }
                      }}
                      aria-label={`เรทเงิน ${row.code}`}
                      className={`w-24 text-right rounded-lg border px-gutter-sm py-gutter-xs text-light-on-surface font-mono text-mono-md tabular-nums ${
                        rateMode === "auto"
                          ? "bg-light-surface-container-low border-light-outline-variant"
                          : "bg-light-surface-container-lowest border-light-primary"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <button
            type="button"
            onClick={handleSave}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm rounded-full shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-on-primary-container active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-lg">บันทึกการตั้งค่าเรทเงิน</span>
          </button>
        </div>
      </div>
    </div>
  );
}
