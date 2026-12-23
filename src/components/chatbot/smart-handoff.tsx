"use client";
import { useState } from "react";
export function SmartHandoff() {
  const [open, setOpen] = useState(false),
    [category, setCategory] = useState("general"),
    [consent, setConsent] = useState(false),
    [code, setCode] = useState(""),
    [status, setStatus] = useState("");
  async function start() {
    setStatus("Creating reference…");
    try {
      const r = await fetch("/api/smart/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, consent }),
      });
      const d = await r.json();
      if (!r.ok || typeof d.code !== "string") throw new Error(d.error);
      setCode(d.code);
      setStatus("");
    } catch {
      setStatus(
        "Reference unavailable. Open Workspace to contact support directly.",
      );
    }
  }
  return (
    <div className="mt-2 text-xs text-[#D1D8E2]">
      <button
        type="button"
        className="font-medium text-[#80B8FF] hover:underline"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        Request human support
      </button>
      {open && (
        <div className="mt-2 space-y-2 rounded-lg border border-[#343C48] p-2">
          <p>
            Sign in to Workspace to create a support ticket. Your chat
            transcript will not be shared.
          </p>
          {!code && (
            <>
              <label className="block">
                Category{" "}
                <select
                  className="ml-2 rounded bg-[#11151B] p-1"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {["general", "service", "project", "billing"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="flex gap-2">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />{" "}
                I agree to share this category with Workspace.
              </label>
              <button
                type="button"
                disabled={!consent || status === "Creating reference…"}
                onClick={() => void start()}
                className="rounded bg-[#0064E0] px-2 py-1 text-white disabled:opacity-50"
              >
                Create reference
              </button>
            </>
          )}
          {code && (
            <>
              <p>
                Copy this one-time reference (expires in 15 minutes), then paste
                it in Client Support.
              </p>
              <input
                aria-label="Support reference"
                readOnly
                value={code}
                className="w-full rounded bg-[#11151B] p-2"
                onFocus={(e) => e.currentTarget.select()}
              />
            </>
          )}
          <a
            href="https://workspace.octalve.com/client/support"
            className="block text-[#80B8FF] underline"
          >
            Open Workspace support
          </a>
          {status && <p role="status">{status}</p>}
        </div>
      )}
    </div>
  );
}
