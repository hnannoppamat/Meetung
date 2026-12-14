import React, { useMemo, useState } from "react";
import { AccountScope, AppScreen, CurrencyCode, ScopeFilter } from "../types";
import { useMeeTung } from "../context/MeeTungContext";
import { currencySymbol, formatMoney, formatThb } from "../utils/format";

interface BankAccountsScreenProps {
  onNavigate: (screen: AppScreen) => void;
}

export function BankAccountsScreen({ onNavigate }: BankAccountsScreenProps) {
  const { state, addAccount, convertToThb, showToast } = useMeeTung();
  const [filterScope, setFilterScope] = useState<ScopeFilter>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [bankName, setBankName] = useState("กรุงเทพ (BBL)");
  const [last4, setLast4] = useState("5589");
  const [scope, setScope] = useState<AccountScope>("shop");
  const [currency, setCurrency] = useState<CurrencyCode>("THB");
  const [balanceInput, setBalanceInput] = useState("15000");

  const { totalThb, shopSubtotal, personalSubtotal } = useMemo(() => {
    let shop = 0;
    let personal = 0;
    for (const acc of state.accounts) {
      const thb = convertToThb(acc.balance, acc.currency);
      if (acc.scope === "shop") shop += thb;
      else personal += thb;
    }
    return { totalThb: shop + personal, shopSubtotal: shop, personalSubtotal: personal };
  }, [state.accounts, convertToThb]);

  const filteredAccounts = useMemo(() => {
    if (filterScope === "all") return state.accounts;
    return state.accounts.filter((a) => a.scope === filterScope);
  }, [state.accounts, filterScope]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const rawBal = parseFloat(balanceInput) || 0;
    addAccount({
      bankName,
      last4: last4.trim() || "0000",
      scope,
      currency,
      balance: rawBal,
    });
    setIsModalOpen(false);
    showToast(`เพิ่มบัญชี ${bankName} เรียบร้อยค่ะ!`);
  };

  const iconBgClass = (tone: string) => {
    switch (tone) {
      case "tertiary":
        return "bg-light-tertiary-container/20 text-light-tertiary";
      case "secondary":
        return "bg-light-secondary-container/40 text-light-secondary";
      case "primary":
        return "bg-light-primary-container/20 text-light-primary";
      default:
        return "bg-light-surface-container-high text-light-primary";
    }
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter-md items-start">
        {/* Hero Card + FX Strip */}
        <div className="w-full lg:col-span-5 flex flex-col gap-gutter-md">
          {/* Total Balance & Add Account Hero Card */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  ยอดรวมทุกบัญชี (เทียบเท่า THB)
                </span>
                <h1 className="font-display text-display-lg-mobile text-light-on-surface tabular-nums">
                  {formatThb(totalThb)}
                </h1>
              </div>
              <span className="inline-flex items-center gap-gutter-xs bg-light-tertiary-container/20 text-light-tertiary px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  account_balance
                </span>
                <span className="font-label text-label-md">{state.accounts.length} บัญชี</span>
              </span>
            </div>

            {/* Shop vs Personal Breakdown */}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary"
                    aria-hidden="true"
                  >
                    storefront
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    บัญชีร้านค้า
                  </span>
                </div>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {formatThb(shopSubtotal)}
                </span>
              </div>

              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md text-light-tertiary"
                    aria-hidden="true"
                  >
                    person
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    บัญชีส่วนตัว
                  </span>
                </div>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {formatThb(personalSubtotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm rounded-full shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-on-primary-container active:scale-95"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add_circle
              </span>
              <span className="font-label text-label-lg">เพิ่มบัญชีธนาคารใหม่</span>
            </button>
          </section>

          {/* Live Currency Exchange Rates Strip */}
          <section className="bg-light-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant/40 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  currency_exchange
                </span>
                <h2 className="font-title text-title-md text-light-on-surface">
                  เรทเงินอัปเดตวันนี้
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("currency-settings")}
                className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
              >
                อ้างอิง THB · ตั้งค่า
              </button>
            </div>

            <div className="grid grid-cols-3 gap-gutter-xs">
              <div className="bg-light-surface-container-lowest rounded-lg p-gutter-sm flex flex-col gap-gutter-xs border border-light-outline-variant/40">
                <span className="font-label text-label-md text-light-on-surface-variant">USD</span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  ฿{state.rates.USD.toFixed(2)}
                </span>
              </div>
              <div className="bg-light-surface-container-lowest rounded-lg p-gutter-sm flex flex-col gap-gutter-xs border border-light-outline-variant/40">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  JPY (100)
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  ฿{(state.rates.JPY * 100).toFixed(2)}
                </span>
              </div>
              <div className="bg-light-surface-container-lowest rounded-lg p-gutter-sm flex flex-col gap-gutter-xs border border-light-outline-variant/40">
                <span className="font-label text-label-md text-light-on-surface-variant">EUR</span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  ฿{state.rates.EUR.toFixed(2)}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Account Filter + List */}
        <div className="w-full lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Account Scope Filter Tabs */}
          <div
            role="tablist"
            aria-label="กรองตามประเภทบัญชี"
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
                aria-selected={filterScope === tab.id}
                onClick={() => setFilterScope(tab.id)}
                className={`py-gutter-xs px-gutter-sm rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                  filterScope === tab.id
                    ? "bg-light-surface-container-lowest text-light-primary shadow-sm"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                <span className="font-label text-label-md">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Bank Accounts List */}
          <section aria-label="รายการบัญชีธนาคาร" className="flex flex-col gap-gutter-sm">
            {filteredAccounts.map((acc) => {
              const thbEquiv = convertToThb(acc.balance, acc.currency);
              return (
                <article
                  key={acc.id}
                  className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm"
                >
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconBgClass(
                          acc.tone
                        )}`}
                      >
                        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                          {acc.icon}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {acc.bankName}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums truncate">
                          {acc.subtitle} •••• {acc.last4}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap shrink-0 ${
                        acc.scope === "shop"
                          ? "bg-light-primary-container/20 text-light-primary"
                          : "bg-light-surface-container text-light-on-surface-variant"
                      }`}
                    >
                      <span className="font-label text-label-md">
                        {acc.scope === "shop" ? "ร้านค้า" : "ส่วนตัว"}
                      </span>
                    </span>
                  </header>
                  <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant/30">
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {acc.currency !== "THB" ? `≈ ${formatThb(thbEquiv)} THB` : acc.note}
                    </span>
                    <span
                      className={`font-title text-title-lg tabular-nums ${
                        acc.scope === "shop" ? "text-light-tertiary" : "text-light-on-surface"
                      }`}
                    >
                      {currencySymbol(acc.currency)}
                      {formatMoney(acc.balance)}{" "}
                      {acc.currency !== "THB" ? acc.currency : ""}
                    </span>
                  </div>
                </article>
              );
            })}
          </section>
        </div>
      </div>

      {/* Add Bank Account Modal Sheet */}
      {isModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className="fixed inset-0 z-40 bg-light-scrim/40 flex items-end sm:items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest rounded-xl p-gutter-lg shadow-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 id="modal-title" className="font-headline text-headline-sm text-light-on-surface">
                เพิ่มบัญชีธนาคารใหม่
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleAdd} className="flex flex-col gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="bank-name" className="font-label text-label-md text-light-on-surface">
                  เลือกธนาคาร / กระเป๋าเงิน
                </label>
                <select
                  id="bank-name"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-light-on-surface font-body text-body-md"
                >
                  <option value="กรุงเทพ (BBL)">กรุงเทพ (BBL)</option>
                  <option value="กรุงศรี (Krungsri)">กรุงศรี (Krungsri)</option>
                  <option value="ทีทีบี (TTB)">ทีทีบี (TTB)</option>
                  <option value="กสิกรไทย (KBank)">กสิกรไทย (KBank)</option>
                  <option value="ไทยพาณิชย์ (SCB)">ไทยพาณิชย์ (SCB)</option>
                  <option value="กระเป๋าเงินสด">กระเป๋าเงินสด</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="bank-digits"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    เลขท้าย 4 หลัก
                  </label>
                  <input
                    id="bank-digits"
                    type="text"
                    maxLength={4}
                    value={last4}
                    onChange={(e) => setLast4(e.target.value)}
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-light-on-surface font-mono text-mono-md"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="bank-scope"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    ประเภทสมุด
                  </label>
                  <select
                    id="bank-scope"
                    value={scope}
                    onChange={(e) => setScope(e.target.value as AccountScope)}
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-light-on-surface font-body text-body-md"
                  >
                    <option value="shop">บัญชีร้านค้า</option>
                    <option value="personal">บัญชีส่วนตัว</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="bank-currency"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    สกุลเงิน
                  </label>
                  <select
                    id="bank-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-light-on-surface font-body text-body-md"
                  >
                    <option value="THB">THB (บาท)</option>
                    <option value="USD">USD (ดอลลาร์)</option>
                    <option value="JPY">JPY (เยน)</option>
                    <option value="EUR">EUR (ยูโร)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="bank-balance"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    ยอดเงินเริ่มต้น
                  </label>
                  <input
                    id="bank-balance"
                    type="number"
                    step="0.01"
                    value={balanceInput}
                    onChange={(e) => setBalanceInput(e.target.value)}
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-light-on-surface font-mono text-mono-md"
                  />
                </div>
              </div>

              <div className="pt-gutter-sm flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[44px] px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant"
                >
                  <span className="font-label text-label-lg">ยกเลิก</span>
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-on-primary-container"
                >
                  <span className="font-label text-label-lg">บันทึกบัญชีใหม่</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
