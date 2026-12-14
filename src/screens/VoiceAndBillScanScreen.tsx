import React, { useEffect, useRef, useState } from "react";
import { AccountScope, AppScreen, CurrencyCode } from "../types";
import { SAMPLE_RECEIPT_URL } from "../data/seed";
import { useMeeTung } from "../context/MeeTungContext";
import { ResilientImage } from "../components/ResilientImage";
import { formatMoney, formatThb } from "../utils/format";
import {
  analyzeVoiceTranscriptLocally,
  parseReceiptTextLocally,
} from "../utils/localAnalyzer";

interface VoiceAndBillScanScreenProps {
  initialMode?: "voice" | "scan";
  onNavigate: (screen: AppScreen) => void;
}

interface VoicePreset {
  key: string;
  chipLabel: string;
  transcript: string;
  title: string;
  category: string;
  amountThb: number;
  originalCurrency: CurrencyCode;
  originalAmount: number;
  isIncome: boolean;
  fxNote: string;
  tip: string;
  scope: AccountScope;
  bankLabel: string;
  accountId: string;
  taxDeductible: boolean;
}

const VOICE_PRESETS: VoicePreset[] = [
  {
    key: "coffee",
    chipLabel: "ซื้อเมล็ดกาแฟ 850฿",
    transcript: "ซื้อเมล็ดกาแฟคั่วกลางเข้าร้าน 850 บาท จ่ายผ่านบัญชีกสิกร",
    title: "เมล็ดกาแฟคั่วกลาง",
    category: "ค่าวัตถุดิบ / ต้นทุนขาย (COGS)",
    amountThb: 850,
    originalCurrency: "THB",
    originalAmount: 850,
    isIncome: false,
    fxNote: "",
    tip: "รายการนี้เป็นต้นทุนสินค้าของร้านค้า สามารถนำไปหักค่าใช้จ่ายทางภาษีได้ค่ะ",
    scope: "shop",
    bankLabel: "กสิกรไทย ••4821",
    accountId: "acc-kbank",
    taxDeductible: true,
  },
  {
    key: "lunch",
    chipLabel: "ข้าวกลางวัน 180฿",
    transcript: "กินข้าวกลางวันกับเพื่อน 180 บาท จ่ายเงินสด",
    title: "ข้าวกลางวันกับเพื่อน",
    category: "ค่าอาหารและเครื่องดื่ม",
    amountThb: 180,
    originalCurrency: "THB",
    originalAmount: 180,
    isIncome: false,
    fxNote: "",
    tip: "เป็นรายจ่ายส่วนตัว แยกออกจากบัญชีร้านค้าให้เรียบร้อยแล้วค่ะ",
    scope: "personal",
    bankLabel: "กระเป๋าเงินสด",
    accountId: "acc-scb",
    taxDeductible: false,
  },
  {
    key: "income",
    chipLabel: "รับเงินค่าออกแบบ 4,500฿",
    transcript: "ลูกค้าโอนค่าออกแบบโลโก้ 4,500 บาท เข้าบัญชีไทยพาณิชย์",
    title: "รับเงินค่าออกแบบโลโก้",
    category: "รายได้ค่าบริการ / ฟรีแลนซ์",
    amountThb: 4500,
    originalCurrency: "THB",
    originalAmount: 4500,
    isIncome: true,
    fxNote: "",
    tip: "บันทึกเป็นรายรับของร้านค้าเรียบร้อย! อย่าลืมกันเงิน 5% ไว้สำหรับภาษีนะคะ",
    scope: "shop",
    bankLabel: "ไทยพาณิชย์ ••1904",
    accountId: "acc-scb",
    taxDeductible: false,
  },
  {
    key: "usd",
    chipLabel: "ค่าโฆษณา $25 USD",
    transcript: "จ่ายค่าโฆษณา Facebook 25 ดอลลาร์ ผ่านบัตรเครดิต",
    title: "ค่าโฆษณา Facebook",
    category: "ค่าโฆษณาและการตลาดออนไลน์",
    amountThb: 862.5,
    originalCurrency: "USD",
    originalAmount: 25,
    isIncome: false,
    fxNote: "$25.00 USD (เรท 34.50)",
    tip: "แปลงสกุลเงิน USD เป็นบาทให้อัตโนมัติ และจัดเข้าหมวดค่าการตลาดร้านค้าค่ะ",
    scope: "shop",
    bankLabel: "Wise Business ••3109",
    accountId: "acc-wise",
    taxDeductible: true,
  },
];

interface ScannedBillState {
  merchant: string;
  dateLabel: string;
  category: string;
  title: string;
  totalThb: number;
  vatAmount: number;
  taxInvoiceNo?: string;
  scope: AccountScope;
  items: Array<{ name: string; price: number }>;
  tip: string;
  previewImage: string;
}

const INITIAL_BILL: ScannedBillState = {
  merchant: "บจก. สตาร์ คอฟฟี่ ซัพพลาย",
  dateLabel: "14 ธ.ค. 69",
  category: "ต้นทุนสินค้าและวัตถุดิบ",
  title: "เมล็ดกาแฟและอุปกรณ์ร้าน",
  totalThb: 850,
  vatAmount: 55.61,
  taxInvoiceNo: "INV-2026-8841",
  scope: "shop",
  items: [
    { name: "เมล็ดกาแฟอาราบิก้า 2 ถุง", price: 700 },
    { name: "แก้วกระดาษ 100 ใบ", price: 150 },
  ],
  tip: "ใบกำกับภาษีเต็มรูปแบบ สามารถนำไปใช้เคลมภาษีซื้อ (VAT) ได้ค่ะ",
  previewImage: SAMPLE_RECEIPT_URL,
};

export function VoiceAndBillScanScreen({
  initialMode = "voice",
  onNavigate,
}: VoiceAndBillScanScreenProps) {
  const { state, addTransaction, showToast } = useMeeTung();
  const [mode, setMode] = useState<"voice" | "scan">(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Voice state
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState(VOICE_PRESETS[0].transcript);
  const [analysis, setAnalysis] = useState<VoicePreset>(VOICE_PRESETS[0]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  // Bill scan state (100% free in-browser OCR via tesseract.js)
  const [bill, setBill] = useState<ScannedBillState>(INITIAL_BILL);
  const [isScanningBill, setIsScanningBill] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [isEditingBill, setIsEditingBill] = useState(false);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const runLocalVoiceAnalysis = (textToAnalyze: string, notify = true) => {
    if (!textToAnalyze.trim()) return;
    const result = analyzeVoiceTranscriptLocally(
      textToAnalyze,
      state.rates,
      state.accounts
    );
    setAnalysis({
      key: "local",
      chipLabel: "",
      transcript: textToAnalyze,
      ...result,
    });
    if (notify) {
      showToast("วิเคราะห์และแยกหมวดหมู่บัญชีเรียบร้อยค่ะ!");
    }
  };

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognitionCtor =
      (
        window as unknown as {
          SpeechRecognition?: new () => unknown;
          webkitSpeechRecognition?: new () => unknown;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => unknown;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      showToast("เบราว์เซอร์นี้ไม่รองรับไมค์อัตโนมัติ พิมพ์ข้อความหรือแตะตัวอย่างด้านล่างได้เลยค่ะ");
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor() as {
        lang: string;
        interimResults: boolean;
        onresult: (e: {
          results: ArrayLike<ArrayLike<{ transcript: string }>>;
        }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      recognition.lang = "th-TH";
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript;
        if (spoken) {
          setTranscript(spoken);
          runLocalVoiceAnalysis(spoken, true);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const handleSelectPreset = (preset: VoicePreset) => {
    setTranscript(preset.transcript);
    if (preset.key === "usd") {
      const thb = preset.originalAmount * state.rates.USD;
      setAnalysis({
        ...preset,
        amountThb: thb,
        fxNote: `$${preset.originalAmount.toFixed(2)} USD (เรท ${state.rates.USD.toFixed(2)})`,
      });
    } else {
      setAnalysis(preset);
    }
  };

  const handleConfirmVoiceEntry = () => {
    const matchedAcc =
      state.accounts.find((a) => a.id === analysis.accountId) || state.accounts[0];
    addTransaction({
      title: analysis.title,
      subtitle: `${analysis.bankLabel} • ${analysis.category}`,
      dateGroup: "วันนี้ • 14 ธ.ค. 2569",
      dateLabel: "14 ธ.ค. 2569",
      type: analysis.isIncome ? "income" : "expense",
      scope: analysis.scope,
      category: analysis.category,
      accountId: matchedAcc?.id || "acc-kbank",
      accountLabel: analysis.bankLabel,
      amountThb: analysis.amountThb,
      originalCurrency: analysis.originalCurrency,
      originalAmount: analysis.originalAmount,
      source: "voice",
      icon: analysis.isIncome ? "payments" : "mic",
      iconTone: analysis.isIncome ? "tertiary" : "primary",
      vatAmount: analysis.taxDeductible
        ? Number(((analysis.amountThb * 7) / 107).toFixed(2))
        : 0,
      taxDeductible: analysis.taxDeductible,
      aiTip: analysis.tip,
    });
    showToast("บันทึกเข้าสมุดบัญชีเรียบร้อยค่ะ!");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = typeof reader.result === "string" ? reader.result : "";
      if (!base64) return;
      setBill((prev) => ({ ...prev, previewImage: base64 }));
      setIsScanningBill(true);
      setScanProgress(10);

      try {
        const Tesseract = await import("tesseract.js");
        const result = await Tesseract.recognize(base64, "tha+eng", {
          logger: (m) => {
            if (typeof m.progress === "number") {
              setScanProgress(Math.max(10, Math.round(m.progress * 100)));
            }
          },
        });
        const parsed = parseReceiptTextLocally(result.data.text || "");
        setBill({
          ...parsed,
          previewImage: base64,
        });
        if (parsed.totalThb === 0) {
          setIsEditingBill(true);
        }
        showToast("อ่านข้อมูลใบเสร็จบนเครื่องเรียบร้อยค่ะ!");
      } catch {
        setBill((prev) => ({
          ...prev,
          merchant: file.name.replace(/\.[^.]+$/, "") || "ใบเสร็จที่อัปโหลด",
          tip: "แนบรูปใบเสร็จแล้วค่ะ สามารถกรอกหรือตรวจสอบยอดเงินด้านล่างก่อนกดบันทึกได้เลยนะคะ",
          previewImage: base64,
        }));
        setIsEditingBill(true);
        showToast("แนบรูปบิลแล้วค่ะ ตรวจสอบยอดเงินก่อนบันทึกได้เลย");
      } finally {
        setIsScanningBill(false);
        setScanProgress(0);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleConfirmBillEntry = () => {
    const defaultAcc =
      state.accounts.find((a) => a.scope === bill.scope) || state.accounts[0];
    addTransaction({
      title: bill.title || bill.merchant,
      subtitle: `สแกนบิล • ${bill.category}`,
      dateGroup: "วันนี้ • 14 ธ.ค. 2569",
      dateLabel: bill.dateLabel,
      type: "expense",
      scope: bill.scope,
      category: bill.category,
      accountId: defaultAcc.id,
      accountLabel: `${defaultAcc.bankName} ••${defaultAcc.last4}`,
      amountThb: bill.totalThb,
      originalCurrency: "THB",
      originalAmount: bill.totalThb,
      source: "scan",
      icon: "document_scanner",
      iconTone: "primary",
      vatAmount: bill.vatAmount,
      taxDeductible: bill.vatAmount > 0 || bill.scope === "shop",
      taxInvoiceNo: bill.taxInvoiceNo,
      merchant: bill.merchant,
      receiptImage: bill.previewImage,
      aiTip: bill.tip,
      items: bill.items,
    });
    showToast("บันทึกข้อมูลจากบิลลงสมุดบัญชีแล้วค่ะ!");
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Mode Switcher: Voice Record vs Bill Scan */}
      <div className="w-full lg:max-w-md">
        <div
          role="tablist"
          aria-label="โหมดบันทึกบัญชี"
          className="grid grid-cols-2 gap-gutter-xs bg-light-surface-container-high p-gutter-xs rounded-full"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mode === "voice"}
            onClick={() => setMode("voice")}
            className={`inline-flex items-center justify-center gap-gutter-xs py-gutter-sm px-gutter-md rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
              mode === "voice"
                ? "bg-light-primary text-light-on-primary shadow-sm"
                : "text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              mic
            </span>
            <span className="font-label text-label-lg">พูดบันทึก</span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mode === "scan"}
            onClick={() => setMode("scan")}
            className={`inline-flex items-center justify-center gap-gutter-xs py-gutter-sm px-gutter-md rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
              mode === "scan"
                ? "bg-light-primary text-light-on-primary shadow-sm"
                : "text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              document_scanner
            </span>
            <span className="font-label text-label-lg">สแกนบิล</span>
          </button>
        </div>
      </div>

      {/* PANEL 1: VOICE RECORDING & FREE LOCAL EXPENSE ANALYSIS */}
      {mode === "voice" ? (
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter-md items-start">
          {/* Voice Capture Hero Card */}
          <section className="w-full lg:col-span-6 bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col items-center text-center gap-gutter-md">
            <div className="flex flex-col items-center gap-gutter-xs">
              <h1 className="font-title text-title-md text-light-on-surface text-balance">
                เล่าให้น้องมีตังค์ฟังได้เลยค่ะ
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                พูดเป็นภาษาไทยหรือบอกยอดเงินต่างประเทศ ระบบแยกประเภทให้ฟรีทันทีบนเครื่อง
              </p>
            </div>

            {/* Interactive Microphone Trigger */}
            <div className="relative flex items-center justify-center py-gutter-sm">
              {isListening ? (
                <div
                  className="absolute w-24 h-24 rounded-full bg-light-primary-container/40 mic-pulse"
                  aria-hidden="true"
                />
              ) : null}
              <button
                type="button"
                onClick={toggleMic}
                aria-label="แตะเพื่อพูดบันทึกรายการ"
                className="relative z-10 w-20 h-20 rounded-full bg-light-primary text-light-on-primary shadow-md flex items-center justify-center transition-transform duration-state-change ease-state-change hover:bg-light-on-primary-container active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                <span
                  className="material-symbols-outlined text-display-lg-mobile"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  {isListening ? "mic" : "mic_none"}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-gutter-xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  isListening ? "bg-light-tertiary" : "bg-light-outline"
                }`}
              />
              <span className="font-label text-label-md text-light-primary">
                {isListening
                  ? "กำลังฟัง... พูดได้เลยค่ะ หรือลองพิมพ์ด้านล่าง"
                  : "แตะปุ่มไมค์เพื่อพูด หรือลองตัวอย่างด้านล่าง"}
              </span>
            </div>

            {/* Live Voice Transcript Bubble (Editable + Instant Free Analyze) */}
            <div className="w-full bg-light-surface-container-low rounded-lg p-gutter-sm border border-light-outline-variant/40 text-left flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary"
                    aria-hidden="true"
                  >
                    graphic_eq
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    ข้อความจากเสียง / พิมพ์บันทึก:
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => runLocalVoiceAnalysis(transcript, true)}
                  className="inline-flex items-center gap-gutter-xs bg-light-primary text-light-on-primary px-gutter-sm py-1 rounded-full text-label-sm font-label hover:bg-light-on-primary-container whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span>วิเคราะห์ทันที</span>
                </button>
              </div>
              <textarea
                rows={2}
                aria-label="ข้อความบันทึกรายการ"
                value={transcript}
                onChange={(e) => {
                  const val = e.target.value;
                  setTranscript(val);
                  if (val.trim()) {
                    runLocalVoiceAnalysis(val, false);
                  }
                }}
                className="w-full rounded-md border border-light-outline-variant/50 bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none resize-none"
              />
            </div>

            {/* Quick Example Chips */}
            <div className="w-full flex flex-col gap-gutter-xs text-left">
              <span className="font-label text-label-md text-light-on-surface-variant">
                ลองแตะตัวอย่างคำพูด:
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                {VOICE_PRESETS.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className="inline-flex items-center gap-gutter-xs bg-light-surface-container-low text-light-on-surface border border-light-outline-variant px-gutter-sm py-gutter-xs rounded-full transition-colors duration-state-change ease-state-change hover:bg-light-surface-container"
                  >
                    <span className="font-label text-label-md">{preset.chipLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Analysis Result Card */}
          <article className="w-full lg:col-span-6 bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/60 flex flex-col gap-gutter-md">
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <div className="inline-flex items-center gap-gutter-xs bg-light-tertiary-container/20 text-light-tertiary px-gutter-sm py-gutter-xs rounded-full w-fit">
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span className="font-label text-label-md">วิเคราะห์หมวดหมู่ให้แล้วค่ะ</span>
                </div>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  {analysis.category}
                </h2>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`font-headline text-headline-sm tabular-nums ${
                    analysis.isIncome ? "text-light-tertiary" : "text-light-error"
                  }`}
                >
                  {analysis.isIncome ? "+" : "-"}
                  {formatThb(analysis.amountThb)}
                </span>
                {analysis.fxNote ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {analysis.fxNote}
                  </p>
                ) : null}
              </div>
            </header>

            {/* Accountant Tip */}
            <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex items-start gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-md text-light-primary shrink-0"
                aria-hidden="true"
              >
                lightbulb
              </span>
              <p className="font-body text-body-sm text-light-on-surface text-pretty">
                {analysis.tip}
              </p>
            </div>

            {/* Scope & Bank Account Selection Grid */}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  ประเภทสมุดบัญชี
                </span>
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary"
                    aria-hidden="true"
                  >
                    {analysis.scope === "shop" ? "storefront" : "person"}
                  </span>
                  <span className="font-label text-label-lg text-light-on-surface">
                    {analysis.scope === "shop" ? "บัญชีร้านค้า" : "บัญชีส่วนตัว"}
                  </span>
                </div>
              </div>

              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {analysis.isIncome ? "รับเข้าบัญชีธนาคาร" : "ตัดจากบัญชีธนาคาร"}
                </span>
                <div className="flex items-center gap-gutter-xs min-w-0">
                  <span
                    className="material-symbols-outlined text-body-md text-light-tertiary shrink-0"
                    aria-hidden="true"
                  >
                    account_balance
                  </span>
                  <span className="font-label text-label-lg text-light-on-surface truncate">
                    {analysis.bankLabel}
                  </span>
                </div>
              </div>
            </div>

            {isEditOpen ? (
              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      ยอดเงิน (บาท)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={analysis.amountThb}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value) || 0;
                        setAnalysis((prev) => ({
                          ...prev,
                          amountThb: v,
                          originalAmount: prev.originalCurrency === "THB" ? v : prev.originalAmount,
                        }));
                      }}
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-mono-md font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      รายรับ / รายจ่าย
                    </label>
                    <select
                      value={analysis.isIncome ? "income" : "expense"}
                      onChange={(e) =>
                        setAnalysis((prev) => ({
                          ...prev,
                          isIncome: e.target.value === "income",
                        }))
                      }
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-body-sm"
                    >
                      <option value="expense">รายจ่าย</option>
                      <option value="income">รายรับ</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      หมวดหมู่
                    </label>
                    <select
                      value={analysis.category}
                      onChange={(e) =>
                        setAnalysis((prev) => ({ ...prev, category: e.target.value }))
                      }
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-body-sm"
                    >
                      <option>ค่าวัตถุดิบ / ต้นทุนขาย (COGS)</option>
                      <option>ต้นทุนสินค้าและวัตถุดิบ</option>
                      <option>ค่าโฆษณาและการตลาดออนไลน์</option>
                      <option>ค่าโฆษณาและสาธารณูปโภค</option>
                      <option>ค่าอาหารและเครื่องดื่ม</option>
                      <option>ค่าอาหารและใช้จ่ายส่วนตัว</option>
                      <option>รายได้ค่าบริการ / ฟรีแลนซ์</option>
                      <option>รายได้หน้าร้าน</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      ประเภทสมุด
                    </label>
                    <select
                      value={analysis.scope}
                      onChange={(e) =>
                        setAnalysis((prev) => ({
                          ...prev,
                          scope: e.target.value as AccountScope,
                        }))
                      }
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-body-sm"
                    >
                      <option value="shop">บัญชีร้านค้า</option>
                      <option value="personal">บัญชีส่วนตัว</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-sm text-light-on-surface-variant">
                    บัญชีธนาคาร
                  </label>
                  <select
                    value={analysis.accountId}
                    onChange={(e) => {
                      const acc = state.accounts.find((a) => a.id === e.target.value);
                      if (acc) {
                        setAnalysis((prev) => ({
                          ...prev,
                          accountId: acc.id,
                          bankLabel: `${acc.bankName} ••${acc.last4}`,
                        }));
                      }
                    }}
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-body-sm"
                  >
                    {state.accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.bankName} ••{acc.last4}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : null}

            <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant/40">
              <button
                type="button"
                onClick={() => onNavigate("ledger")}
                className="font-label text-label-md text-light-secondary hover:underline"
              >
                ดูสมุดบัญชี
              </button>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setIsEditOpen((v) => !v)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-surface-container-low text-light-primary border border-light-outline-variant px-gutter-md py-gutter-sm rounded-full transition-colors duration-state-change ease-state-change hover:bg-light-surface-container active:scale-95 whitespace-nowrap"
                >
                  <span className="font-label text-label-lg">
                    {isEditOpen ? "ปิดตัวแก้ไข" : "แก้ไขหมวดหมู่"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleConfirmVoiceEntry}
                  className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm rounded-full shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-on-primary-container active:scale-95 whitespace-nowrap"
                >
                  <span className="font-label text-label-lg">ยืนยันลงบัญชี</span>
                </button>
              </div>
            </footer>
          </article>
        </div>
      ) : (
        /* PANEL 2: FREE IN-BROWSER BILL SCANNER & OCR ANALYSIS */
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter-md items-start">
          {/* Camera / Receipt Viewfinder Card */}
          <section className="w-full lg:col-span-6 bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-md text-light-on-surface">
                  สแกนใบเสร็จ / สลิปโอนเงิน
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  อ่านยอดเงิน วันที่ และภาษีมูลค่าเพิ่มฟรีบนเครื่อง (ไม่เสียค่า API)
                </p>
              </div>
              <span className="inline-flex items-center gap-gutter-xs bg-light-tertiary-container/20 text-light-tertiary px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {isScanningBill ? "hourglass_top" : "check_circle"}
                </span>
                <span className="font-label text-label-md">
                  {isScanningBill ? `กำลังอ่าน ${scanProgress}%` : "อ่านบิลสำเร็จ"}
                </span>
              </span>
            </div>

            {/* Scanned Receipt Preview Frame */}
            <div className="relative rounded-lg overflow-hidden bg-light-surface-container-low border border-light-outline-variant/50">
              <ResilientImage
                src={bill.previewImage}
                alt="ตัวอย่างใบเสร็จร้านค้าที่สแกนด้วยระบบ OCR"
                className="w-full h-56 object-cover"
                fallbackIcon="receipt_long"
                fallbackLabel={bill.merchant}
              />
              <div className="absolute bottom-gutter-sm left-gutter-sm right-gutter-sm bg-light-surface-container-lowest/95 rounded-md p-gutter-sm shadow-sm flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-xs min-w-0">
                  <span
                    className="material-symbols-outlined text-title-md text-light-primary shrink-0"
                    aria-hidden="true"
                  >
                    receipt_long
                  </span>
                  <span className="font-label text-label-md text-light-on-surface truncate">
                    {bill.merchant}
                  </span>
                </div>
                <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
                  {bill.dateLabel}
                </span>
              </div>
            </div>

            {/* Hidden file inputs for Camera & Gallery */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Camera & Gallery Actions */}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                disabled={isScanningBill}
                onClick={() => cameraInputRef.current?.click()}
                className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm rounded-full shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-on-primary-container active:scale-95 disabled:opacity-60 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  photo_camera
                </span>
                <span className="font-label text-label-lg">ถ่ายรูปบิล</span>
              </button>
              <button
                type="button"
                disabled={isScanningBill}
                onClick={() => galleryInputRef.current?.click()}
                className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-surface-container-low text-light-primary border border-light-outline-variant px-gutter-md py-gutter-sm rounded-full transition-colors duration-state-change ease-state-change hover:bg-light-surface-container active:scale-95 disabled:opacity-60 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  photo_library
                </span>
                <span className="font-label text-label-lg">อัลบั้มรูป</span>
              </button>
            </div>
          </section>

          {/* Extracted Bill Details Card */}
          <article className="w-full lg:col-span-6 bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/60 flex flex-col gap-gutter-md">
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-primary">
                  ข้อมูลที่สแกนได้
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  {bill.category}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <span className="font-headline text-headline-sm text-light-error tabular-nums">
                  -{formatThb(bill.totalThb)}
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  รวม VAT {formatThb(bill.vatAmount)}
                </p>
              </div>
            </header>

            <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
              {bill.items.length > 0 ? (
                bill.items.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="flex items-center justify-between gap-gutter-sm"
                  >
                    <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {item.name}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                      ฿{formatMoney(item.price)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {bill.title}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {formatThb(bill.totalThb)}
                  </span>
                </div>
              )}
            </div>

            {isEditingBill ? (
              <div className="bg-light-surface-container-low rounded-lg p-gutter-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-sm text-light-on-surface-variant">
                    ชื่อร้านค้า / รายการ
                  </label>
                  <input
                    type="text"
                    value={bill.merchant}
                    onChange={(e) =>
                      setBill((prev) => ({
                        ...prev,
                        merchant: e.target.value,
                        title: e.target.value,
                      }))
                    }
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-body-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      ยอดรวม (บาท)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={bill.totalThb}
                      onChange={(e) => {
                        const total = parseFloat(e.target.value) || 0;
                        setBill((prev) => ({
                          ...prev,
                          totalThb: total,
                          vatAmount: Number(((total * 7) / 107).toFixed(2)),
                        }));
                      }}
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-mono-md font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      หมวดหมู่
                    </label>
                    <select
                      value={bill.category}
                      onChange={(e) =>
                        setBill((prev) => ({ ...prev, category: e.target.value }))
                      }
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-body-sm"
                    >
                      <option>ต้นทุนสินค้าและวัตถุดิบ</option>
                      <option>ค่าโฆษณาและสาธารณูปโภค</option>
                      <option>ค่าอาหารและใช้จ่ายส่วนตัว</option>
                      <option>ค่าบรรจุภัณฑ์และอุปกรณ์ร้าน</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="bg-accent/15 border border-accent/40 rounded-lg p-gutter-sm flex items-start gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-md text-light-tertiary shrink-0"
                aria-hidden="true"
              >
                lightbulb
              </span>
              <p className="font-body text-body-sm text-light-on-surface text-pretty">
                {bill.tip}
              </p>
            </div>

            <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant/40">
              <button
                type="button"
                onClick={() => setIsEditingBill((v) => !v)}
                className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-surface-container-low text-light-primary border border-light-outline-variant px-gutter-md py-gutter-sm rounded-full hover:bg-light-surface-container whitespace-nowrap"
              >
                <span className="font-label text-label-lg">
                  {isEditingBill ? "เสร็จสิ้น" : "แก้ไขยอดบิล"}
                </span>
              </button>
              <button
                type="button"
                onClick={handleConfirmBillEntry}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm rounded-full shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-on-primary-container active:scale-95 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check
                </span>
                <span className="font-label text-label-lg">ยืนยันลงบัญชีจากบิล</span>
              </button>
            </footer>
          </article>
        </div>
      )}
    </div>
  );
}
