export type AppScreen =
  | "login"
  | "dashboard"
  | "accounts"
  | "record"
  | "ledger"
  | "transaction-detail"
  | "export-report"
  | "financial-planner"
  | "currency-settings"
  | "profile";

export type AccountScope = "shop" | "personal";
export type ScopeFilter = "all" | AccountScope;
export type CurrencyCode = "THB" | "USD" | "JPY" | "EUR" | "CNY";

export interface BankAccount {
  id: string;
  bankName: string;
  subtitle: string;
  last4: string;
  scope: AccountScope;
  currency: CurrencyCode;
  balance: number;
  note: string;
  icon: string;
  tone: "tertiary" | "secondary" | "primary" | "neutral";
}

export interface Transaction {
  id: string;
  title: string;
  subtitle: string;
  dateGroup: string;
  dateLabel: string;
  type: "income" | "expense";
  scope: AccountScope;
  category: string;
  accountId: string;
  accountLabel: string;
  amountThb: number;
  originalCurrency: CurrencyCode;
  originalAmount: number;
  source: "qr" | "scan" | "voice" | "cash" | "bank";
  icon: string;
  iconTone: "tertiary" | "primary" | "accent" | "secondary";
  vatAmount?: number;
  taxDeductible: boolean;
  taxInvoiceNo?: string;
  merchant?: string;
  receiptImage?: string;
  aiTip?: string;
  items?: Array<{ name: string; price: number }>;
}

export interface FinancialGoal {
  id: string;
  name: string;
  saved: number;
  target: number;
  monthly: number;
  subtitle: string;
  icon: string;
  tone: "primary" | "tertiary" | "secondary";
}

export interface ShopProfile {
  fullName: string;
  email: string;
  planName: string;
  shopName: string;
  taxId: string;
  businessType: string;
  notifyBudgetAlert: boolean;
  notifyDailySummary: boolean;
  autoCloudBackup: boolean;
}

export interface ExchangeRates {
  USD: number;
  JPY: number;
  EUR: number;
  CNY: number;
}

export interface MeeTungState {
  isAuthenticated: boolean;
  baseCurrency: "THB" | "USD" | "SGD";
  rateMode: "auto" | "custom";
  ratesUpdatedAt: string;
  rates: ExchangeRates;
  accounts: BankAccount[];
  transactions: Transaction[];
  goals: FinancialGoal[];
  profile: ShopProfile;
}
