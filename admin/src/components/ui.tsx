"use client";

import { LoadingBlock } from "@/components/motion/Motion";

export function LoadingState({ label }: { label: string }) {
  return <LoadingBlock label={label} />;
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-copper/30 bg-copper/10 px-5 py-4 text-sm text-ink">
      {message}
    </div>
  );
}
