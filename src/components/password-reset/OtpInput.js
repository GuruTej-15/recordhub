"use client";

import { useEffect, useMemo, useRef } from "react";
import { bodyFont } from "@/lib/typography";

export default function OtpInput({ value = "", onChange, length = 6, disabled = false }) {
  const inputRefs = useRef([]);

  const digits = useMemo(() => {
    const sanitized = String(value || "").replace(/\D/g, "").slice(0, length);
    return Array.from({ length }, (_, index) => sanitized[index] || "");
  }, [value, length]);

  useEffect(() => {
    const firstEmptyIndex = digits.findIndex((digit) => !digit);
    const focusIndex = firstEmptyIndex === -1 ? length - 1 : firstEmptyIndex;

    if (inputRefs.current[focusIndex]) {
      inputRefs.current[focusIndex].focus();
    }
  }, [digits, length]);

  const updateValue = (nextDigits) => {
    onChange(nextDigits.join("").slice(0, length));
  };

  const handleChange = (index, nextValue) => {
    const digit = String(nextValue || "").replace(/\D/g, "").slice(-1);
    if (!digit) {
      const nextDigits = [...digits];
      nextDigits[index] = "";
      updateValue(nextDigits);
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = digit;
    updateValue(nextDigits);

    if (index < length - 1 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      if (inputRefs.current[index - 1]) {
        inputRefs.current[index - 1].focus();
      }
      const nextDigits = [...digits];
      nextDigits[index - 1] = "";
      updateValue(nextDigits);
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;

    const nextDigits = Array.from({ length }, (_, index) => pasted[index] || digits[index] || "");
    updateValue(nextDigits);

    const nextFocus = Math.min(pasted.length, length - 1);
    if (inputRefs.current[nextFocus]) {
      inputRefs.current[nextFocus].focus();
    }
  };

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-3">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            inputRefs.current[index] = node;
          }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          disabled={disabled}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          className={`${bodyFont.className} h-12 rounded-2xl border border-slate-700/80 bg-[#0a1023]/90 text-center text-lg font-semibold text-slate-100 outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-60 sm:h-14 sm:text-xl`}
          aria-label={`OTP digit ${index + 1}`}
        />
      ))}
    </div>
  );
}