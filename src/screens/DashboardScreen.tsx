import { useMemo, useState } from "react";
import { AppScreen, ScopeFilter } from "../types";
import { useMeeTung } from "../context/MeeTungContext";
import { formatMoney, formatThb } from "../utils/format";

interface DashboardScreenProps {
  onNavigate: (screen: AppScreen) => void;
  onOpenRecordMode: (mode: "voice" | "scan") => void;
  onOpenTransaction: (txId: string) => void;
}

export function DashboardScreen({
  onNavigate,
  onOpenRecordMode,
  onOpenTransaction,
}: DashboardScreenProps) {
  const { state } = useMeeTung();
  const [scope, setScope] = useState<ScopeFilter>("all");

  const scopedTxs = useMemo(() => {
    if (scope === "all") return state.transactions;
    return state.transactions.filter((t) => t.scope === scope);
  }, [state.transactions, scope]);

  const { incomeTotal, expenseTotal, netTotal } = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of scopedTxs) {
      if (tx.type === "income") income += tx.amountThb;
      else expense += tx.amountThb;
    }
    return { incomeTotal: income, expenseTotal: expense, netTotal: income - expense };
  }, [scopedTxs]);

  const tipText = useMemo(() => {
    if (scope === "shop") {
      return "บัญชีร้านค้า: ต้นทุนสินค้าอยู่ที่ 48% ของรายรับ ถือว่าควบคุมต้นทุนได้ดีมากค่ะ!";
    }
    if (scope === "personal") {
      return "บัญชีส่วนตัว: เดือนนี้ใช้จ่ายไป 55% ของรายรับ เหลือเงินออมเพิ่มขึ้นจากเดือนก่อนค่ะ";
    }
    return "น้องมีตังค์แนะนำ: เดือนนี้มีกำไรดีเลยค่ะ อย่าลืมแบ่งเงิน ฿4,210 เก็บไว้สำรองภาษีสิ้นปีนะคะ";
  }, [scope]);

  const expenseBreakdown = useMemo(() => {
    const expenses = scopedTxs.filter((t) => t.type === "expense");
    const total = expenses.reduce((sum, t) => sum + t.amountThb, 0) || 1;
    const buckets = [
      {
        label: "ต้นทุนสินค้าและวัตถุดิบ",
        amount: expenses
          .filter((t) => t.category.includes("ต้นทุน") || t.category.includes("วัตถุดิบ"))
          .reduce((s, t) => s + t.amountThb, 0),
        barClass: "bg-light-primary",
      },
      {
        label: "ค่าโฆษณาและสาธารณูปโภค",
        amount: expenses
          .filter((t) => t.category.includes("โฆษณา") || t.category.includes("สาธารณูปโภค"))
          .reduce((s, t) => s + t.amountThb, 0),
        barClass: "bg-accent",
      },
      {
        label: "ค่าอาหารและใช้จ่ายส่วนตัว",
        amount: expenses
          .filter(
            (t) =>
              !t.category.includes("ต้นทุน") &&
              !t.category.includes("วัตถุดิบ") &&
              !t.category.includes("โฆษณา") &&
              !t.category.includes("สาธารณูปโภค")
          )
          .reduce((s, t) => s + t.amountThb, 0),
        barClass: "bg-light-secondary",
      },
    ];

    return buckets.map((b) => ({
      ...b,
      pct: Math.round((b.amount / total) * 100),
    }));
  }, [scopedTxs]);

  const recentTxs = useMemo(() => {
    return scopedTxs.slice(0, 3);
  }, [scopedTxs]);

  const toneStyle = (tone: string) => {
    switch (tone) {
      case "tertiary":
        return "bg-light-tertiary-container/20 text-light-tertiary";
      case "primary":
        return "bg-light-primary-container/20 text-light-primary";
      case "accent":
        return "bg-accent/20 text-light-on-surface";
      default:
        return "bg-light-surface-container text-light-secondary";
    }
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Scope Switcher Tabs */}
      <div className="w-full lg:max-w-md">
        <div
          role="tablist"
          aria-label="เลือกดูภาพรวมบัญชี"
          className="grid grid-cols-3 gap-gutter-xs bg-light-surface-container-high p-gutter-xs rounded-full"
        >
          {(
            [
              { id: "all", label: "ทั้งหมด" },
              { id: "shop", label: "ร้านค้า" },
              { id: "personal", label: "ส่วนตัว" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={scope === tab.id}
              onClick={() => setScope(tab.id)}
              className={`py-gutter-xs px-gutter-sm rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                scope === tab.id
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
        {/* Left Column on Desktop */}
        <div className="w-full lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Monthly Profit / Cashflow Hero Card */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  กำไรสุทธิเดือน ธ.ค. 2569
                </span>
                <h1 className="font-display text-display-lg-mobile text-light-tertiary tabular-nums">
                  {netTotal >= 0 ? "+" : "-"}
                  {formatThb(netTotal)}
                </h1>
              </div>
              <span className="inline-flex items-center gap-gutter-xs bg-light-tertiary-container/20 text-light-tertiary px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  trending_up
                </span>
                <span className="font-label text-label-md">+12.4%</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md text-light-tertiary"
                    aria-hidden="true"
                  >
                    arrow_downward
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    รายรับรวม
                  </span>
                </div>
                <span className="font-title text-title-md text-light-tertiary tabular-nums">
                  +{formatThb(incomeTotal)}
                </span>
              </div>

              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md text-light-error"
                    aria-hidden="true"
                  >
                    arrow_upward
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    รายจ่ายรวม
                  </span>
                </div>
                <span className="font-title text-title-md text-light-error tabular-nums">
                  -{formatThb(expenseTotal)}
                </span>
              </div>
            </div>

            {/* Beginner Accountant Tip */}
            <div className="bg-accent/15 border border-accent/40 rounded-lg p-gutter-sm flex items-start gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface shrink-0"
                aria-hidden="true"
              >
                lightbulb
              </span>
              <p className="font-body text-body-sm text-light-on-surface text-pretty">{tipText}</p>
            </div>
          </section>

          {/* Quick Record Actions */}
          <section className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => onOpenRecordMode("voice")}
              className="bg-light-primary text-light-on-primary rounded-xl p-gutter-md shadow-sm flex items-center gap-gutter-sm hover:bg-light-on-primary-container transition-colors duration-state-change ease-state-change text-left min-h-[68px]"
            >
              <span className="w-10 h-10 rounded-full bg-light-on-primary/20 flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-title-lg"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  mic
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-label text-label-lg whitespace-nowrap">พูดบันทึก AI</span>
                <span className="font-body text-body-sm text-light-on-primary/90 truncate">
                  แยกหมวดให้อัตโนมัติ
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenRecordMode("scan")}
              className="bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 rounded-xl p-gutter-md shadow-sm flex items-center gap-gutter-sm hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change text-left min-h-[68px]"
            >
              <span className="w-10 h-10 rounded-full bg-light-primary-container/20 text-light-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  document_scanner
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-label text-label-lg whitespace-nowrap">สแกนบิล</span>
                <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                  อ่านยอด + VAT ทันที
                </span>
              </div>
            </button>
          </section>

          {/* Top Expense Categories */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                สัดส่วนรายจ่ายเดือนนี้
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("financial-planner")}
                className="inline-flex items-center gap-gutter-xs text-light-primary hover:underline whitespace-nowrap shrink-0"
              >
                <span className="font-label text-label-md">วางแผน &amp; งบประมาณ</span>
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {expenseBreakdown.map((item) => (
                <div key={item.label} className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-body text-body-sm text-light-on-surface truncate">
                      {item.label}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                      ฿{formatMoney(item.amount, 0)} ({item.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                      style={{ width: `${Math.min(100, Math.max(item.pct, 4))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column on Desktop: Recent Transactions */}
        <section className="w-full lg:col-span-5 flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">รายการบันทึกล่าสุด</h2>
            <button
              type="button"
              onClick={() => onNavigate("ledger")}
              className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
            >
              ดูทั้งหมด
            </button>
          </div>

          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/50 shadow-sm divide-y divide-light-outline-variant/40">
            {recentTxs.length === 0 ? (
              <div className="p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
                ยังไม่มีรายการในหมวดนี้ค่ะ
              </div>
            ) : (
              recentTxs.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onOpenTransaction(tx.id)}
                  className="w-full p-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container-low/60 transition-colors text-left"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${toneStyle(
                        tx.iconTone
                      )}`}
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {tx.icon}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {tx.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {tx.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-mono-md tabular-nums whitespace-nowrap shrink-0 ${
                      tx.type === "income" ? "text-light-tertiary" : "text-light-error"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatThb(tx.amountThb)}
                  </span>
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
