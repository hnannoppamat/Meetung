import { useMemo, useState } from "react";
import { useMeeTung } from "../context/MeeTungContext";
import { formatThb } from "../utils/format";

export function ExportReportScreen() {
  const { state, showToast } = useMeeTung();
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("month");
  const [docs, setDocs] = useState({
    pnl: true,
    vat30: true,
    journal: true,
  });
  const [exportReady, setExportReady] = useState(false);

  const monthStats = useMemo(() => {
    const income = state.transactions
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amountThb, 0);
    const expense = state.transactions
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amountThb, 0);
    return {
      income,
      expense,
      net: income - expense,
    };
  }, [state.transactions]);

  const summary = useMemo(() => {
    if (period === "quarter") {
      return {
        title: "กำไรสุทธิไตรมาส 4/2569 (ต.ค.-ธ.ค.)",
        net: monthStats.net + 74390,
        income: monthStats.income + 164400,
        expense: monthStats.expense + 90010,
        vat: 7890,
        count: `${state.transactions.length + 374} รายการ`,
      };
    }
    if (period === "year") {
      return {
        title: "กำไรสุทธิสะสมทั้งปี 2569",
        net: monthStats.net + 388050,
        income: monthStats.income + 880000,
        expense: monthStats.expense + 491950,
        vat: 29850,
        count: `${state.transactions.length + 1410} รายการ`,
      };
    }
    return {
      title: "กำไรสุทธิประจำเดือน ธ.ค. 2569",
      net: monthStats.net,
      income: monthStats.income,
      expense: monthStats.expense,
      vat: 2688,
      count: `${state.transactions.length + 118} รายการ`,
    };
  }, [period, monthStats, state.transactions.length]);

  const handlePrepare = () => {
    setExportReady(true);
    showToast("จัดเตรียมชุดรายงานส่งนักบัญชีเรียบร้อยค่ะ!");
  };

  const handleDownloadCsv = () => {
    const header = ["วันที่", "รายการ", "ประเภท", "สมุดบัญชี", "หมวดหมู่", "บัญชี", "ยอดเงิน (THB)"];
    const rows = state.transactions.map((tx) => [
      tx.dateLabel,
      `"${tx.title.replace(/"/g, '""')}"`,
      tx.type === "income" ? "รายรับ" : "รายจ่าย",
      tx.scope === "shop" ? "ร้านค้า" : "ส่วนตัว",
      `"${tx.category.replace(/"/g, '""')}"`,
      `"${tx.accountLabel.replace(/"/g, '""')}"`,
      (tx.type === "income" ? tx.amountThb : -tx.amountThb).toFixed(2),
    ]);
    const csv = "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `meetung-report-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("ดาวน์โหลดไฟล์ตารางบัญชี CSV เรียบร้อยค่ะ!");
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Period Selector Tabs */}
      <div className="w-full lg:max-w-md">
        <div
          role="tablist"
          aria-label="เลือกช่วงเวลารายงาน"
          className="grid grid-cols-3 gap-gutter-xs bg-light-surface-container-high p-gutter-xs rounded-full"
        >
          {(
            [
              { id: "month", label: "ธ.ค. 2569" },
              { id: "quarter", label: "ไตรมาส 4" },
              { id: "year", label: "ทั้งปี 2569" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={period === tab.id}
              onClick={() => setPeriod(tab.id)}
              className={`py-gutter-xs px-gutter-sm rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                period === tab.id
                  ? "bg-light-surface-container-lowest text-light-primary shadow-sm"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              <span className="font-label text-label-md">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter-md items-start">
        {/* Financial Statement Summary Card */}
        <section className="w-full lg:col-span-6 bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant">
                {summary.title}
              </span>
              <p className="font-display text-display-lg-mobile text-light-primary tabular-nums">
                {summary.net >= 0 ? "+" : "-"}
                {formatThb(summary.net)}
              </p>
            </div>
            <span className="w-10 h-10 rounded-full bg-light-primary-container/25 text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                analytics
              </span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                รายรับรวม
              </span>
              <span className="font-mono text-title-md text-light-primary tabular-nums">
                +{formatThb(summary.income)}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                รายจ่ายรวม
              </span>
              <span className="font-mono text-title-md text-light-error tabular-nums">
                -{formatThb(summary.expense)}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                ภาษีขาย - ภาษีซื้อ
              </span>
              <span className="font-mono text-mono-md text-light-tertiary tabular-nums">
                {formatThb(summary.vat)}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                จำนวนบิลทั้งหมด
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {summary.count}
              </span>
            </div>
          </div>
        </section>

        {/* Document Package Selection */}
        <section className="w-full lg:col-span-6 bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">
            เลือกชุดเอกสารสำหรับนักบัญชี
          </h2>

          <label className="bg-light-surface-container-low rounded-lg p-gutter-sm flex items-center justify-between gap-gutter-sm cursor-pointer">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                description
              </span>
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  งบกำไรขาดทุนเบื้องต้น
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  แยกบัญชีร้านค้าและส่วนตัวชัดเจน
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={docs.pnl}
              onChange={(e) => setDocs((d) => ({ ...d, pnl: e.target.checked }))}
              className="w-5 h-5 rounded text-light-primary focus:ring-light-primary border-light-outline-variant accent-light-primary"
            />
          </label>

          <label className="bg-light-surface-container-low rounded-lg p-gutter-sm flex items-center justify-between gap-gutter-sm cursor-pointer">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-md text-light-tertiary"
                aria-hidden="true"
              >
                receipt_long
              </span>
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  รายงานภาษีซื้อ-ขาย (ภ.พ.30)
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  รวมใบกำกับภาษีที่สแกนแล้วทั้งหมด
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={docs.vat30}
              onChange={(e) => setDocs((d) => ({ ...d, vat30: e.target.checked }))}
              className="w-5 h-5 rounded text-light-primary focus:ring-light-primary border-light-outline-variant accent-light-primary"
            />
          </label>

          <label className="bg-light-surface-container-low rounded-lg p-gutter-sm flex items-center justify-between gap-gutter-sm cursor-pointer">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-md text-light-secondary"
                aria-hidden="true"
              >
                table_view
              </span>
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  สมุดรายวันรับ-จ่าย (ตารางบัญชี)
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  เรียงตามวันที่พร้อมหมายเหตุ AI
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={docs.journal}
              onChange={(e) => setDocs((d) => ({ ...d, journal: e.target.checked }))}
              className="w-5 h-5 rounded text-light-primary focus:ring-light-primary border-light-outline-variant accent-light-primary"
            />
          </label>

          {exportReady ? (
            <div className="bg-light-primary-container/25 text-light-on-primary-container rounded-lg p-gutter-sm flex items-start gap-gutter-xs">
              <span
                className="material-symbols-outlined text-title-md shrink-0"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span className="font-body text-body-sm">
                จัดเตรียมชุดรายงานประจำงวดเรียบร้อยแล้วค่ะ สามารถส่งต่อให้สำนักงานบัญชีได้ทันที
              </span>
            </div>
          ) : null}

          <div className="flex flex-col gap-gutter-xs">
            <button
              type="button"
              onClick={handlePrepare}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm rounded-full shadow-sm hover:bg-light-on-primary-container transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                send
              </span>
              <span className="font-label text-label-lg">สร้างชุดรายงานส่งนักบัญชี</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm bg-light-surface-container-low text-light-primary border border-light-outline-variant px-gutter-lg py-gutter-sm rounded-full hover:bg-light-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span className="font-label text-label-lg">ดาวน์โหลดไฟล์ CSV สมุดบัญชี</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
