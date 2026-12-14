import { CurrencyCode } from "../types";

export function formatMoney(amount: number, decimals = 2): string {
  return Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatThb(amount: number, decimals = 2): string {
  return `฿${formatMoney(amount, decimals)}`;
}

export function formatSignedThb(amount: number, isIncome: boolean, decimals = 2): string {
  const prefix = isIncome ? "+" : "-";
  return `${prefix}฿${formatMoney(amount, decimals)}`;
}

export function currencySymbol(code: CurrencyCode): string {
  switch (code) {
    case "USD":
      return "$";
    case "JPY":
      return "¥";
    case "EUR":
      return "€";
    case "CNY":
      return "¥";
    default:
      return "฿";
  }
}
