"use client";

import { ArrowUpRight, Check, ChevronDown, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useI18n } from "@/lib/i18n";

export const MEDALSMITH_URL = "https://medalsmith.app/?utm_source=medal-forge";
const COLLAPSED_STORAGE_KEY = "medal-forge-medalsmith-notice-collapsed";

function stopCanvasGesture(event: PointerEvent) {
  event.stopPropagation();
}

/** Prominent notice on the home canvas pointing users to Medalsmith. */
export function MedalsmithNotice() {
  const { t } = useI18n();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setIsCollapsed(window.localStorage.getItem(COLLAPSED_STORAGE_KEY) === "1");
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function updateCollapsed(next: boolean) {
    setIsCollapsed(next);
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, next ? "1" : "0");
  }

  if (isCollapsed) {
    return (
      <div className="medalsmith-notice collapsed" onPointerDown={stopCanvasGesture}>
        <a className="medalsmith-pill" href={MEDALSMITH_URL} rel="noopener" target="_blank">
          <Sparkles aria-hidden="true" size={14} />
          <span>{t("Medal Forge is now Medalsmith")}</span>
          <ArrowUpRight aria-hidden="true" size={14} />
        </a>
        <button
          aria-label={t("Show Medalsmith notice")}
          className="medalsmith-expand"
          onClick={() => updateCollapsed(false)}
          title={t("Show Medalsmith notice")}
          type="button"
        >
          <ChevronDown aria-hidden="true" size={14} />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label={t("Medal Forge is now Medalsmith")}
      className="medalsmith-notice"
      onPointerDown={stopCanvasGesture}
    >
      <span className="medalsmith-badge">{t("No longer maintained")}</span>
      <div className="medalsmith-copy">
        <strong>{t("Medal Forge has been rebuilt as Medalsmith")}</strong>
        <p>
          {t(
            "This open-source web version is no longer maintained. Medalsmith is the new app, with more features and higher-quality results.",
          )}
        </p>
      </div>
      <a className="medalsmith-cta" href={MEDALSMITH_URL} rel="noopener" target="_blank">
        <span>{t("Try Medalsmith")}</span>
        <ArrowUpRight aria-hidden="true" size={15} />
      </a>
      <button
        aria-label={t("Minimize notice")}
        className="medalsmith-dismiss"
        onClick={() => updateCollapsed(true)}
        title={t("Minimize notice")}
        type="button"
      >
        <X aria-hidden="true" size={14} />
      </button>
    </aside>
  );
}

/** Compact link for the editor top bar. */
export function MedalsmithTopbarLink() {
  const { t } = useI18n();

  return (
    <a
      className="medalsmith-topbar-link"
      href={MEDALSMITH_URL}
      rel="noopener"
      target="_blank"
      title={t("Medal Forge is no longer maintained. Try Medalsmith, the new app.")}
    >
      <Sparkles aria-hidden="true" size={13} />
      <span>{t("Try Medalsmith")}</span>
      <ArrowUpRight aria-hidden="true" size={13} />
    </a>
  );
}

const LAUNCH_DIALOG_STORAGE_KEY = "medal-forge-medalsmith-dialog-seen";

/** Dialog shown on every visit until the user chooses to continue with the legacy version. */
export function MedalsmithLaunchDialog() {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (window.localStorage.getItem(LAUNCH_DIALOG_STORAGE_KEY) === "1") return;
    const frame = window.requestAnimationFrame(() => setIsOpen(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    ctaRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Only an explicit "continue with legacy" opt-out stops the dialog on later visits.
  function continueWithLegacy() {
    window.localStorage.setItem(LAUNCH_DIALOG_STORAGE_KEY, "1");
    setIsOpen(false);
  }

  if (!isOpen) return null;

  const highlights = [
    t("Rebuilt from the ground up as a new app"),
    t("More features for designing medals"),
    t("Higher-quality models and renders"),
    t("Actively developed and maintained"),
  ];

  return (
    <div className="medalsmith-dialog-backdrop" onPointerDown={stopCanvasGesture}>
      <div
        aria-describedby="medalsmith-dialog-description"
        aria-labelledby="medalsmith-dialog-title"
        aria-modal="true"
        className="medalsmith-dialog"
        role="dialog"
      >
        <button
          aria-label={t("Close")}
          className="medalsmith-dialog-close"
          onClick={() => setIsOpen(false)}
          title={t("Close")}
          type="button"
        >
          <X aria-hidden="true" size={16} />
        </button>
        <div className="medalsmith-dialog-icon" aria-hidden="true">
          <Sparkles size={26} />
        </div>
        <span className="medalsmith-badge">{t("No longer maintained")}</span>
        <h2 id="medalsmith-dialog-title">{t("Medal Forge has been rebuilt as Medalsmith")}</h2>
        <p id="medalsmith-dialog-description">
          {t(
            "This open-source web version is no longer maintained. Medalsmith is the new app, with more features and higher-quality results.",
          )}
        </p>
        <ul className="medalsmith-dialog-list">
          {highlights.map((item) => (
            <li key={item}>
              <Check aria-hidden="true" size={14} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <a className="medalsmith-cta large" href={MEDALSMITH_URL} ref={ctaRef} rel="noopener" target="_blank">
          <span>{t("Go to Medalsmith")}</span>
          <ArrowUpRight aria-hidden="true" size={16} />
        </a>
        <button className="medalsmith-dialog-secondary" onClick={continueWithLegacy} type="button">
          {t("Continue with the legacy version")}
        </button>
      </div>
    </div>
  );
}
