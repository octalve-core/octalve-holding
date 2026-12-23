"use client";

import { ChevronDown } from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  getWorldTimes,
  nextWorldClockIndex,
  WORLD_CLOCK_ROTATION_MS,
} from "@/lib/world-clock";

// Read the real clock rather than incrementing a counter (which drifts when a
// background tab is throttled). Align updates with wall-clock second boundaries.
function getSnapshot() {
  return Math.floor(Date.now() / 1000);
}

function getServerSnapshot() {
  return null;
}

function subscribe(notify: () => void) {
  let timer: number;
  function schedule() {
    timer = window.setTimeout(
      () => {
        notify();
        schedule();
      },
      1000 - (Date.now() % 1000),
    );
  }

  function resync() {
    window.clearTimeout(timer);
    notify();
    schedule();
  }

  schedule();
  document.addEventListener("visibilitychange", resync);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", resync);
  };
}

type HeaderWorldClockProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function HeaderWorldClock({
  open,
  onOpenChange,
}: HeaderWorldClockProps) {
  const menuId = useId();
  const now = useSyncExternalStore<number | null>(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const times = useMemo(() => getWorldTimes(now), [now]);
  const [index, setIndex] = useState(0);
  const pinned = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const previousIndex = useRef(index);

  useEffect(() => {
    if (open) return;
    pinned.current = false;
    const timer = window.setInterval(() => {
      setIndex(nextWorldClockIndex);
    }, WORLD_CLOCK_ROTATION_MS);
    return () => window.clearInterval(timer);
  }, [open]);

  useEffect(() => {
    const changed = previousIndex.current !== index;
    previousIndex.current = index;
    const content = contentRef.current;
    if (
      !changed ||
      !content?.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const animation = content.animate(
      [
        { transform: "translateY(28px)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1 },
      ],
      { duration: 350, easing: "cubic-bezier(.2,.7,.3,1)" },
    );
    return () => animation.cancel();
  }, [index]);

  function close() {
    pinned.current = false;
    onOpenChange(false);
  }

  const active = times[index];

  return (
    <div
      data-header-world-clock
      className="relative flex h-full w-[124px] shrink-0 items-center @min-[340px]/search:w-[188px]"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onOpenChange(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !pinned.current) close();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          close();
          buttonRef.current?.focus();
        }
      }}
    >
      <span aria-hidden="true" className="h-6 w-px shrink-0 bg-white/15" />
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="World clock — show Lagos, UK and Qatar times"
        className="flex h-full min-w-0 flex-1 items-center gap-1.5 rounded-r-full px-2 text-left text-white transition-colors hover:bg-white/6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#2878EB] @min-[340px]/search:px-2.5"
        onClick={() => {
          if (open && pinned.current) {
            close();
          } else {
            pinned.current = true;
            onOpenChange(true);
          }
        }}
      >
        <span className="flex h-full min-w-0 flex-1 items-center overflow-hidden">
          <span
            ref={contentRef}
            className="flex min-w-0 flex-col items-start justify-center gap-0.5 leading-none whitespace-nowrap @min-[340px]/search:flex-row @min-[340px]/search:items-center @min-[340px]/search:gap-1.5"
          >
            <span
              data-world-clock-time
              className="font-sans text-[13px] font-semibold tracking-[0.02em] tabular-nums text-white"
            >
              {active.time}
            </span>
            <span
              data-world-clock-location
              className="text-[11px] font-medium whitespace-nowrap text-[#75B5FF]"
            >
              {active.name} ({active.abbreviation})
            </span>
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 text-white/50 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Padding bridges the hover gap without changing header dimensions. */}
      <div
        id={menuId}
        hidden={!open}
        className="absolute top-full right-0 z-[96] w-[240px] max-w-[100cqw] pt-2"
      >
        <div className="rounded-xl border border-white/10 bg-[#10151B] p-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.32)]">
          {times.map((city, cityIndex) => (
            <button
              key={city.name}
              type="button"
              aria-pressed={cityIndex === index}
              className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left hover:bg-white/8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#2878EB] ${cityIndex === index ? "bg-[#102A47]" : ""}`}
              onClick={() => {
                setIndex(cityIndex);
                buttonRef.current?.focus();
                close();
              }}
            >
              <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] text-white">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${cityIndex === index ? "bg-[#75B5FF]" : "bg-transparent"}`}
                />
                {city.name}
                <span className="text-[11px] text-white/60">
                  {city.abbreviation}
                </span>
              </span>
              <span className="text-[13px] font-medium whitespace-nowrap tabular-nums text-white">
                {city.time}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
