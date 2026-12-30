"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import CookieSettings from "@/app/components/CookieSettings";

import {
  Cookie,
  ShieldCheck,
  BarChart3,
  MousePointerClick,
  LockKeyhole,
  ArrowUpRight,
} from "lucide-react";

const GTM_ID = "GTM-5PZ95MP6";
const CLARITY_ID = "y4h2idbufv";
const COOKIE_STORAGE_KEY = "cookieConsent";
export const OPEN_COOKIE_BANNER_EVENT = "open-cookie-banner";

export function openCookieBanner(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_COOKIE_BANNER_EVENT));
}

type ConsentSettings = {
  necessary: boolean;
  performance: boolean;
  marketing: boolean;
};

type ClarityFunction = ((...args: unknown[]) => void) & {
  q?: unknown[][];
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    clarity?: ClarityFunction;
  }
}

/**
 * Initialize Google Consent Mode's dataLayer queue.
 * This function is called only from effects or user event handlers.
 */
function initializeGtag(): void {
  window.dataLayer = window.dataLayer || [];

  if (!window.gtag) {
    window.gtag = (...args: unknown[]) => {
      window.dataLayer!.push(args as object);
    };
  }
}

function updateGoogleConsent(analytics: boolean, marketing: boolean): void {
  initializeGtag();

  window.gtag?.("consent", "update", {
    analytics_storage: analytics ? "granted" : "denied",
    ad_storage: marketing ? "granted" : "denied",
    ad_user_data: marketing ? "granted" : "denied",
    ad_personalization: marketing ? "granted" : "denied",
  });
}

/**
 * Create the Microsoft Clarity queue before its script is loaded.
 * This function is called only from effects or user event handlers.
 */
function initializeClarityQueue(): void {
  if (window.clarity) return;

  const clarityQueue: ClarityFunction = (...args: unknown[]) => {
    clarityQueue.q = clarityQueue.q || [];
    clarityQueue.q.push(args);
  };

  clarityQueue.q = [];
  window.clarity = clarityQueue;
}

function updateClarityConsent(analytics: boolean, marketing: boolean): void {
  initializeClarityQueue();

  window.clarity?.("consentv2", {
    analytics_Storage: analytics ? "granted" : "denied",
    ad_Storage: marketing ? "granted" : "denied",
  });
}

export default function CookieConsent() {
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [performance, setPerformance] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [loadGTM, setLoadGTM] = useState(false);
  const [loadClarity, setLoadClarity] = useState(false);

  /*
   * Same hydration-safe pattern as the Greeting example:
   * render with initial state first, then read localStorage after mount.
   */
  useEffect(() => {
    try {
      const savedConsent = window.localStorage.getItem(COOKIE_STORAGE_KEY);

      if (!savedConsent) {
        setShowBanner(true);
        return;
      }

      const settings = JSON.parse(savedConsent) as Partial<ConsentSettings>;
      const analytics = settings.performance === true;
      const ads = settings.marketing === true;

      setPerformance(analytics);
      setMarketing(ads);

      updateGoogleConsent(analytics, ads);

      if (analytics || ads) {
        initializeGtag();
        window.dataLayer!.push({
          "gtm.start": Date.now(),
          event: "gtm.js",
        });
        setLoadGTM(true);
      }

      if (CLARITY_ID) {
        updateClarityConsent(analytics, ads);

        if (analytics) {
          setLoadClarity(true);
        }
      }
    } catch (error) {
      console.error("Unable to read cookie preferences:", error);

      try {
        window.localStorage.removeItem(COOKIE_STORAGE_KEY);
      } catch (storageError) {
        console.error(
          "Unable to clear invalid cookie preferences:",
          storageError,
        );
      }

      setShowBanner(true);
    } finally {
      setMounted(true);
    }
  }, []);

  useEffect(() => {
    const handleOpenBanner = () => {
      try {
        const savedConsent = window.localStorage.getItem(COOKIE_STORAGE_KEY);

        if (savedConsent) {
          const settings = JSON.parse(savedConsent) as Partial<ConsentSettings>;
          setPerformance(settings.performance === true);
          setMarketing(settings.marketing === true);
        } else {
          setPerformance(false);
          setMarketing(false);
        }
      } catch (error) {
        console.error("Unable to read cookie preferences:", error);
        setPerformance(false);
        setMarketing(false);
      }

      setShowSettings(false);
      setShowBanner(true);
    };

    window.addEventListener(OPEN_COOKIE_BANNER_EVENT, handleOpenBanner);
    return () => {
      window.removeEventListener(OPEN_COOKIE_BANNER_EVENT, handleOpenBanner);
    };
  }, []);

  const saveConsent = (analytics: boolean, ads: boolean): void => {
    const consent: ConsentSettings = {
      necessary: true,
      performance: analytics,
      marketing: ads,
    };

    try {
      window.localStorage.setItem(
        COOKIE_STORAGE_KEY,
        JSON.stringify({
          ...consent,
          updatedAt: new Date().toISOString(),
        }),
      );

      setPerformance(analytics);
      setMarketing(ads);

      updateGoogleConsent(analytics, ads);

      if (CLARITY_ID) {
        updateClarityConsent(analytics, ads);
      }

      if (analytics || ads) {
        initializeGtag();

        if (!loadGTM) {
          window.dataLayer!.push({
            "gtm.start": Date.now(),
            event: "gtm.js",
          });
        }

        setLoadGTM(true);
      }

      if (analytics && CLARITY_ID) {
        setLoadClarity(true);
      }

      // If analytics consent is revoked, send the denied state to Clarity.
      // The already-loaded script cannot be unloaded from the page.
      setShowBanner(false);
      setShowSettings(false);
    } catch (error) {
      console.error("Unable to save cookie preferences:", error);
    }
  };

  const acceptAll = (): void => saveConsent(true, true);
  const declineCookies = (): void => saveConsent(false, false);

  // Keep server and first client render identical; render UI after mount.
  if (!mounted) return null;

  return (
    <>
      {loadGTM && (
        <Script
          id="crossings-gtm"
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          strategy="afterInteractive"
        />
      )}

      {loadClarity && CLARITY_ID && (
        <Script
          id="microsoft-clarity"
          src={`https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`}
          strategy="afterInteractive"
        />
      )}

      {showBanner && (
        <div
          role="dialog"
          aria-labelledby="cookie-banner-title"
          aria-describedby="cookie-banner-description"
          className="fixed bottom-3 right-3 z-50 w-[calc(100%-24px)] max-w-85 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.18)] sm:bottom-5 sm:right-5"
        >
          {/* Header */}
          <div className="flex items-center gap-2.5 border-b border-gray-100 bg-[#F7F8FC] px-3.5 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#213A70] text-white">
              <Cookie size={19} strokeWidth={1.8} />
            </div>

            <div className="min-w-0 flex-1">
              <h2
                id="cookie-banner-title"
                className="text-xs font-bold text-[#213A70]"
              >
                Your Privacy Matters
              </h2>
              <p className="text-[9px] text-gray-500">
                Cookie & Tracking Preferences
              </p>
            </div>

            <ShieldCheck size={17} className="shrink-0 text-emerald-600" />
          </div>

          {/* Introduction */}
          <div className="px-3.5 pt-3">
            <p
              id="cookie-banner-description"
              className="text-[10px] leading-normal text-gray-600"
            >
              We use cookies and analytics technologies to improve your browsing
              experience, understand website usage, and enhance our services.
            </p>
          </div>

          {/* Tracking Services */}
          <div className="mx-3.5 my-2.5 space-y-2 rounded-xl border border-gray-100 bg-gray-50 p-2.5">
            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#213A70] shadow-sm">
                <BarChart3 size={15} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-bold text-gray-800">
                  Google Analytics & Tag Manager
                </p>
                <p className="mt-0.5 text-[9px] leading-[1.4] text-gray-500">
                  Measure website traffic, visitor engagement, and manage
                  consent-aware tracking tags.
                </p>
              </div>
            </div>

            <div className="h-px bg-gray-200" />

            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#213A70] shadow-sm">
                <MousePointerClick size={15} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-bold text-gray-800">
                  Microsoft Clarity
                </p>
                <p className="mt-0.5 text-[9px] leading-[1.4] text-gray-500">
                  Provides heatmaps and session insights to help improve website
                  usability and navigation.
                </p>
              </div>
            </div>

            <div className="h-px bg-gray-200" />

            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
                <LockKeyhole size={15} strokeWidth={1.8} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold text-gray-800">
                  Essential Cookies
                </p>
                <p className="mt-0.5 text-[9px] leading-[1.4] text-gray-500">
                  Support website security, core functionality, and essential
                  services.
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-emerald-50 px-1.5 py-1 text-[8px] font-bold text-emerald-700">
                Required
              </span>
            </div>
          </div>

          {/* Privacy Information */}
          <div className="px-3.5 pb-2">
            <p className="text-[9px] leading-relaxed text-gray-500">
              Accept all cookies, reject non-essential cookies, or customize
              your preferences. You can change your choices at any time.
            </p>

            <a
              href="/legal"
              className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold text-[#213A70] hover:underline"
            >
              Read Privacy Policy
              <ArrowUpRight size={11} />
            </a>
          </div>

          {/* Action Buttons */}
          <div className="space-y-1.5 border-t border-gray-100 px-3.5 py-3">
            <button
              type="button"
              onClick={acceptAll}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#213A70] py-2.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-[#192D59] focus:outline-none focus:ring-2 focus:ring-[#213A70] focus:ring-offset-2"
            >
              <ShieldCheck size={13} />
              Accept All Cookies
            </button>

            <button
              type="button"
              onClick={declineCookies}
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 text-[10px] font-bold text-gray-700 transition hover:border-[#213A70] hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#213A70] focus:ring-offset-2"
            >
              Reject Non-Essential
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="w-full py-1 text-center text-[9px] font-bold text-[#213A70] transition hover:underline"
            >
              Customize Cookie Preferences
            </button>
          </div>

          {/* Footer */}
          <div className="bg-[#F7F8FC] px-3 py-1.5 text-center">
            <p className="text-[8px] text-gray-400">
              Crossings at Irving Apartment Homes
            </p>
          </div>
        </div>
      )}
      <CookieSettings
        open={showSettings}
        performance={performance}
        marketing={marketing}
        setPerformance={setPerformance}
        setMarketing={setMarketing}
        onClose={() => setShowSettings(false)}
        onSave={() => saveConsent(performance, marketing)}
        onAcceptAll={acceptAll}
      />
    </>
  );
}
