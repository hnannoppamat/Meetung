import React, { useState } from "react";
import { MASCOT_AVATAR_URL } from "../data/seed";
import { useMeeTung } from "../context/MeeTungContext";
import { ResilientImage } from "../components/ResilientImage";

export function LoginScreen() {
  const { state, login, showToast, toastMessage } = useMeeTung();
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState(state.profile.email);
  const [password, setPassword] = useState("••••••••••");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email.trim() || state.profile.email);
    showToast(
      authTab === "login"
        ? `ยินดีต้อนรับกลับค่ะ คุณ${state.profile.fullName.split(" ")[0]}!`
        : "สร้างบัญชีมีตังค์เรียบร้อยค่ะ ยินดีต้อนรับ!"
    );
  };

  return (
    <div className="min-h-screen w-full bg-light-background text-light-on-background flex flex-col justify-center">
      <div className="min-h-screen lg:min-h-0 w-full max-w-md mx-auto bg-light-surface lg:bg-transparent px-page-margin pt-gutter-xl pb-24 lg:py-gutter-xl flex flex-col justify-center gap-gutter-lg">
        {/* Brand Hero */}
        <header className="flex flex-col items-center text-center gap-gutter-sm">
          <div className="relative">
            <ResilientImage
              src={MASCOT_AVATAR_URL}
              alt="น้องมีตังค์ ผู้ช่วยบัญชี"
              className="w-24 h-24 rounded-full object-cover border-4 border-light-primary-container shadow-md"
              fallbackIcon="savings"
              fallbackLabel=""
            />
            <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-accent text-light-on-surface flex items-center justify-center shadow-sm border-2 border-light-surface">
              <span
                className="material-symbols-outlined text-title-md"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                auto_awesome
              </span>
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-lg-mobile text-light-on-surface">
              มีตังค์ (MeeTung)
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              ผู้ช่วยบัญชีมืออาชีพ สำหรับมือใหม่จดบัญชี
            </p>
          </div>
        </header>

        {/* Auth Card */}
        <main className="bg-light-surface-container-lowest rounded-xl p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
          {/* Login / Register Switcher */}
          <div role="tablist" aria-label="เข้าสู่ระบบหรือสมัครสมาชิก" className="grid grid-cols-2 gap-gutter-xs bg-light-surface-container-high p-gutter-xs rounded-full">
            <button
              role="tab"
              type="button"
              aria-selected={authTab === "login"}
              onClick={() => setAuthTab("login")}
              className={`py-gutter-xs px-gutter-md rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                authTab === "login"
                  ? "bg-light-surface-container-lowest text-light-primary shadow-sm"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              <span className="font-label text-label-lg">เข้าสู่ระบบ</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={authTab === "register"}
              onClick={() => setAuthTab("register")}
              className={`py-gutter-xs px-gutter-md rounded-full transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                authTab === "register"
                  ? "bg-light-surface-container-lowest text-light-primary shadow-sm"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              <span className="font-label text-label-lg">สมัครสมาชิก</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="auth-email" className="font-label text-label-md text-light-on-surface">
                อีเมล หรือ เบอร์โทรศัพท์
              </label>
              <input
                id="auth-email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@email.com หรือ 08x-xxx-xxxx"
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <label
                  htmlFor="auth-password"
                  className="font-label text-label-md text-light-on-surface"
                >
                  รหัสผ่าน
                </label>
                <button
                  type="button"
                  onClick={() => showToast("ส่งลิงก์รีเซ็ตรหัสผ่านไปที่อีเมลแล้วค่ะ")}
                  className="text-light-primary hover:underline font-label text-label-md"
                >
                  ลืมรหัสผ่าน?
                </button>
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm pr-11 text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="แสดงหรือซ่อนรหัสผ่าน"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-gutter-xs w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm rounded-full shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-on-primary-container active:scale-95"
            >
              <span className="font-label text-label-lg">
                {authTab === "login" ? "เข้าสู่ระบบสมุดบัญชี" : "สร้างบัญชีมีตังค์ใหม่"}
              </span>
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-gutter-sm">
            <div className="h-px flex-1 bg-light-outline-variant/60" />
            <span className="font-label text-label-md text-light-on-surface-variant whitespace-nowrap">
              หรือเข้าใช้งานด่วนด้วย
            </span>
            <div className="h-px flex-1 bg-light-outline-variant/60" />
          </div>

          {/* Quick Social & Biometric Login */}
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                login();
                showToast("เชื่อมต่อบัญชี Google สำเร็จค่ะ!");
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-surface-container-low text-light-primary border border-light-outline-variant px-gutter-md py-gutter-sm rounded-full hover:bg-light-surface-container active:scale-95 transition-colors"
            >
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                account_circle
              </span>
              <span className="font-label text-label-lg">Google</span>
            </button>

            <button
              type="button"
              onClick={() => {
                login();
                showToast("สแกน Face ID สำเร็จค่ะ!");
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-light-surface-container-low text-light-primary border border-light-outline-variant px-gutter-md py-gutter-sm rounded-full hover:bg-light-surface-container active:scale-95 transition-colors"
            >
              <span
                className="material-symbols-outlined text-title-md text-light-tertiary"
                aria-hidden="true"
              >
                face
              </span>
              <span className="font-label text-label-lg">Face ID</span>
            </button>
          </div>
        </main>

        {/* Trust Footer */}
        <footer className="text-center flex items-center justify-center gap-gutter-xs text-light-on-surface-variant">
          <span
            className="material-symbols-outlined text-body-md text-light-tertiary"
            aria-hidden="true"
          >
            verified_user
          </span>
          <span className="font-body text-body-sm">
            ข้อมูลบัญชีเข้ารหัสปลอดภัยมาตรฐานธนาคาร
          </span>
        </footer>
      </div>

      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-sm rounded-full shadow-md flex items-center gap-gutter-xs whitespace-nowrap"
        >
          <span
            className="material-symbols-outlined text-title-md text-light-tertiary-container"
            aria-hidden="true"
          >
            check_circle
          </span>
          <span className="font-label text-label-lg">{toastMessage}</span>
        </div>
      ) : null}
    </div>
  );
}
