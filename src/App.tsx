/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { AppScreen } from "./types";
import { MeeTungProvider, useMeeTung } from "./context/MeeTungContext";
import { AppShell } from "./components/AppShell";
import { LoginScreen } from "./screens/LoginScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { BankAccountsScreen } from "./screens/BankAccountsScreen";
import { VoiceAndBillScanScreen } from "./screens/VoiceAndBillScanScreen";
import { LedgerAndTaxScreen } from "./screens/LedgerAndTaxScreen";
import { TransactionDetailScreen } from "./screens/TransactionDetailScreen";
import { ExportReportScreen } from "./screens/ExportReportScreen";
import { FinancialPlannerScreen } from "./screens/FinancialPlannerScreen";
import { CurrencySettingsScreen } from "./screens/CurrencySettingsScreen";
import { ProfileSettingsScreen } from "./screens/ProfileSettingsScreen";

function MeeTungRouter() {
  const { state, refreshRates, showToast } = useMeeTung();
  const [screen, setScreen] = useState<AppScreen>("dashboard");
  const [recordMode, setRecordMode] = useState<"voice" | "scan">("voice");
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);

  if (!state.isAuthenticated) {
    return <LoginScreen />;
  }

  const handleOpenRecordMode = (mode: "voice" | "scan") => {
    setRecordMode(mode);
    setScreen("record");
  };

  const handleOpenTransaction = (txId: string) => {
    setSelectedTxId(txId);
    setScreen("transaction-detail");
  };

  const selectedTx = state.transactions.find((t) => t.id === selectedTxId);

  const shellConfig = (() => {
    switch (screen) {
      case "accounts":
        return {
          headerVariant: "brand" as const,
          activeNav: "accounts" as const,
        };
      case "record":
        return {
          headerVariant: "brand" as const,
          activeNav: "record" as const,
        };
      case "ledger":
        return {
          headerVariant: "brand" as const,
          activeNav: "ledger" as const,
        };
      case "profile":
        return {
          headerVariant: "brand" as const,
          activeNav: "profile" as const,
        };
      case "transaction-detail":
        return {
          headerVariant: "contextual" as const,
          contextualTitle: "รายละเอียดรายการ",
          contextualSubtitle: "ตรวจสอบและแก้ไขใบเสร็จ",
          contextualBackTo: "ledger" as AppScreen,
          contextualBackLabel: "กลับไปหน้าสมุดบัญชี",
          contextualRight: selectedTx?.taxDeductible ? (
            <span className="inline-flex items-center gap-gutter-xs bg-light-primary-container/25 text-light-on-primary-container px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                verified
              </span>
              <span className="font-label text-label-sm">ลดหย่อนภาษีได้</span>
            </span>
          ) : null,
          activeNav: "ledger" as const,
        };
      case "export-report":
        return {
          headerVariant: "contextual" as const,
          contextualTitle: "ส่งออกรายงานบัญชี",
          contextualSubtitle: "สรุปงบและเอกสารยื่นภาษี",
          contextualBackTo: "ledger" as AppScreen,
          contextualBackLabel: "กลับไปหน้าสมุดบัญชี",
          contextualRight: (
            <span className="inline-flex items-center gap-gutter-xs bg-accent/20 text-light-tertiary px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                task_alt
              </span>
              <span className="font-label text-label-sm">บิลครบ 94%</span>
            </span>
          ),
          activeNav: "ledger" as const,
        };
      case "financial-planner":
        return {
          headerVariant: "contextual" as const,
          contextualTitle: "วางแผนและงบประมาณ",
          contextualSubtitle: "ผู้ช่วยจัดงบประมาณและเป้าหมายออม",
          contextualBackTo: "dashboard" as AppScreen,
          contextualBackLabel: "กลับไปหน้าภาพรวม",
          contextualRight: (
            <span className="inline-flex items-center gap-gutter-xs bg-accent/20 text-light-on-surface px-gutter-sm py-gutter-xs rounded-full border border-accent/40 whitespace-nowrap">
              <span
                className="material-symbols-outlined text-body-md text-light-tertiary"
                aria-hidden="true"
              >
                auto_awesome
              </span>
              <span className="font-label text-label-md">AI แนะนำ</span>
            </span>
          ),
          activeNav: "dashboard" as const,
        };
      case "currency-settings":
        return {
          headerVariant: "contextual" as const,
          contextualTitle: "ตั้งค่าสกุลเงินและเรทเงิน",
          contextualSubtitle: `อัปเดตล่าสุด ${state.ratesUpdatedAt}`,
          contextualBackTo: "accounts" as AppScreen,
          contextualBackLabel: "ย้อนกลับไปหน้าบัญชีธนาคาร",
          contextualRight: (
            <button
              type="button"
              onClick={() => {
                refreshRates();
                showToast("อัปเดตเรทเงินล่าสุดจากธนาคารกลางแล้วค่ะ");
              }}
              aria-label="รีเฟรชอัตราแลกเปลี่ยน"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-accent/20 text-light-on-surface border border-accent/40 hover:bg-accent/30 transition-colors duration-state-change ease-state-change active:scale-95"
            >
              <span className="material-symbols-outlined text-title-lg text-light-on-surface" aria-hidden="true">
                sync
              </span>
            </button>
          ),
          activeNav: "profile" as const,
        };
      default:
        return {
          headerVariant: "brand" as const,
          activeNav: "dashboard" as const,
        };
    }
  })();

  return (
    <AppShell currentScreen={screen} onNavigate={setScreen} {...shellConfig}>
      {screen === "dashboard" && (
        <DashboardScreen
          onNavigate={setScreen}
          onOpenRecordMode={handleOpenRecordMode}
          onOpenTransaction={handleOpenTransaction}
        />
      )}
      {screen === "accounts" && <BankAccountsScreen onNavigate={setScreen} />}
      {screen === "record" && (
        <VoiceAndBillScanScreen initialMode={recordMode} onNavigate={setScreen} />
      )}
      {screen === "ledger" && (
        <LedgerAndTaxScreen
          onNavigate={setScreen}
          onOpenTransaction={handleOpenTransaction}
        />
      )}
      {screen === "transaction-detail" && (
        <TransactionDetailScreen transactionId={selectedTxId} onNavigate={setScreen} />
      )}
      {screen === "export-report" && <ExportReportScreen />}
      {screen === "financial-planner" && <FinancialPlannerScreen />}
      {screen === "currency-settings" && <CurrencySettingsScreen />}
      {screen === "profile" && <ProfileSettingsScreen onNavigate={setScreen} />}
    </AppShell>
  );
}

export default function App() {
  return (
    <MeeTungProvider>
      <MeeTungRouter />
    </MeeTungProvider>
  );
}
