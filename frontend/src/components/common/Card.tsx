import type { HTMLAttributes } from "react";

/** The rounded white surface used for almost every block of content. */
export function Card({ className = "", ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-3xl border-2 border-slate-100 bg-white p-5 shadow-sm sm:p-6 ${className}`} {...rest} />;
}
