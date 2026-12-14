import React, { useMemo, useState } from "react";
import { ScopeFilter } from "../types";
import { useMeeTung } from "../context/MeeTungContext";
import { formatMoney } from "../utils/format";
import { generateFinancialAdviceLocally } from "../utils/localAnalyzer";

const SCOPE_PLANS: Record<
  ScopeFilter,
  {
    target: string;
    pct: number;
    badge: string;
    saved: string;
    remaining: string;
    incomeRef: string;
    incomeNum: number;
    tip: string;
  }
> = {
  all: {
    target: "฿15,000.00",
    pct: 74,
    badge: "ออมแล้ว 74%",
    saved: "ออมสะสมเดือนนี้ ฿11,100",
    remaining: "อีก ฿3,900 ครบเป้า",
    incomeRef: "ฐาน ฿84,200",
    incomeNum: 84200,
    tip: "น้องมีตังค์แนะนำ: ลองแบ่งกำไรร้าน 15% เข้ากองทุนสำรองหมุนเวียน และกัน ฿4,210 ไว้จ่ายภาษีสิ้นปีนะคะ",
  },
  shop: {
    target: "฿10,000.00",
    pct: 80,
    badge: "ออมแล้ว 80%",
    saved: "ออมสะสมเดือนนี้ ฿8,000",
    remaining: "อีก ฿2,000 ครบเป้า",
    incomeRef: "ฐาน ฿64,400",
    incomeNum: 64400,
    tip: "แผนร้านค้า: เดือนนี้กระแสเงินสดร้านแข็งแรงมาก สามารถกันงบซื้อเครื่องชงกาแฟเพิ่มได้ตามแผนค่ะ",
  },
  personal: {
    target: "฿5,000.00",
    pct: 62,
    badge: "ออมแล้ว 62%",
    saved: "ออมสะสมเดือนนี้ ฿3,100",
    remaining: "อีก ฿1,900 ครบเป้า",
    incomeRef: "ฐาน ฿19,800",
    incomeNum: 19800,
    tip: "แผนส่วนตัว: แนะนำตั้งโอนอัตโนมัติเข้าบัญชีออมทรัพย์ทุกวันที่ 1 ของเดือน จะช่วยให้ถึงเป้าเร็วขึ้นค่ะ",
  },
};

const BUDGET_PRESETS = {
  balanced: { label: "สมดุล 50/30/20", needs: 0.5, savings: 0.3, growth: 0.2 },
  saver: { label: "เน้นออม 40/40/20", needs: 0.4, savings: 0.4, growth: 0.2 },
  growth: { label: "ขยายร้าน 55/25/20", needs: 0.55, savings: 0.25, growth: 0.2 },
} as const;

export function FinancialPlannerScreen() {
  const { state, addGoal, contributeGoal, showToast } = useMeeTung();
  const [scope, setScope] = useState<ScopeFilter>("all");
  const [preset, setPreset] = useState<keyof typeof BUDGET_PRESETS>("balanced");
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalMonthly, setGoalMonthly] = useState("");

  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [tipIndex, setTipIndex] = useState(0);

  const plan = SCOPE_PLANS[scope];
  const alloc = BUDGET_PRESETS[preset];

  const categorySpend = useMemo(() => {
    const expenses = state.transactions.filter((t) => t.type === "expense");
    const cogs = expenses
      .filter((t) => t.category.includes("ต้นทุน") || t.category.includes("วัตถุดิบ"))
      .reduce((s, t) => s + t.amountThb, 0);
    const ads = expenses
      .filter((t) => t.category.includes("โฆษณา") || t.category.includes("สาธารณูปโภค"))
      .reduce((s, t) => s + t.amountThb, 0);
    const personal = expenses
      .filter(
        (t) =>
          !t.category.includes("ต้นทุน") &&
          !t.category.includes("วัตถุดิบ") &&
          !t.category.includes("โฆษณา") &&
          !t.category.includes("สาธารณูปโภค")
      )
      .reduce((s, t) => s + t.amountThb, 0);
    return { cogs, ads, personal, total: cogs + ads + personal };
  }, [state.transactions]);

  const handleAskAdvice = () => {
    const nextAdvice = generateFinancialAdviceLocally({
      scope,
      income: plan.incomeNum,
      expense: categorySpend.total,
      cogs: categorySpend.cogs,
      ads: categorySpend.ads,
      goals: state.goals,
      tipIndex,
    });
    setAiAdvice(nextAdvice);
    setTipIndex((i) => i + 1);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(goalTarget);
    const monthly = Number(goalMonthly);
    if (!goalName.trim() || !target || !monthly) return;
    addGoal({ name: goalName.trim(), target, monthly });
    setGoalName("");
    setGoalTarget("");
    setGoalMonthly("");
    setIsGoalModalOpen(false);
    showToast("เพิ่มเป้าหมายการเงินใหม่เรียบร้อยค่ะ!");
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Scope Switcher Tabs */}
      <div className="w-full lg:max-w-md">
        <div
          role="tablist"
          aria-label="เลือกแผนการเงิน"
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
              onClick={() => {
                setScope(tab.id);
                setAiAdvice(null);
              }}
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
        <div className="w-full lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Monthly Reserve & Savings Health Hero Card */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  เป้าหมายออม &amp; สำรองเดือนนี้
                </span>
                <p className="font-display text-display-lg-mobile text-light-primary tabular-nums">
                  {plan.target}
                </p>
              </div>
              <span className="inline-flex items-center gap-gutter-xs bg-light-primary-container/25 text-light-on-primary-container px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  savings
                </span>
                <span className="font-label text-label-md tabular-nums">{plan.badge}</span>
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary transition-all duration-300"
                  style={{ width: `${plan.pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {plan.saved}
                </span>
                <span className="font-body text-body-sm text-light-primary tabular-nums">
                  {plan.remaining}
                </span>
              </div>
            </div>

            {/* AI Accountant Advice Callout */}
            <div className="bg-accent/15 border border-accent/40 rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
              <div className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-title-md text-light-tertiary shrink-0"
                  aria-hidden="true"
                >
                  lightbulb
                </span>
                <p className="font-body text-body-sm text-light-on-surface text-pretty">
                  {aiAdvice || plan.tip}
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAskAdvice}
                  className="inline-flex items-center gap-1 font-label text-label-sm text-light-tertiary hover:underline"
                >
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span>ดูคำแนะนำเพิ่มเติม (ฟรี)</span>
                </button>
              </div>
            </div>
          </section>

          {/* Smart Budget Allocation Card */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                สูตรแบ่งเงินอัตโนมัติ
              </h2>
              <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                {plan.incomeRef}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="เลือกสูตรแบ่งเงิน">
              {(Object.keys(BUDGET_PRESETS) as Array<keyof typeof BUDGET_PRESETS>).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                    preset === key
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container"
                  }`}
                >
                  <span className="font-label text-label-md">{BUDGET_PRESETS[key].label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-body-sm text-light-on-surface">
                    ต้นทุนร้าน &amp; ค่าใช้จ่ายจำเป็น
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    ฿{formatMoney(plan.incomeNum * alloc.needs, 0)} (
                    {Math.round(alloc.needs * 100)}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-primary transition-all duration-300"
                    style={{ width: `${alloc.needs * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-body-sm text-light-on-surface">
                    เงินออม &amp; สำรองภาษี/ฉุกเฉิน
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    ฿{formatMoney(plan.incomeNum * alloc.savings, 0)} (
                    {Math.round(alloc.savings * 100)}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-300"
                    style={{ width: `${alloc.savings * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-body-sm text-light-on-surface">
                    ลงทุนต่อยอด &amp; ความสุขส่วนตัว
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    ฿{formatMoney(plan.incomeNum * alloc.growth, 0)} (
                    {Math.round(alloc.growth * 100)}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-secondary transition-all duration-300"
                    style={{ width: `${alloc.growth * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 3-Month Cashflow Forecast */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                คาดการณ์เงินคงเหลือ 3 เดือน
              </h2>
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                trending_up
              </span>
            </div>

            <div className="grid grid-cols-3 gap-gutter-sm">
              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs items-center text-center">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  ม.ค. 70
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  +฿41,200
                </span>
              </div>
              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs items-center text-center">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  ก.พ. 70
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  +฿43,800
                </span>
              </div>
              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs items-center text-center">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  มี.ค. 70
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  +฿46,500
                </span>
              </div>
            </div>
          </section>
        </div>

        <div className="w-full lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Monthly Category Budgets Section */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <h2 className="font-title text-title-md text-light-on-surface">
                  งบประมาณรายหมวดเดือนนี้
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  ใช้ไป ฿{formatMoney(categorySpend.total, 0)} / งบรวม ฿58,000
                </span>
              </div>
              <span className="inline-flex items-center gap-gutter-xs bg-light-secondary-container/25 text-light-secondary px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap shrink-0">
                <span className="font-label text-label-md tabular-nums">
                  เหลือ ฿{formatMoney(Math.max(0, 58000 - categorySpend.total), 0)}
                </span>
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {[
                {
                  name: "ต้นทุนสินค้าและวัตถุดิบ",
                  spent: categorySpend.cogs,
                  budget: 28000,
                  bar: "bg-light-primary",
                  badgeClass: "bg-light-primary-container/25 text-light-on-primary-container",
                },
                {
                  name: "ค่าโฆษณาและสาธารณูปโภค",
                  spent: categorySpend.ads,
                  budget: 14000,
                  bar: "bg-accent",
                  badgeClass: "bg-accent/25 text-light-tertiary",
                },
                {
                  name: "ค่าอาหารและใช้จ่ายส่วนตัว",
                  spent: categorySpend.personal,
                  budget: 16000,
                  bar: "bg-light-secondary",
                  badgeClass: "bg-light-secondary-container/25 text-light-secondary",
                },
              ].map((cat) => {
                const pct = Math.round((cat.spent / cat.budget) * 100);
                const status = pct >= 90 ? "ใกล้เต็มงบ" : "ปกติ";
                return (
                  <div
                    key={cat.name}
                    className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-lg text-light-on-surface truncate">
                        {cat.name}
                      </span>
                      <span
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap shrink-0 ${cat.badgeClass}`}
                      >
                        <span className="font-label text-label-sm">
                          {pct}% {status}
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                      <div
                        className={`h-full rounded-full ${cat.bar}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                        ฿{formatMoney(cat.spent, 0)}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        งบที่ตั้งไว้ ฿{formatMoney(cat.budget, 0)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Financial Goals Section */}
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                เป้าหมายการเงินของฉัน
              </h2>
              <button
                type="button"
                onClick={() => setIsGoalModalOpen(true)}
                className="min-h-[36px] inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs rounded-full shadow-sm hover:bg-light-on-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  add
                </span>
                <span className="font-label text-label-md">เพิ่มเป้าหมาย</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {state.goals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
                const iconStyle =
                  goal.tone === "tertiary"
                    ? "bg-accent/25 text-light-tertiary"
                    : goal.tone === "secondary"
                    ? "bg-light-secondary-container/25 text-light-secondary"
                    : "bg-light-primary-container/25 text-light-primary";
                const barStyle =
                  goal.tone === "tertiary"
                    ? "bg-accent"
                    : goal.tone === "secondary"
                    ? "bg-light-secondary"
                    : "bg-light-primary";
                const pctText =
                  goal.tone === "tertiary"
                    ? "text-light-tertiary"
                    : goal.tone === "secondary"
                    ? "text-light-secondary"
                    : "text-light-primary";

                return (
                  <article
                    key={goal.id}
                    className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconStyle}`}
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {goal.icon}
                          </span>
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-title text-title-md text-light-on-surface truncate">
                            {goal.name}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                            {goal.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className={`font-label text-label-md tabular-nums ${pctText}`}>
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barStyle}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                        ฿{formatMoney(goal.saved, 0)}
                      </span>
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          เป้าหมาย ฿{formatMoney(goal.target, 0)}
                        </span>
                        {goal.saved < goal.target ? (
                          <button
                            type="button"
                            onClick={() => {
                              contributeGoal(goal.id, 1000);
                              showToast(`เติมเงินเข้า "${goal.name}" +฿1,000 แล้วค่ะ`);
                            }}
                            className="font-label text-label-sm bg-light-surface-container-low text-light-primary border border-light-outline-variant px-2 py-0.5 rounded-full hover:bg-light-surface-container"
                          >
                            +฿1,000
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Add New Financial Goal Modal */}
      {isGoalModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="goal-modal-title"
          className="fixed inset-0 z-40 bg-light-scrim/40 flex items-center justify-center p-page-margin"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-md border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 id="goal-modal-title" className="font-title text-title-lg text-light-on-surface">
                เพิ่มเป้าหมายการเงินใหม่
              </h2>
              <button
                type="button"
                onClick={() => setIsGoalModalOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleAddGoal} className="flex flex-col gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="goal-name-input"
                  className="font-label text-label-md text-light-on-surface"
                >
                  ชื่อเป้าหมาย
                </label>
                <input
                  id="goal-name-input"
                  type="text"
                  required
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="เช่น กองทุนแต่งร้านใหม่"
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="goal-target-input"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    ยอดเป้าหมาย (฿)
                  </label>
                  <input
                    id="goal-target-input"
                    type="number"
                    required
                    min={100}
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    placeholder="30000"
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="goal-monthly-input"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    ออมต่อเดือน (฿)
                  </label>
                  <input
                    id="goal-monthly-input"
                    type="number"
                    required
                    min={100}
                    value={goalMonthly}
                    onChange={(e) => setGoalMonthly(e.target.value)}
                    placeholder="3000"
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => setIsGoalModalOpen(false)}
                  className="min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant"
                >
                  <span className="font-label text-label-lg">ยกเลิก</span>
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-on-primary-container"
                >
                  <span className="font-label text-label-lg">บันทึกเป้าหมาย</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
