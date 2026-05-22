import React from "react";

export default function WarningBanner() {
  return (
    <div className="w-full bg-amber-500 text-slate-900 px-4 py-2.5 text-center text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 z-50 border-b border-amber-600 shadow-sm">
      <span className="text-base">⚠️</span>
      <span>
        <strong>STUDENT PROJECT:</strong> This website is a demo/student project created by <strong>William Adade</strong>. It is not affiliated with, authorized, or endorsed by Coinbase. Do not enter real personal, financial, or password credentials.
      </span>
    </div>
  );
}
