"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * 21st.dev — Shimmer Button pattern
 * (https://21st.dev catalog: animated shimmer gradient CTA)
 * A light streak travels across the button surface on a loop.
 */

type ShimmerButtonProps = React.ComponentPropsWithoutRef<"button"> & {
  children: React.ReactNode;
};

export function ShimmerButton({
  children,
  className,
  ...props
}: ShimmerButtonProps) {
  return (
    <button
      className={cn(
        "shimmer-btn relative inline-flex items-center gap-2 overflow-hidden",
        "px-7 py-3.5 font-semibold text-emerald-950",
        "bg-gradient-to-b from-emerald-400 to-emerald-600",
        "border border-emerald-300/60 transition-transform duration-200",
        "hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-emerald-400",
        className,
      )}
      {...props}
    >
      <span className="shimmer-streak" aria-hidden />
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}

export default ShimmerButton;
