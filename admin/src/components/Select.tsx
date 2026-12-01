"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

export type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  "aria-label"?: string;
};

const ease = [0.22, 1, 0.36, 1] as const;

export function Select({
  value,
  onChange,
  options,
  className = "",
  placeholder = "Select…",
  disabled = false,
  "aria-label": ariaLabel,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const reduce = useReducedMotion();
  const listId = useId();

  const selected = options.find((option) => option.value === value);
  const display = selected?.label ?? placeholder;

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setHighlight(-1);
      return;
    }
    const index = Math.max(
      0,
      options.findIndex((option) => option.value === value),
    );
    setHighlight(index);
  }, [open, options, value]);

  useEffect(() => {
    if (!open || highlight < 0) return;
    const item = listRef.current?.children[highlight] as
      | HTMLElement
      | undefined;
    item?.scrollIntoView({ block: "nearest" });
  }, [highlight, open]);

  function commit(next: string) {
    onChange(next);
    setOpen(false);
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
      return;
    }

    if (!open) return;

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((prev) => Math.max(0, (prev < 0 ? 0 : prev) - 1));
    }

    if (event.key === "Home") {
      event.preventDefault();
      setHighlight(0);
    }

    if (event.key === "End") {
      event.preventDefault();
      setHighlight(options.length - 1);
    }
  }

  function onListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlight((prev) => Math.min(options.length - 1, prev + 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((prev) => Math.max(0, prev - 1));
    }
    if (event.key === "Enter" && highlight >= 0) {
      event.preventDefault();
      commit(options[highlight].value);
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div
      ref={rootRef}
      className={`relative ${open ? "z-30" : "z-0"} ${className}`}
    >
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={onTriggerKeyDown}
        className={`field flex w-full cursor-pointer items-center justify-between gap-3 text-left ${
          open
            ? "border-mint shadow-[0_0_0_4px_color-mix(in_srgb,var(--mint)_18%,transparent)]"
            : ""
        } ${!selected ? "text-ink/45" : ""}`}
      >
        <span className="truncate">{display}</span>
        <motion.span
          aria-hidden
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: reduce ? 0 : 0.22, ease }}
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center text-forest"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M3.2 5.2L7 9l3.8-3.8"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.ul
            id={listId}
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            aria-activedescendant={
              highlight >= 0 ? `${listId}-opt-${highlight}` : undefined
            }
            onKeyDown={onListKeyDown}
            initial={reduce ? false : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.2, ease }}
            className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-50 max-h-60 overflow-auto rounded-xl border border-line bg-white p-1.5 shadow-[0_18px_40px_-24px_rgba(11,46,43,0.45)]"
          >
            {options.map((option, index) => {
              const active = option.value === value;
              const focused = index === highlight;
              return (
                <li key={option.value} role="presentation">
                  <button
                    type="button"
                    id={`${listId}-opt-${index}`}
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setHighlight(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      commit(option.value);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      focused || active
                        ? "bg-forest text-cream"
                        : "text-ink hover:bg-sand/80"
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {active ? (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        aria-hidden
                      >
                        <path
                          d="M3 7.2L5.8 10L11 3.8"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
