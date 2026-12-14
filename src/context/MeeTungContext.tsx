import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  AccountScope,
  BankAccount,
  CurrencyCode,
  ExchangeRates,
  FinancialGoal,
  MeeTungState,
  ShopProfile,
  Transaction,
} from "../types";
import { INITIAL_MEETUNG_STATE } from "../data/seed";

const STORAGE_KEY = "meetung_app_state_v1";

interface MeeTungContextValue {
  state: MeeTungState;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  login: (email?: string) => void;
  logout: () => void;
  addAccount: (input: {
    bankName: string;
    last4: string;
    scope: AccountScope;
    currency: CurrencyCode;
    balance: number;
  }) => void;
  addTransaction: (tx: Omit<Transaction, "id">) => Transaction;
  updateTransaction: (
    id: string,
    updates: Partial<Pick<Transaction, "category" | "scope" | "accountId" | "accountLabel">>
  ) => void;
  deleteTransaction: (id: string) => void;
  addGoal: (input: { name: string; target: number; monthly: number }) => void;
  contributeGoal: (id: string, amount: number) => void;
  updateRatesSettings: (settings: {
    baseCurrency: "THB" | "USD" | "SGD";
    rateMode: "auto" | "custom";
    rates: ExchangeRates;
    ratesUpdatedAt?: string;
  }) => void;
  refreshRates: () => void;
  updateProfile: (updates: Partial<ShopProfile>) => void;
  convertToThb: (amount: number, currency: CurrencyCode) => number;
}

const MeeTungContext = createContext<MeeTungContextValue | null>(null);

function loadState(): MeeTungState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_MEETUNG_STATE;
    const parsed = JSON.parse(raw) as Partial<MeeTungState>;
    const mergedProfile = { ...INITIAL_MEETUNG_STATE.profile, ...(parsed.profile || {}) };
    if (mergedProfile.planName === "แพ็กเกจ Pro") {
      mergedProfile.planName = "ใช้งานฟรี 100%";
    }
    return {
      ...INITIAL_MEETUNG_STATE,
      ...parsed,
      rates: { ...INITIAL_MEETUNG_STATE.rates, ...(parsed.rates || {}) },
      profile: mergedProfile,
    };
  } catch {
    return INITIAL_MEETUNG_STATE;
  }
}

export function MeeTungProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MeeTungState>(loadState);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const convertToThb = useCallback(
    (amount: number, currency: CurrencyCode, customRates?: ExchangeRates): number => {
      const rates = customRates || state.rates;
      if (currency === "THB") return amount;
      const rate = rates[currency] ?? 1;
      return amount * rate;
    },
    [state.rates]
  );

  const login = useCallback((email?: string) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      profile: email ? { ...prev.profile, email } : prev.profile,
    }));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  }, []);

  const addAccount = useCallback(
    (input: {
      bankName: string;
      last4: string;
      scope: AccountScope;
      currency: CurrencyCode;
      balance: number;
    }) => {
      const newAcc: BankAccount = {
        id: `acc-${Date.now()}`,
        bankName: input.bankName,
        subtitle: "บัญชีเพิ่มใหม่",
        last4: input.last4 || "0000",
        scope: input.scope,
        currency: input.currency,
        balance: input.balance,
        note: `สกุลเงิน ${input.currency}`,
        icon: input.bankName.includes("เงินสด") ? "payments" : "account_balance",
        tone: input.scope === "shop" ? "tertiary" : "secondary",
      };
      setState((prev) => ({
        ...prev,
        accounts: [newAcc, ...prev.accounts],
      }));
    },
    []
  );

  const addTransaction = useCallback((txInput: Omit<Transaction, "id">): Transaction => {
    const newTx: Transaction = {
      ...txInput,
      id: `tx-${Date.now()}`,
    };
    setState((prev) => {
      const nextAccounts = prev.accounts.map((acc) => {
        if (acc.id !== newTx.accountId) return acc;
        const deltaInAccCurrency =
          acc.currency === newTx.originalCurrency
            ? newTx.originalAmount
            : acc.currency === "THB"
            ? newTx.amountThb
            : newTx.amountThb / (prev.rates[acc.currency] || 1);
        return {
          ...acc,
          balance:
            newTx.type === "income"
              ? acc.balance + deltaInAccCurrency
              : Math.max(0, acc.balance - deltaInAccCurrency),
        };
      });
      return {
        ...prev,
        accounts: nextAccounts,
        transactions: [newTx, ...prev.transactions],
      };
    });
    return newTx;
  }, []);

  const updateTransaction = useCallback(
    (
      id: string,
      updates: Partial<Pick<Transaction, "category" | "scope" | "accountId" | "accountLabel">>
    ) => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      }));
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.transactions.find((t) => t.id === id);
      if (!target) return prev;
      const nextAccounts = prev.accounts.map((acc) => {
        if (acc.id !== target.accountId) return acc;
        const deltaInAccCurrency =
          acc.currency === target.originalCurrency
            ? target.originalAmount
            : acc.currency === "THB"
            ? target.amountThb
            : target.amountThb / (prev.rates[acc.currency] || 1);
        return {
          ...acc,
          balance:
            target.type === "income"
              ? Math.max(0, acc.balance - deltaInAccCurrency)
              : acc.balance + deltaInAccCurrency,
        };
      });
      return {
        ...prev,
        accounts: nextAccounts,
        transactions: prev.transactions.filter((t) => t.id !== id),
      };
    });
  }, []);

  const addGoal = useCallback((input: { name: string; target: number; monthly: number }) => {
    const months = Math.max(1, Math.ceil(input.target / input.monthly));
    const newGoal: FinancialGoal = {
      id: `goal-${Date.now()}`,
      name: input.name,
      saved: 0,
      target: input.target,
      monthly: input.monthly,
      subtitle: `เก็บเดือนละ ฿${Math.round(input.monthly).toLocaleString("en-US")} • อีก ${months} เดือนครบ`,
      icon: "savings",
      tone: "primary",
    };
    setState((prev) => ({
      ...prev,
      goals: [...prev.goals, newGoal],
    }));
  }, []);

  const contributeGoal = useCallback((id: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== id) return g;
        const saved = Math.min(g.target, g.saved + amount);
        return { ...g, saved };
      }),
    }));
  }, []);

  const updateRatesSettings = useCallback(
    (settings: {
      baseCurrency: "THB" | "USD" | "SGD";
      rateMode: "auto" | "custom";
      rates: ExchangeRates;
      ratesUpdatedAt?: string;
    }) => {
      setState((prev) => ({
        ...prev,
        baseCurrency: settings.baseCurrency,
        rateMode: settings.rateMode,
        rates: settings.rates,
        ratesUpdatedAt: settings.ratesUpdatedAt || prev.ratesUpdatedAt,
      }));
    },
    []
  );

  const refreshRates = useCallback(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    setState((prev) => ({
      ...prev,
      ratesUpdatedAt: `14 ธ.ค. 69 • ${hh}:${mm} น.`,
    }));
  }, []);

  const updateProfile = useCallback((updates: Partial<ShopProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
  }, []);

  return (
    <MeeTungContext.Provider
      value={{
        state,
        toastMessage,
        showToast,
        login,
        logout,
        addAccount,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addGoal,
        contributeGoal,
        updateRatesSettings,
        refreshRates,
        updateProfile,
        convertToThb,
      }}
    >
      {children}
    </MeeTungContext.Provider>
  );
}

export function useMeeTung() {
  const ctx = useContext(MeeTungContext);
  if (!ctx) {
    throw new Error("useMeeTung must be used within MeeTungProvider");
  }
  return ctx;
}
