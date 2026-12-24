"use client";

import React, { Dispatch, SetStateAction, useEffect } from "react";
import {
  X,
  ShieldCheck,
  BarChart3,
  Target,
  LockKeyhole,
  Cookie,
} from "lucide-react";

interface CookieSettingsProps {
  open: boolean;
  performance: boolean;
  marketing: boolean;
  setPerformance: Dispatch<SetStateAction<boolean>>;
  setMarketing: Dispatch<SetStateAction<boolean>>;
  onClose: () => void;
  onSave: () => void;
  onAcceptAll: () => void;
}

export default function CookieSettings({
  open,
  performance,
  marketing,
  setPerformance,
  setMarketing,
  onClose,
  onSave,
  onAcceptAll,
}: CookieSettingsProps) {
  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5">
      {/* Overlay */}
      <button
        type="button"
        aria-label="Close cookie settings"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      {/* Modal */}
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-settings-title"
        className="relative z-10 w-full max-w-[440px] overflow-hidden rounded-2xl border border-white/70 bg-[#FFFDF8] shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
      >
        {/* Header */}
        <div className="relative bg-[#213A70] px-4 py-3.5 text-white sm:px-5">
          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/5" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/10 transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white"
          >
            <X size={15} />
          </button>

          <div className="relative flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
              <Cookie size={20} />
            </div>

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[1.8px] text-blue-100">
                Privacy Center
              </p>
              <h2
                id="cookie-settings-title"
                className="mt-0.5 text-base font-bold"
              >
                Cookie Preferences
              </h2>
            </div>
          </div>

          <p className="relative mt-2 text-[10px] leading-relaxed text-blue-100">
            Choose how cookies and tracking technologies are used on our
            website.
          </p>
        </div>

        {/* Cookie Categories */}
        <div className="space-y-2.5 p-3.5 sm:p-4">
          <CookieCategory
            icon={<BarChart3 size={17} />}
            title="Performance & Analytics"
            description="Google Analytics measures website traffic. Microsoft Clarity provides heatmaps and session insights to improve usability."
            checked={performance}
            onChange={() => setPerformance((prev) => !prev)}
          />

          <CookieCategory
            icon={<Target size={17} />}
            title="Marketing & Advertising"
            description="Supports permitted advertising tags, campaign measurement and promotional performance analysis."
            checked={marketing}
            onChange={() => setMarketing((prev) => !prev)}
          />

          <CookieCategory
            icon={<LockKeyhole size={17} />}
            title="Strictly Necessary"
            description="Essential for website security, navigation, floor plans and core functionality."
            required
          />

          {/* GTM Information */}
          <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/70 p-2.5">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#213A70]" />
            <p className="text-[9px] leading-relaxed text-slate-600">
              <strong className="text-[#213A70]">Google Tag Manager:</strong>{" "}
              Manages website tracking tags according to your selected consent
              preferences.
            </p>
          </div>

          <a
            href="/legal"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#213A70] hover:underline"
          >
            Privacy Policy <span aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 bg-white p-3.5 sm:px-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onAcceptAll}
              className="rounded-lg border border-[#213A70] bg-white px-3 py-2.5 text-[10px] font-bold text-[#213A70] transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-[#213A70] focus:ring-offset-2"
            >
              Accept All
            </button>

            <button
              type="button"
              onClick={onSave}
              className="rounded-lg bg-[#213A70] px-3 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#192D59] focus:outline-none focus:ring-2 focus:ring-[#213A70] focus:ring-offset-2"
            >
              Save Preferences
            </button>
          </div>

          <p className="mt-2 text-center text-[9px] text-gray-400">
            Crossings at Irving Apartment Homes
          </p>
        </div>
      </section>
    </div>
  );
}

/* Cookie Category */

interface CookieCategoryProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked?: boolean;
  onChange?: () => void;
  required?: boolean;
}

function CookieCategory({
  icon,
  title,
  description,
  checked = false,
  onChange,
  required = false,
}: CookieCategoryProps) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-[#E9E7DF] bg-white p-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FA] text-[#213A70]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-[10px] font-bold text-[#343A46]">{title}</h3>

        <p className="mt-0.5 text-[9px] leading-[1.45] text-gray-500">
          {description}
        </p>
      </div>

      <div className="shrink-0">
        {required ? (
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-[8px] font-bold text-emerald-700">
            Required
          </span>
        ) : (
          <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={`${title} ${checked ? "enabled" : "disabled"}`}
            onClick={onChange}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#213A70] focus:ring-offset-2 ${
              checked ? "bg-[#213A70]" : "bg-gray-300"
            }`}
          >
            <span
              className={`h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                checked ? "translate-x-[18px]" : "translate-x-1"
              }`}
            />
          </button>
        )}
      </div>
    </div>
  );
}
