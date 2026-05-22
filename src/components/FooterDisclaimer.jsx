import React from "react";

export default function FooterDisclaimer() {
  return (
    <footer className="w-full bg-[#0a0b0d] text-gray-500 border-t border-gray-800 px-6 py-8 text-center text-xs leading-relaxed">
      <div className="max-w-4xl mx-auto space-y-3">
        <p className="text-gray-400 font-semibold tracking-wide uppercase text-[10px]">
          Demo Project Disclaimer
        </p>
        <p>
          This website is a student project created by <strong>William Adade</strong> for educational demonstration purposes only. It is <strong>NOT</strong> affiliated with, associated with, or endorsed by Coinbase.
        </p>
        <p>
          <strong>SECURITY WARNING:</strong> Do not enter real personal data, credit card information, bank details, or your actual email/passwords on this application. All accounts, transactions, balances, and trades are entirely simulated.
        </p>
        <p className="text-[11px] text-gray-600">
          © {new Date().getFullYear()} William Adade Crypto App Project. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
