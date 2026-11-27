"use client";

import { Sun } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useI18n } from "@/lib/i18n";

const MIN_ELEVATION = 5;
const MAX_ELEVATION = 85;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

interface LightingAnglePickerProps {
  azimuth: number;
  elevation: number;
  onChange: (azimuth: number, elevation: number) => void;
}

export function LightingAnglePicker({
  azimuth,
  elevation,
  onChange,
}: LightingAnglePickerProps) {
  const { t } = useI18n();
  const [menuState, setMenuState] = useState<"closed" | "open" | "closing">(
    "closed",
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  function closeMenu() {
    if (menuState !== "open") return;
    setMenuState("closing");
    const closeDuration = Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--dropdown-close-dur",
      ),
    ) || 150;
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setMenuState("closed");
    }, closeDuration);
  }

  function toggleMenu() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMenuState((current) => (current === "open" ? "closing" : "open"));
    if (menuState === "open") {
      const closeDuration = Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--dropdown-close-dur",
        ),
      ) || 150;
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setMenuState("closed");
      }, closeDuration);
    }
  }

  useEffect(() => {
    if (menuState !== "open") return undefined;

    function handlePointerDown(event: globalThis.PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu();
    }

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") closeMenu();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  });

  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    },
    [],
  );

  function updateFromPointer(event: PointerEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const radius = Math.min(rect.width, rect.height) / 2;
    const dx = (event.clientX - (rect.left + rect.width / 2)) / radius;
    const dy = (event.clientY - (rect.top + rect.height / 2)) / radius;
    const distance = Math.min(Math.hypot(dx, dy), 1);
    const nextAzimuth =
      distance < 0.025
        ? azimuth
        : (Math.atan2(-dy, dx) * 180) / Math.PI;
    const normalizedAzimuth = (nextAzimuth + 360) % 360;
    const nextElevation =
      MAX_ELEVATION - distance * (MAX_ELEVATION - MIN_ELEVATION);
    onChange(Math.round(normalizedAzimuth), Math.round(nextElevation));
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    isDraggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromPointer(event);
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (isDraggingRef.current) updateFromPointer(event);
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
    isDraggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const azimuthStep = event.shiftKey ? 15 : 5;
    const elevationStep = event.shiftKey ? 10 : 5;

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const direction = event.key === "ArrowLeft" ? -1 : 1;
      onChange((azimuth + direction * azimuthStep + 360) % 360, elevation);
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const direction = event.key === "ArrowUp" ? 1 : -1;
      onChange(
        azimuth,
        clamp(
          elevation + direction * elevationStep,
          MIN_ELEVATION,
          MAX_ELEVATION,
        ),
      );
    }
  }

  const radialPosition =
    (MAX_ELEVATION - elevation) / (MAX_ELEVATION - MIN_ELEVATION);
  const azimuthRadians = (azimuth * Math.PI) / 180;
  const handleX = Math.cos(azimuthRadians) * radialPosition;
  const handleY = -Math.sin(azimuthRadians) * radialPosition;
  const isOpen = menuState === "open";

  return (
    <div className="lighting-angle-picker" ref={rootRef}>
      {menuState !== "closed" ? (
        <div
          aria-label={t("Lighting")}
          className={`lighting-angle-menu t-dropdown ${
            isOpen ? "is-open" : "is-closing"
          }`}
          data-origin="bottom-center"
          role="dialog"
        >
          <span className="lighting-angle-title">{t("Lighting")}</span>
          <button
            aria-label={t("Light direction control")}
            className="lighting-angle-orbit"
            onKeyDown={handleKeyDown}
            onPointerCancel={handlePointerUp}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={
              {
                "--light-handle-left": `${50 + handleX * 43}%`,
                "--light-handle-top": `${50 + handleY * 43}%`,
              } as CSSProperties
            }
            type="button"
          >
            <span aria-hidden="true" className="lighting-angle-axis horizontal" />
            <span aria-hidden="true" className="lighting-angle-axis vertical" />
            <span aria-hidden="true" className="lighting-angle-ring" />
            <span aria-hidden="true" className="lighting-angle-handle">
              <Sun size={12} strokeWidth={2.2} />
            </span>
          </button>
          <span className="lighting-angle-hint">{t("Drag to move the light")}</span>
        </div>
      ) : null}
      <button
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={t("Open lighting control")}
        className={`canvas-tool-button ${isOpen ? "active" : ""}`}
        data-tooltip={isOpen ? undefined : t("Lighting")}
        onClick={toggleMenu}
        type="button"
      >
        <Sun size={15} />
      </button>
    </div>
  );
}
