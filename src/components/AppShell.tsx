import React from "react";
import { AppScreen } from "../types";
import { MASCOT_AVATAR_URL } from "../data/seed";
import { useMeeTung } from "../context/MeeTungContext";
import { ResilientImage } from "./ResilientImage";

interface AppShellProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  headerVariant?: "brand" | "contextual";
  contextualTitle?: string;
  contextualSubtitle?: string;
  contextualBackTo?: AppScreen;
  contextualBackLabel?: string;
  contextualRight?: React.ReactNode;
  activeNav?: "dashboard" | "accounts" | "record" | "ledger" | "profile";
  hideBottomNav?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: "dashboard" | "accounts" | "record" | "ledger" | "profile";
  label: string;
  icon: string;
  screen: AppScreen;
}> = [
  { id: "dashboard", label: "ภาพรวม", icon: "pie_chart", screen: "dashboard" },
  { id: "accounts", label: "บัญชี", icon: "account_balance_wallet", screen: "accounts" },
  { id: "record", label: "บันทึก AI", icon: "mic", screen: "record" },
  { id: "ledger", label: "รายการ", icon: "receipt_long", screen: "ledger" },
  { id: "profile", label: "โปรไฟล์", icon: "person", screen: "profile" },
];

export function AppShell({
  currentScreen,
  onNavigate,
  headerVariant = "brand",
  contextualTitle,
  contextualSubtitle,
  contextualBackTo = "dashboard",
  contextualBackLabel = "ย้อนกลับ",
  contextualRight,
  activeNav = "dashboard",
  hideBottomNav = false,
  children,
}: AppShellProps) {
  const { state, toastMessage } = useMeeTung();

  return (
    <div className="min-h-screen w-full bg-light-background text-light-on-background flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail (for 1024px+ viewports so desktop never feels trapped in a narrow strip) */}
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:justify-between bg-light-surface-container-lowest border-r border-light-outline-variant/40 p-gutter-lg sticky top-0 h-screen">
        <div className="flex flex-col gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-lg p-1"
          >
            <ResilientImage
              src={MASCOT_AVATAR_URL}
              alt="น้องมีตังค์ ผู้ช่วยบัญชี"
              className="w-11 h-11 rounded-full object-cover border-2 border-light-primary-container shadow-sm shrink-0"
              fallbackIcon="savings"
              fallbackLabel=""
            />
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-headline-sm text-light-on-surface leading-none">
                มีตังค์
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant truncate">
                ผู้ช่วยบัญชีมืออาชีพ
              </span>
            </div>
          </button>

          <nav aria-label="เมนูหลักเดสก์ท็อป" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.screen)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full text-left transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-light-primary-container/30 text-light-primary font-semibold"
                      : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary"
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-title-lg"
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-light-outline-variant/40 pt-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant px-gutter-md">
              เครื่องมือเพิ่มเติม
            </span>
            <button
              type="button"
              onClick={() => onNavigate("financial-planner")}
              aria-current={currentScreen === "financial-planner" ? "page" : undefined}
              className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full text-left transition-colors whitespace-nowrap shrink-0 ${
                currentScreen === "financial-planner"
                  ? "bg-accent/20 text-light-on-surface font-semibold"
                  : "text-light-on-surface-variant hover:bg-light-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-title-md text-light-tertiary" aria-hidden="true">
                auto_awesome
              </span>
              <span className="font-label text-label-md">วางแผนการเงิน AI</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("export-report")}
              aria-current={currentScreen === "export-report" ? "page" : undefined}
              className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full text-left transition-colors whitespace-nowrap shrink-0 ${
                currentScreen === "export-report"
                  ? "bg-light-primary-container/25 text-light-primary font-semibold"
                  : "text-light-on-surface-variant hover:bg-light-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-title-md text-light-secondary" aria-hidden="true">
                summarize
              </span>
              <span className="font-label text-label-md">ส่งออกรายงานบัญชี</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("currency-settings")}
              aria-current={currentScreen === "currency-settings" ? "page" : undefined}
              className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full text-left transition-colors whitespace-nowrap shrink-0 ${
                currentScreen === "currency-settings"
                  ? "bg-light-primary-container/25 text-light-primary font-semibold"
                  : "text-light-on-surface-variant hover:bg-light-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                currency_exchange
              </span>
              <span className="font-label text-label-md">ตั้งค่าเรทเงิน</span>
            </button>
          </div>
        </div>

        <div className="bg-light-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant/40 flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface truncate">
              {state.profile.shopName}
            </span>
            <span className="font-label text-label-sm text-light-tertiary whitespace-nowrap">
              {state.profile.planName}
            </span>
          </div>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            1 USD = ฿{state.rates.USD.toFixed(2)}
          </span>
        </div>
      </aside>

      {/* Main Column (faithful mobile Stitch layout on <lg, spacious multi-column canvas on lg+) */}
      <div className="flex-1 min-h-screen w-full max-w-md lg:max-w-5xl mx-auto bg-light-surface lg:bg-light-background flex flex-col justify-between">
        {/* Sticky Top App Header */}
        {headerVariant === "brand" ? (
          <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/40 px-page-margin lg:px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm lg:hidden">
              <ResilientImage
                src={MASCOT_AVATAR_URL}
                alt="น้องมีตังค์ ผู้ช่วยบัญชี"
                className="w-10 h-10 rounded-full object-cover border-2 border-light-primary-container shadow-sm"
                fallbackIcon="savings"
                fallbackLabel=""
              />
              <div className="flex flex-col">
                <span className="font-headline text-headline-sm text-light-on-surface leading-none">
                  มีตังค์
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  ผู้ช่วยบัญชีมืออาชีพ
                </span>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                {NAV_ITEMS.find((n) => n.id === activeNav)?.label || "ภาพรวม"}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate("currency-settings")}
              className="flex items-center gap-gutter-xs bg-light-surface-container-low px-gutter-sm py-gutter-xs rounded-full border border-light-outline-variant/50 hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">
                currency_exchange
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                1 USD = ฿{state.rates.USD.toFixed(2)}
              </span>
            </button>
          </header>
        ) : (
          <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/40 px-page-margin lg:px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <button
                type="button"
                onClick={() => onNavigate(contextualBackTo)}
                aria-label={contextualBackLabel}
                className="inline-flex items-center justify-center w-10 h-10 min-w-[40px] rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/50 hover:bg-light-surface-container transition-colors duration-state-change ease-state-change shrink-0"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  arrow_back
                </span>
              </button>
              <div className="flex flex-col min-w-0">
                <h1 className="font-headline text-headline-sm text-light-on-surface leading-tight truncate">
                  {contextualTitle}
                </h1>
                {contextualSubtitle ? (
                  <span className="font-label text-label-md text-light-on-surface-variant truncate">
                    {contextualSubtitle}
                  </span>
                ) : null}
              </div>
            </div>
            {contextualRight ? <div className="shrink-0">{contextualRight}</div> : null}
          </header>
        )}

        {/* Screen Content */}
        <main className="flex-1 px-page-margin lg:px-gutter-lg pt-gutter-md pb-24 lg:pb-gutter-xl flex flex-col gap-gutter-md">
          {children}
        </main>

        {/* Sticky Bottom App Navigation Shell (Mobile/Tablet) */}
        {!hideBottomNav ? (
          <nav
            aria-label="เมนูหลัก"
            className="lg:hidden sticky bottom-0 z-20 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant/40 px-gutter-sm py-gutter-xs grid grid-cols-5 items-center"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.screen)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs min-h-[44px] transition-colors ${
                    isActive
                      ? "text-light-primary"
                      : "text-light-on-surface-variant hover:text-light-primary"
                  }`}
                >
                  {isActive ? (
                    <span className="w-12 h-8 rounded-full bg-light-primary-container/30 flex items-center justify-center">
                      <span
                        className="material-symbols-outlined text-title-lg text-light-primary"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                    </span>
                  ) : (
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {item.icon}
                    </span>
                  )}
                  <span className="font-label text-label-md whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        ) : null}
      </div>

      {/* Confirmation Toast */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-sm rounded-full shadow-md flex items-center gap-gutter-xs whitespace-nowrap max-w-[90vw]"
        >
          <span
            className="material-symbols-outlined text-title-md text-light-tertiary-container shrink-0"
            aria-hidden="true"
          >
            check_circle
          </span>
          <span className="font-label text-label-lg truncate">{toastMessage}</span>
        </div>
      ) : null}
    </div>
  );
}
