"use client";
import { useState } from "react";
export function SmartFeedback({ token }: { token: string }) {
  const [status, setStatus] = useState("");
  async function submit(rating: string) {
    setStatus("Saving…");
    try {
      const r = await fetch("/api/smart/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, rating }),
      });
      if (!r.ok) throw new Error();
      setStatus("Thank you for your feedback.");
    } catch {
      setStatus("Unable to save. Please retry.");
    }
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#AEB7C3]">
      {status === "Thank you for your feedback." ? (
        <span role="status">{status}</span>
      ) : (
        <>
          <span>Was this helpful?</span>
          {["helpful", "incorrect", "incomplete", "other"].map((r) => (
            <button
              type="button"
              key={r}
              disabled={status === "Saving…"}
              onClick={() => void submit(r)}
              className="rounded border border-[#343C48] px-2 py-1 capitalize hover:text-white disabled:opacity-60"
            >
              {r}
            </button>
          ))}
          {status && <span role="status">{status}</span>}
        </>
      )}
    </div>
  );
}
