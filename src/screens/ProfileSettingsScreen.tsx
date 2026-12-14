import React, { useState } from "react";
import { AppScreen } from "../types";
import { MASCOT_AVATAR_URL } from "../data/seed";
import { useMeeTung } from "../context/MeeTungContext";
import { ResilientImage } from "../components/ResilientImage";

interface ProfileSettingsScreenProps {
  onNavigate: (screen: AppScreen) => void;
}

export function ProfileSettingsScreen({ onNavigate }: ProfileSettingsScreenProps) {
  const { state, updateProfile, logout, showToast } = useMeeTung();
  const [isShopModalOpen, setIsShopModalOpen] = useState(false);
  const [shopNameInput, setShopNameInput] = useState(state.profile.shopName);
  const [taxIdInput, setTaxIdInput] = useState(state.profile.taxId);

  const handleSaveShop = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      shopName: shopNameInput.trim() || state.profile.shopName,
      taxId: taxIdInput.trim() || state.profile.taxId,
    });
    setIsShopModalOpen(false);
    showToast("อัปเดตข้อมูลร้านค้าเรียบร้อยค่ะ!");
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter-md items-start">
        {/* User & Shop Identity Card */}
        <section className="w-full lg:col-span-6 bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <ResilientImage
                src={MASCOT_AVATAR_URL}
                alt={`รูปโปรไฟล์ ${state.profile.fullName}`}
                className="w-14 h-14 rounded-full object-cover border-2 border-light-primary-container shadow-sm shrink-0"
                fallbackIcon="person"
                fallbackLabel=""
              />
              <div className="flex flex-col min-w-0">
                <h1 className="font-title text-title-lg text-light-on-surface truncate">
                  {state.profile.fullName}
                </h1>
                <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {state.profile.email}
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-gutter-xs bg-accent/20 text-light-tertiary px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap shrink-0">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                verified
              </span>
              <span className="font-label text-label-sm">{state.profile.planName}</span>
            </span>
          </div>

          <div className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">
                ชื่อร้าน / กิจการ
              </span>
              <span className="font-title text-title-md text-light-on-surface">
                {state.profile.shopName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">
                เลขประจำตัวผู้เสียภาษี
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {state.profile.taxId}
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">
                ประเภทธุรกิจ
              </span>
              <span className="font-body text-body-sm text-light-primary">
                {state.profile.businessType}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShopNameInput(state.profile.shopName);
              setTaxIdInput(state.profile.taxId);
              setIsShopModalOpen(true);
            }}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm bg-light-surface-container-low text-light-primary border border-light-outline-variant px-gutter-lg py-gutter-sm rounded-full hover:bg-light-surface-container transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              edit
            </span>
            <span className="font-label text-label-lg">แก้ไขข้อมูลร้านค้า</span>
          </button>
        </section>

        <div className="w-full lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Accounting & System Shortcuts */}
          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">
              การตั้งค่าบัญชีและระบบ
            </h2>

            <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/50 shadow-sm divide-y divide-light-outline-variant/40">
              <button
                type="button"
                onClick={() => onNavigate("currency-settings")}
                className="w-full p-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container-low transition-colors rounded-t-xl text-left"
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="w-10 h-10 rounded-full bg-light-primary-container/25 text-light-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      currency_exchange
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface">
                      สกุลเงินและเรทเงิน
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      สกุลเงินหลัก {state.baseCurrency} •{" "}
                      {state.rateMode === "auto" ? "อัปเดตเรทอัตโนมัติ" : "กำหนดเรทเอง"}
                    </p>
                  </div>
                </div>
                <span
                  className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("accounts")}
                className="w-full p-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container-low transition-colors text-left"
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="w-10 h-10 rounded-full bg-light-secondary-container/25 text-light-secondary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      account_balance
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface">
                      บัญชีธนาคารที่เชื่อมต่อ
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {state.accounts.length} บัญชี ({state.accounts.map((a) => a.bankName.split(" ")[0]).join(", ")})
                    </p>
                  </div>
                </div>
                <span
                  className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("export-report")}
                className="w-full p-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container-low transition-colors rounded-b-xl text-left"
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="w-10 h-10 rounded-full bg-accent/25 text-light-tertiary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      summarize
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface">
                      ส่งออกรายงานบัญชีและภาษี
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      งบกำไรขาดทุน และรายงานภาษี ภ.พ.30
                    </p>
                  </div>
                </div>
                <span
                  className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </button>
            </div>
          </section>

          {/* Notification & Backup Preferences */}
          <section className="bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">
              การแจ้งเตือนและความปลอดภัย
            </h2>

            <label className="flex items-center justify-between gap-gutter-sm py-gutter-xs cursor-pointer">
              <div>
                <p className="font-body text-body-md text-light-on-surface">
                  แจ้งเตือนเมื่องบประมาณใกล้เต็ม
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  เตือนอัตโนมัติเมื่อใช้ถึง 85% ของงบ
                </p>
              </div>
              <input
                type="checkbox"
                checked={state.profile.notifyBudgetAlert}
                onChange={(e) => updateProfile({ notifyBudgetAlert: e.target.checked })}
                className="w-5 h-5 rounded text-light-primary focus:ring-light-primary border-light-outline-variant accent-light-primary"
              />
            </label>

            <label className="flex items-center justify-between gap-gutter-sm py-gutter-xs cursor-pointer">
              <div>
                <p className="font-body text-body-md text-light-on-surface">
                  สรุปยอดขายและกำไรประจำวัน
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  ส่งสรุปทุกวันเวลา 20:00 น.
                </p>
              </div>
              <input
                type="checkbox"
                checked={state.profile.notifyDailySummary}
                onChange={(e) => updateProfile({ notifyDailySummary: e.target.checked })}
                className="w-5 h-5 rounded text-light-primary focus:ring-light-primary border-light-outline-variant accent-light-primary"
              />
            </label>

            <label className="flex items-center justify-between gap-gutter-sm py-gutter-xs cursor-pointer">
              <div>
                <p className="font-body text-body-md text-light-on-surface">
                  สำรองข้อมูลบิลบนคลาวด์อัตโนมัติ
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  เก็บรูปสลิปและใบกำกับภาษี 5 ปี
                </p>
              </div>
              <input
                type="checkbox"
                checked={state.profile.autoCloudBackup}
                onChange={(e) => updateProfile({ autoCloudBackup: e.target.checked })}
                className="w-5 h-5 rounded text-light-primary focus:ring-light-primary border-light-outline-variant accent-light-primary"
              />
            </label>
          </section>

          {/* Isolated Sign Out Button */}
          <section className="pt-gutter-xs">
            <button
              type="button"
              onClick={() => {
                logout();
                showToast("ออกจากระบบเรียบร้อยค่ะ");
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm bg-light-error-container text-light-on-error-container px-gutter-lg py-gutter-sm rounded-full hover:opacity-90 transition-opacity duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
              <span className="font-label text-label-lg">ออกจากระบบ</span>
            </button>
          </section>
        </div>
      </div>

      {/* Edit Shop Info Modal */}
      {isShopModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shop-modal-title"
          className="fixed inset-0 z-40 bg-light-scrim/40 flex items-center justify-center p-page-margin"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest rounded-xl p-gutter-md shadow-md border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 id="shop-modal-title" className="font-title text-title-lg text-light-on-surface">
                แก้ไขข้อมูลร้านค้า
              </h2>
              <button
                type="button"
                onClick={() => setIsShopModalOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleSaveShop} className="flex flex-col gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="shop-name-input"
                  className="font-label text-label-md text-light-on-surface"
                >
                  ชื่อร้าน / กิจการ
                </label>
                <input
                  id="shop-name-input"
                  type="text"
                  required
                  value={shopNameInput}
                  onChange={(e) => setShopNameInput(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="tax-id-input"
                  className="font-label text-label-md text-light-on-surface"
                >
                  เลขประจำตัวผู้เสียภาษี (13 หลัก)
                </label>
                <input
                  id="tax-id-input"
                  type="text"
                  required
                  value={taxIdInput}
                  onChange={(e) => setTaxIdInput(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => setIsShopModalOpen(false)}
                  className="min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant"
                >
                  <span className="font-label text-label-lg">ยกเลิก</span>
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-on-primary-container"
                >
                  <span className="font-label text-label-lg">บันทึกข้อมูล</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
