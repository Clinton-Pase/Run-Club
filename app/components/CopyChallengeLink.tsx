"use client";

import { useState } from "react";

export default function CopyChallengeLink({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  const [manualLink, setManualLink] = useState("");

  async function copyLink() {
    const url = new URL(
      `/challenges/${encodeURIComponent(id)}`,
      window.location.origin,
    ).href;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setManualLink("");
    } catch {
      setCopied(false);
      setManualLink(url);
    }
  }

  return (
    <div className="mt-3 text-[#031429]">
      <button
        type="button"
        onClick={copyLink}
        className="rounded-lg border border-zinc-300 px-4 py-3 text-sm font-bold hover:bg-zinc-100"
      >
        {copied ? "Link copied!" : "Copy invite link"}
      </button>

      {manualLink && (
        <input
          aria-label="Copy this challenge invite link"
          className="mt-2 block w-full rounded border p-2"
          readOnly
          value={manualLink}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}