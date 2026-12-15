"use client";

import { Check, Copy, Eye, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { sendEvent } from "@/lib/client/analytics";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface ShareActionsProps {
  url: string;
  publicId: string;
  recipientName?: string;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.2-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

const subscribe = () => () => undefined;

/** Copy, WhatsApp, native share and preview for a gift link. */
export function ShareActions({ url, publicId, recipientName }: ShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const canShare = useSyncExternalStore(
    subscribe,
    () => typeof navigator.share === "function",
    () => false,
  );
  const greeting = recipientName ? `${recipientName}, I made a little surprise for you.` : "I made a little surprise for you.";
  const text = `${greeting} Open it here: ${url}`;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(text)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.getElementById("share-url") as HTMLInputElement | null;
      input?.select();
      document.execCommand("copy");
    }
    setCopied(true);
    sendEvent({ name: "share_clicked", channel: "copy", publicId });
    window.setTimeout(() => setCopied(false), 2500);
  };

  const share = async () => {
    sendEvent({ name: "share_clicked", channel: "native", publicId });
    try {
      await navigator.share({ title: "A surprise for you", text: greeting, url });
    } catch {
      // Cancelled by the user.
    }
  };

  return (
    <div>
      <label htmlFor="share-url" className="text-sm font-bold text-plum-900">
        Your private link
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="share-url"
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="h-13 min-w-0 flex-1 rounded-2xl border border-line bg-ivory-50 px-4 font-mono text-sm text-plum-900 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12 focus:outline-none"
        />
        <button type="button" onClick={copy} className={buttonClasses({ size: "lg", className: "sm:w-40" })}>
          {copied ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {copied ? "Link copied to clipboard" : ""}
      </p>

      <div className={cn("mt-3 grid gap-2", canShare ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2")}>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => sendEvent({ name: "share_clicked", channel: "whatsapp", publicId })}
          className={buttonClasses({ variant: "secondary", className: "bg-[#e7f8ee] text-[#0b5c33] ring-[#0b5c33]/20" })}
        >
          <WhatsAppIcon className="size-5" />
          Send on WhatsApp
        </a>
        {canShare ? (
          <button type="button" onClick={share} className={buttonClasses({ variant: "secondary" })}>
            <Share2 className="size-4" aria-hidden="true" />
            More options
          </button>
        ) : null}
        <a
          href={`/g/${publicId}`}
          target="_blank"
          rel="noopener"
          onClick={() => sendEvent({ name: "share_clicked", channel: "preview", publicId })}
          className={buttonClasses({ variant: "secondary" })}
        >
          <Eye className="size-4" aria-hidden="true" />
          Preview
        </a>
      </div>
    </div>
  );
}
