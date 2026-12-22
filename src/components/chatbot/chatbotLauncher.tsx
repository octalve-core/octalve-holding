"use client";

import Image from "next/image";
import OctalveSmartWindow from "./octalve-smart-window";
import { useOctalveSmart } from "./octalve-smart-provider";

export default function ChatbotLauncher() {
  const { isOpen, openChat, hasUnread } = useOctalveSmart();
  return (
    <>
      <button
        id="octalve-smart-launcher"
        type="button"
        onClick={() => openChat()}
        hidden={isOpen}
        className={`fixed z-[85] h-[60px] w-[60px] items-center justify-center rounded-full bg-[#0B0D10] shadow-[0_10px_32px_rgba(0,0,0,0.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80B8FF] ${isOpen ? "hidden" : "inline-flex"}`}
        style={{
          bottom: "max(16px, env(safe-area-inset-bottom))",
          right: "max(16px, env(safe-area-inset-right))",
        }}
        aria-label={
          hasUnread ? "Open Octalve Smart: new response" : "Open Octalve Smart"
        }
        aria-expanded={isOpen}
        aria-controls={isOpen ? "octalve-smart-panel" : undefined}
        title="Open Octalve Smart"
      >
        <Image
          src="/smarticon/octalvesmart.png"
          alt=""
          width={60}
          height={60}
          priority
          className="h-full w-full rounded-full object-contain"
        />
        {hasUnread && (
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 h-3.5 w-3.5 rounded-full border-2 border-[#0B0D10] bg-[#80B8FF]"
          />
        )}
      </button>
      <OctalveSmartWindow />
    </>
  );
}
