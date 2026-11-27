"use client";

import { Box } from "lucide-react";
import {
  type CSSProperties,
  useEffect,
  useRef,
  useState,
} from "react";
import { useI18n } from "@/lib/i18n";
import type { CameraViewPresetId } from "@/components/model-preview";

interface ViewPresetOption {
  id: CameraViewPresetId;
  label: string;
  rotateX: number;
  rotateY: number;
}

const VIEW_PRESETS: ViewPresetOption[] = [
  { id: "front", label: "Front view", rotateX: 0, rotateY: 0 },
  { id: "upper-right", label: "Upper right view", rotateX: -24, rotateY: 32 },
  { id: "upper-left", label: "Upper left view", rotateX: -24, rotateY: -32 },
  { id: "right", label: "Right view", rotateX: 0, rotateY: 58 },
  { id: "left", label: "Left view", rotateX: 0, rotateY: -58 },
  { id: "top", label: "Top view", rotateX: -58, rotateY: 0 },
];

interface ViewPresetPickerProps {
  activePreset: CameraViewPresetId | null;
  onSelect: (preset: CameraViewPresetId) => void;
}

export function ViewPresetPicker({
  activePreset,
  onSelect,
}: ViewPresetPickerProps) {
  const { t } = useI18n();
  const [menuState, setMenuState] = useState<"closed" | "open" | "closing">(
    "closed",
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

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

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu();
    }

    function handleKeyDown(event: KeyboardEvent) {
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

  const isOpen = menuState === "open";

  return (
    <div className="view-preset-picker" ref={rootRef}>
      {menuState !== "closed" ? (
        <div
          aria-label={t("Preset views")}
          className={`view-preset-menu t-dropdown ${
            isOpen ? "is-open" : "is-closing"
          }`}
          data-origin="bottom-center"
          role="menu"
        >
          {VIEW_PRESETS.map((preset) => (
            <button
              aria-label={t(preset.label)}
              aria-checked={activePreset === preset.id}
              className={`view-preset-option ${
                activePreset === preset.id ? "active" : ""
              }`}
              key={preset.id}
              onClick={() => {
                onSelect(preset.id);
                closeMenu();
              }}
              role="menuitemradio"
              title={t(preset.label)}
              type="button"
            >
              <span
                aria-hidden="true"
                className="view-preset-glyph"
                style={
                  {
                    "--view-rotate-x": `${preset.rotateX}deg`,
                    "--view-rotate-y": `${preset.rotateY}deg`,
                  } as CSSProperties
                }
              />
            </button>
          ))}
        </div>
      ) : null}
      <button
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={t("Open preset views")}
        className={`canvas-tool-button ${isOpen ? "active" : ""}`}
        data-tooltip={t("Preset views")}
        onClick={toggleMenu}
        type="button"
      >
        <Box size={15} />
      </button>
    </div>
  );
}
