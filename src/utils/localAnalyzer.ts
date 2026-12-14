import { AccountScope, BankAccount, CurrencyCode, ExchangeRates, FinancialGoal } from "../types";

export interface LocalVoiceAnalysis {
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

export interface LocalReceiptAnalysis {
  merchant: string;
  dateLabel: string;
  category: string;
  title: string;
  totalThb: number;
  vatAmount: number;
  taxInvoiceNo: string;
  scope: AccountScope;
  items: Array<{ name: string; price: number }>;
  tip: string;
}

const INCOME_KEYWORDS = [
  "รับเงิน",
  "ลูกค้าโอน",
  "ขาย",
  "ยอดขาย",
  "รายได้",
  "เงินเดือน",
  "รับโอน",
  "ปันผล",
  "โบนัส",
  "ค่าจ้าง",
  "รับค่า",
  "โอนเข้า",
];

const SHOP_KEYWORDS = [
  "ร้าน",
  "เมล็ดกาแฟ",
  "กาแฟ",
  "นมสด",
  "ไซรัป",
  "แก้ว",
  "วัตถุดิบ",
  "สต็อก",
  "สินค้า",
  "โฆษณา",
  "facebook",
  "tiktok",
  "google ads",
  "ลูกค้า",
  "ออกแบบ",
  "โลโก้",
  "ฟรีแลนซ์",
  "ค่าเช่าร้าน",
  "ค่าไฟร้าน",
  "อุปกรณ์ร้าน",
  "บรรจุภัณฑ์",
  "หน้าร้าน",
];

const PERSONAL_KEYWORDS = [
  "ส่วนตัว",
  "ข้าว",
  "กลางวัน",
  "มื้อเย็น",
  "มื้อเช้า",
  "กับเพื่อน",
  "ดูหนัง",
  "ท่องเที่ยว",
  "เสื้อผ้า",
  "ของใช้ส่วนตัว",
  "ครอบครัว",
  "ชานม",
  "ก๋วยเตี๋ยว",
  "เดินทาง",
  "bts",
  "mrt",
  "grab",
];

export function analyzeVoiceTranscriptLocally(
  rawText: string,
  rates: ExchangeRates,
  accounts: BankAccount[]
): LocalVoiceAnalysis {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  // 1. Detect currency
  let originalCurrency: CurrencyCode = "THB";
  if (/(\$|usd|ดอลลาร์|ดอลล่า|เหรียญ)/i.test(text)) {
    originalCurrency = "USD";
  } else if (/(¥|jpy|เยน)/i.test(text)) {
    originalCurrency = "JPY";
  } else if (/(€|eur|ยูโร)/i.test(text)) {
    originalCurrency = "EUR";
  } else if (/(cny|rmb|หยวน)/i.test(text)) {
    originalCurrency = "CNY";
  }

  // 2. Extract numeric amount (supports commas and decimals, ignores 4-digit account suffixes after •)
  const sanitized = text.replace(/[•*]{2,}\d+/g, "");
  const numberMatches = sanitized.match(/\d{1,3}(?:,\d{3})*(?:\.\d+)?|\d+(?:\.\d+)?/g);
  const parsedAmount = numberMatches
    ? parseFloat(numberMatches[0].replace(/,/g, ""))
    : 0;
  const originalAmount = Number.isFinite(parsedAmount) ? parsedAmount : 0;

  const rate =
    originalCurrency === "THB" ? 1 : rates[originalCurrency] ?? 1;
  const amountThb = Number((originalAmount * rate).toFixed(2));

  const fxNote =
    originalCurrency !== "THB"
      ? `${originalCurrency === "USD" ? "$" : originalCurrency === "EUR" ? "€" : "¥"}${originalAmount.toFixed(
          2
        )} ${originalCurrency} (เรท ${rate.toFixed(originalCurrency === "JPY" ? 3 : 2)})`
      : "";

  // 3. Income vs Expense
  const isIncome = INCOME_KEYWORDS.some((kw) => lower.includes(kw));

  // 4. Shop vs Personal scope
  const hasShop = SHOP_KEYWORDS.some((kw) => lower.includes(kw));
  const hasPersonal = PERSONAL_KEYWORDS.some((kw) => lower.includes(kw));
  const scope: AccountScope = hasPersonal && !hasShop ? "personal" : "shop";

  // 5. Category & Title
  let category = isIncome ? "รายได้หน้าร้าน" : "ต้นทุนสินค้าและวัตถุดิบ";
  let taxDeductible = !isIncome && scope === "shop";
  let tip = "";

  if (isIncome) {
    if (/(ออกแบบ|โลโก้|ฟรีแลนซ์|บริการ|ค่าจ้าง)/i.test(lower)) {
      category = "รายได้ค่าบริการ / ฟรีแลนซ์";
      tip = "บันทึกเป็นรายรับเรียบร้อย! อย่าลืมกันเงิน 5% ไว้สำหรับสำรองภาษีปลายปีนะคะ";
    } else if (scope === "personal") {
      category = "เงินเดือน / รายรับส่วนตัว";
      tip = "บันทึกรายรับส่วนตัวแยกจากยอดขายร้านเรียบร้อย แนะนำแบ่งออมอย่างน้อย 20% ค่ะ";
    } else {
      category = "รายได้หน้าร้าน";
      tip = "ยอดขายหน้าร้านบันทึกเข้าระบบแล้วค่ะ แนะนำกันกำไร 10–15% เข้ากองทุนสำรองร้านนะคะ";
    }
  } else {
    if (/(โฆษณา|facebook|tiktok|ads|การตลาด|โปรโมท)/i.test(lower)) {
      category = "ค่าโฆษณาและการตลาดออนไลน์";
      taxDeductible = true;
      tip =
        originalCurrency !== "THB"
          ? `แปลงสกุลเงิน ${originalCurrency} เป็นบาทให้อัตโนมัติ และจัดเข้าหมวดค่าการตลาดร้านค้าค่ะ`
          : "ค่าโฆษณาของร้านสามารถเก็บใบเสร็จเพื่อนำไปหักค่าใช้จ่ายทางภาษีได้ค่ะ";
    } else if (/(กาแฟ|เมล็ด|นม|วัตถุดิบ|แก้ว|สต็อก|สินค้า|น้ำตาล|ไซรัป)/i.test(lower)) {
      category = "ค่าวัตถุดิบ / ต้นทุนขาย (COGS)";
      taxDeductible = true;
      tip = "รายการนี้เป็นต้นทุนสินค้าของร้านค้า สามารถนำไปหักค่าใช้จ่ายทางภาษีได้ค่ะ";
    } else if (/(ค่าไฟ|ค่าน้ำ|ค่าเช่า|อินเทอร์เน็ต|เน็ต|โทรศัพท์)/i.test(lower)) {
      category = "ค่าโฆษณาและสาธารณูปโภค";
      taxDeductible = scope === "shop";
      tip =
        scope === "shop"
          ? "ค่าสาธารณูปโภคหน้าร้านสามารถนำบิลไปหักค่าใช้จ่ายกิจการได้ค่ะ"
          : "บันทึกเป็นค่าใช้จ่ายส่วนตัวเรียบร้อย แยกจากงบร้านค้าให้ชัดเจนแล้วค่ะ";
    } else if (/(ข้าว|อาหาร|กิน|กาแฟกินเอง|ชานม|ก๋วยเตี๋ยว|ขนม)/i.test(lower)) {
      category = "ค่าอาหารและเครื่องดื่ม";
      taxDeductible = false;
      tip = "เป็นรายจ่ายส่วนตัว แยกออกจากบัญชีร้านค้าให้เรียบร้อยแล้วค่ะ";
    } else if (scope === "personal") {
      category = "ค่าอาหารและใช้จ่ายส่วนตัว";
      taxDeductible = false;
      tip = "แยกรายจ่ายส่วนตัวออกจากบัญชีร้านให้แล้ว เพื่อไม่ให้ปนกับต้นทุนกิจการค่ะ";
    } else {
      category = "ต้นทุนสินค้าและวัตถุดิบ";
      taxDeductible = true;
      tip = "จัดเข้าหมวดค่าใช้จ่ายร้านค้าเรียบร้อย อย่าลืมเก็บใบเสร็จไว้ยื่นภาษีนะคะ";
    }
  }

  // Clean concise title from user's sentence
  let title = text
    .replace(/["“”]/g, "")
    .replace(/(จ่ายผ่าน|โอนเข้า|เข้าบัญชี|ผ่านบัตร|จ่ายเงินสด|ด้วยเงินสด).*/g, "")
    .replace(/\d{1,3}(?:,\d{3})*(?:\.\d+)?\s*(บาท|฿|ดอลลาร์|usd|เยน|jpy|ยูโร|eur|หยวน|cny)?/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!title || title.length < 2) {
    title = category;
  }

  // 6. Match bank account
  let matchedAcc: BankAccount | undefined;
  if (/(กสิกร|kbank|k-bank)/i.test(lower)) {
    matchedAcc = accounts.find((a) => a.bankName.includes("กสิกร") || a.bankName.toLowerCase().includes("kbank"));
  } else if (/(ไทยพาณิชย์|scb)/i.test(lower)) {
    matchedAcc = accounts.find((a) => a.bankName.includes("ไทยพาณิชย์") || a.bankName.toLowerCase().includes("scb"));
  } else if (/(กรุงไทย|ktb)/i.test(lower)) {
    matchedAcc = accounts.find((a) => a.bankName.includes("กรุงไทย"));
  } else if (/(wise|ดอลลาร์|usd|ต่างประเทศ|บัตรเครดิต)/i.test(lower)) {
    matchedAcc = accounts.find((a) => a.bankName.toLowerCase().includes("wise") || a.currency !== "THB");
  }

  let bankLabel = "";
  if (/(เงินสด|cash)/i.test(lower)) {
    const fallback = accounts.find((a) => a.scope === scope) || accounts[0];
    matchedAcc = matchedAcc || fallback;
    bankLabel = "กระเป๋าเงินสด";
  } else {
    matchedAcc = matchedAcc || accounts.find((a) => a.scope === scope) || accounts[0];
    bankLabel = matchedAcc ? `${matchedAcc.bankName.split(" ")[0]} ••${matchedAcc.last4}` : "เงินสด";
  }

  return {
    title,
    category,
    amountThb,
    originalCurrency,
    originalAmount,
    isIncome,
    fxNote,
    tip,
    scope,
    bankLabel,
    accountId: matchedAcc?.id || "acc-kbank",
    taxDeductible,
  };
}

export function parseReceiptTextLocally(ocrText: string): LocalReceiptAnalysis {
  const lines = ocrText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 1);

  const merchant =
    lines.find((l) => /(บริษัท|บจก\.|หจก\.|ร้าน|co\.|ltd|coffee|cafe|supply|mart|7-eleven|makro|lotus)/i.test(l)) ||
    lines[0] ||
    "ใบเสร็จร้านค้า";

  // Find total amount (prefer line with total/สุทธิ/รวมเงิน, otherwise largest sensible number)
  let totalThb = 0;
  const totalLine = lines.find((l) => /(total|grand|สุทธิ|ยอดรวม|รวมทั้งสิ้น|รวมเงิน|amount)/i.test(l));
  const extractNumbers = (str: string) =>
    (str.match(/\d{1,3}(?:,\d{3})*(?:\.\d{2})|\d+\.\d{2}|\d{2,6}/g) || [])
      .map((n) => parseFloat(n.replace(/,/g, "")))
      .filter((n) => Number.isFinite(n) && n > 0 && n < 10_000_000);

  if (totalLine) {
    const nums = extractNumbers(totalLine);
    if (nums.length > 0) {
      totalThb = Math.max(...nums);
    }
  }
  if (!totalThb) {
    const allNums = lines.flatMap(extractNumbers);
    if (allNums.length > 0) {
      totalThb = Math.max(...allNums);
    }
  }

  // VAT line or 7% estimate if VAT mentioned
  let vatAmount = 0;
  const vatLine = lines.find((l) => /(vat|ภาษีมูลค่าเพิ่ม)/i.test(l));
  if (vatLine) {
    const nums = extractNumbers(vatLine);
    vatAmount = nums.length > 0 ? nums[nums.length - 1] : Number(((totalThb * 7) / 107).toFixed(2));
  } else if (totalThb > 0) {
    vatAmount = Number(((totalThb * 7) / 107).toFixed(2));
  }

  // Invoice number
  const invMatch = ocrText.match(/(?:INV|TAX|REC|NO\.?|เลขที่)[\s:#-]*([A-Z0-9-]{4,20})/i);
  const taxInvoiceNo = invMatch ? invMatch[1] : "";

  // Date
  const dateMatch = ocrText.match(/\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/);
  const dateLabel = dateMatch ? dateMatch[0] : "14 ธ.ค. 69";

  // Extract up to 4 item lines that have a name + price
  const items: Array<{ name: string; price: number }> = [];
  for (const line of lines) {
    if (/(total|vat|สุทธิ|รวม|ภาษี|ทอน|รับเงิน|change|cash)/i.test(line)) continue;
    const m = line.match(/^(.{3,40}?)\s+(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)$/);
    if (m) {
      const price = parseFloat(m[2].replace(/,/g, ""));
      if (price > 0 && price <= (totalThb || Infinity)) {
        items.push({ name: m[1].trim(), price });
      }
    }
    if (items.length >= 4) break;
  }

  const lower = ocrText.toLowerCase();
  const isPersonal = /(restaurant|food|ก๋วยเตี๋ยว|ข้าว|cinema|movie)/i.test(lower);
  const scope: AccountScope = isPersonal ? "personal" : "shop";
  const category = isPersonal
    ? "ค่าอาหารและใช้จ่ายส่วนตัว"
    : /(ads|facebook|electric|water|ไฟฟ้า|ประปา)/i.test(lower)
    ? "ค่าโฆษณาและสาธารณูปโภค"
    : "ต้นทุนสินค้าและวัตถุดิบ";

  return {
    merchant: merchant.slice(0, 48),
    dateLabel,
    category,
    title: items[0]?.name || merchant.slice(0, 40),
    totalThb: Number(totalThb.toFixed(2)),
    vatAmount: Number(vatAmount.toFixed(2)),
    taxInvoiceNo,
    scope,
    items,
    tip:
      totalThb > 0
        ? "สแกนบิลฟรีบนเครื่องเรียบร้อยแล้วค่ะ สามารถตรวจสอบหรือแก้ไขยอดเงินด้านล่างก่อนกดยืนยันได้เลยนะคะ"
        : "อ่านข้อความจากภาพไม่ชัดเจน คุณสามารถพิมพ์ชื่อร้านและยอดเงินแก้ไขด้านล่างแล้วลงบัญชีได้ทันทีค่ะ",
  };
}

export function generateFinancialAdviceLocally(params: {
  scope: "all" | "shop" | "personal";
  income: number;
  expense: number;
  cogs: number;
  ads: number;
  goals: FinancialGoal[];
  tipIndex: number;
}): string {
  const { scope, income, expense, cogs, ads, goals, tipIndex } = params;
  const net = Math.max(0, income - expense);
  const taxReserve = Math.round(income * 0.05);
  const cogsPct = income > 0 ? Math.round((cogs / income) * 100) : 0;
  const adsPct = Math.round((ads / 14000) * 100);
  const closestGoal = goals
    .filter((g) => g.saved < g.target)
    .sort((a, b) => a.target - a.saved - (b.target - b.saved))[0];

  const tips: string[] = [
    `น้องมีตังค์วิเคราะห์ฟรี: เดือนนี้มีเงินเหลือสุทธิ ฿${net.toLocaleString(
      "en-US"
    )} แนะนำกัน ฿${taxReserve.toLocaleString(
      "en-US"
    )} (5% ของรายรับ) เข้าบัญชีสำรองภาษีไว้ก่อน เพื่อลดภาระปลายปีค่ะ`,
    adsPct >= 85
      ? `งบค่าโฆษณาและสาธารณูปโภคใช้ไปแล้ว ${adsPct}% ใกล้เต็มงบแล้วนะคะ แนะนำชะลอแคมเปญที่ต้นทุนต่อออเดอร์สูงและเน้นลูกค้าประจำหน้าร้านค่ะ`
      : `ต้นทุนสินค้าอยู่ที่ ${cogsPct}% ของรายรับ ถือว่าคุมต้นทุนได้ดีมาก สามารถแบ่งกำไร 15% เติมกองทุนสำรองหมุนเวียนได้เลยค่ะ`,
    closestGoal
      ? `เป้าหมาย "${closestGoal.name}" เหลืออีกเพียง ฿${(
          closestGoal.target - closestGoal.saved
        ).toLocaleString("en-US")} ก็จะครบเป้าแล้ว ลองโอนสมทบจากกำไรสัปดาห์นี้ได้เลยค่ะ`
      : `ยินดีด้วยค่ะ! คุณออมครบทุกเป้าหมายการเงินแล้ว ลองตั้งเป้าหมายขยายร้านหรือกองทุนระยะยาวเพิ่มได้เลยค่ะ`,
    scope === "personal"
      ? `แผนส่วนตัว: แนะนำใช้สูตรออมก่อนใช้ โดยโอนเงินเข้าบัญชีออมทรัพย์อัตโนมัติทุกวันที่ 1 ของเดือน จะช่วยให้ถึงเป้าหมายไวขึ้นค่ะ`
      : `แผนร้านค้า: การแยกบัญชีร้านกับส่วนตัวชัดเจนช่วยให้ยื่นภาษี ภ.พ.30 และคำนวณกำไรจริงได้แม่นยำ 100% ค่ะ`,
  ];

  return tips[tipIndex % tips.length];
}
