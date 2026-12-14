import { useState } from "react";
import { AccountScope, AppScreen } from "../types";
import { SAMPLE_RECEIPT_URL } from "../data/seed";
import { useMeeTung } from "../context/MeeTungContext";
import { ResilientImage } from "../components/ResilientImage";
import { formatThb } from "../utils/format";

interface TransactionDetailScreenProps {
  transactionId: string | null;
  onNavigate: (screen: AppScreen) => void;
}

export function TransactionDetailScreen({
  transactionId,
  onNavigate,
}: TransactionDetailScreenProps) {
  const { state, updateTransaction, deleteTransaction, showToast } = useMeeTung();

  const tx =
    state.transactions.find((t) => t.id === transactionId) ||
    state.transactions.find((t) => t.id === "tx-2") ||
    state.transactions[0];

  const [category, setCategory] = useState(tx?.category || "ต้นทุนสินค้าและวัตถุดิบ");
  const [scope, setScope] = useState<AccountScope>(tx?.scope || "shop");
  const [accountId, setAccountId] = useState(tx?.accountId || state.accounts[0]?.id || "acc-kbank");
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  if (!tx) {
    return (
      <div className="bg-light-surface-container-lowest rounded-xl p-gutter-lg text-center flex flex-col gap-gutter-md">
        <p className="font-body text-body-md text-light-on-surface-variant">ไม่พบข้อมูลรายการนี้ค่ะ</p>
        <button
          type="button"
          onClick={() => onNavigate("ledger")}
          className="mx-auto px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          กลับไปสมุดบัญชี
        </button>
      </div>
    );
  }

  const vatAmount = tx.vatAmount ?? Number(((tx.amountThb * 7) / 107).toFixed(2));
  const preVat = Number((tx.amountThb - vatAmount).toFixed(2));
  const sourceLabel =
    tx.source === "scan"
      ? "สแกนบิล AI"
      : tx.source === "voice"
      ? "พูดบันทึก AI"
      : tx.source === "qr"
      ? "สแกน QR"
      : "บันทึกรายการ";

  const handleSave = () => {
    const acc = state.accounts.find((a) => a.id === accountId);
    updateTransaction(tx.id, {
      category,
      scope,
      accountId,
      accountLabel: acc ? `${acc.bankName} ••${acc.last4}` : tx.accountLabel,
    });
    setBanner({ type: "success", text: "บันทึกการแก้ไขรายการเรียบร้อยแล้วค่ะ" });
    showToast("บันทึกการแก้ไขรายการเรียบร้อยแล้วค่ะ");
  };

  const handleDelete = () => {
    deleteTransaction(tx.id);
    showToast("ลบรายการออกจากสมุดบัญชีแล้วค่ะ");
    onNavigate("ledger");
  };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter-md items-start">
      <div className="w-full lg:col-span-6 flex flex-col gap-gutter-md">
        {/* Transaction Summary Card */}
        <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="w-12 h-12 rounded-full bg-light-primary-container/25 text-light-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  {tx.icon}
                </span>
              </span>
              <div className="min-w-0">
                <h2 className="font-title text-title-lg text-light-on-surface truncate">
                  {tx.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant text-balance">
                  {tx.dateLabel} • {sourceLabel}
                </p>
              </div>
            </div>
            <span
              className={`font-mono text-title-lg tabular-nums shrink-0 ${
                tx.type === "income" ? "text-light-tertiary" : "text-light-error"
              }`}
            >
              {tx.type === "income" ? "+" : "-"}
              {formatThb(tx.amountThb)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
            <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                ยอดก่อน VAT
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {formatThb(preVat)}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                ภาษีซื้อ (VAT 7%)
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {formatThb(vatAmount)}
              </span>
            </div>
          </div>
        </section>

        {/* Scanned Receipt Photo & OCR Preview */}
        <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface">
              รูปใบเสร็จที่แนบไว้
            </h3>
            <span className="font-label text-label-md text-light-secondary">อ่าน OCR ครบ 100%</span>
          </div>

          <ResilientImage
            src={tx.receiptImage || SAMPLE_RECEIPT_URL}
            alt={`ภาพใบเสร็จรับเงิน ${tx.title}`}
            className="w-full h-48 object-cover rounded-lg border border-light-outline-variant/50"
            fallbackIcon="receipt_long"
            fallbackLabel={tx.merchant || tx.title}
          />

          <div className="bg-accent/15 border border-accent/40 rounded-lg p-gutter-sm flex items-start gap-gutter-sm">
            <span
              className="material-symbols-outlined text-title-md text-light-tertiary shrink-0"
              aria-hidden="true"
            >
              auto_awesome
            </span>
            <p className="font-body text-body-sm text-light-on-surface text-pretty">
              {tx.aiTip ||
                `เลขที่ใบกำกับภาษี ${
                  tx.taxInvoiceNo || "INV-2026-8841"
                } • ออกโดย ${tx.merchant || "ร้านค้าพันธมิตร"} สามารถใช้เคลมภาษีซื้อเดือน ธ.ค. ได้ค่ะ`}
            </p>
          </div>
        </section>
      </div>

      {/* Editable Accounting Fields */}
      <section className="w-full lg:col-span-6 bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
        <h3 className="font-title text-title-md text-light-on-surface">แก้ไขการจัดหมวดหมู่</h3>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="detail-category"
            className="font-label text-label-md text-light-on-surface"
          >
            หมวดหมู่บัญชี
          </label>
          <select
            id="detail-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          >
            <option>ต้นทุนสินค้าและวัตถุดิบ</option>
            <option>ค่าวัตถุดิบ / ต้นทุนขาย (COGS)</option>
            <option>ค่าบรรจุภัณฑ์และอุปกรณ์ร้าน</option>
            <option>ค่าโฆษณาและสาธารณูปโภค</option>
            <option>ค่าโฆษณาและการตลาดออนไลน์</option>
            <option>ค่าอาหารและใช้จ่ายส่วนตัว</option>
            <option>รายได้หน้าร้าน</option>
            <option>รายได้ค่าบริการ / ฟรีแลนซ์</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="detail-scope" className="font-label text-label-md text-light-on-surface">
              ประเภท
            </label>
            <select
              id="detail-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value as AccountScope)}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            >
              <option value="shop">บัญชีร้านค้า</option>
              <option value="personal">บัญชีส่วนตัว</option>
            </select>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="detail-account"
              className="font-label text-label-md text-light-on-surface"
            >
              ชำระจากบัญชี
            </label>
            <select
              id="detail-account"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            >
              {state.accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.bankName} ••{acc.last4}
                </option>
              ))}
            </select>
          </div>
        </div>

        {banner ? (
          <div
            className={`rounded-lg p-gutter-sm flex items-center gap-gutter-xs ${
              banner.type === "success"
                ? "bg-light-primary-container/25 text-light-on-primary-container"
                : "bg-light-error-container text-light-on-error-container"
            }`}
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-md">{banner.text}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
          <button
            type="button"
            onClick={handleDelete}
            className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-error-container text-light-on-error-container px-gutter-md py-gutter-sm rounded-full hover:opacity-90 transition-opacity duration-state-change ease-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              delete
            </span>
            <span className="font-label text-label-lg">ลบรายการ</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm rounded-full shadow-sm hover:bg-light-on-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              save
            </span>
            <span className="font-label text-label-lg">บันทึกแก้ไข</span>
          </button>
        </div>
      </section>
    </div>
  );
}
