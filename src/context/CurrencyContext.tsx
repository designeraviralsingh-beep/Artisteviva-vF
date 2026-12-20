"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromInr: number;
  locale: string;
}

export const SUPPORTED_CURRENCIES: CurrencyConfig[] = [
  { code: "INR", symbol: "₹", label: "Indian Rupee (₹)", rateFromInr: 1, locale: "en-IN" },
  { code: "USD", symbol: "$", label: "US Dollar ($)", rateFromInr: 1 / 85, locale: "en-US" },
  { code: "EUR", symbol: "€", label: "Euro (€)", rateFromInr: 1 / 92, locale: "en-IE" },
  { code: "GBP", symbol: "£", label: "British Pound (£)", rateFromInr: 1 / 108, locale: "en-GB" },
];

interface CurrencyContextValue {
  currency: CurrencyCode;
  currencyConfig: CurrencyConfig;
  setCurrency: (code: CurrencyCode) => void;
  convertFromINR: (amountInInr: number) => number;
  formatPrice: (amountInInr: number | string | null | undefined, options?: { prefix?: string; suffix?: string }) => string;
}

const DEFAULT_CONFIG = SUPPORTED_CURRENCIES[0];

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "INR",
  currencyConfig: DEFAULT_CONFIG,
  setCurrency: () => {},
  convertFromINR: (n) => n,
  formatPrice: (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`,
});

export function useCurrency() {
  return useContext(CurrencyContext);
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("INR");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("artisteviva_currency") as CurrencyCode | null;
      if (saved && SUPPORTED_CURRENCIES.some((c) => c.code === saved)) {
        setCurrencyState(saved);
      }
    } catch {}
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    if (!SUPPORTED_CURRENCIES.some((c) => c.code === code)) return;
    setCurrencyState(code);
    try {
      localStorage.setItem("artisteviva_currency", code);
      window.dispatchEvent(new Event("av_currency_change"));
    } catch {}
  }, []);

  const currencyConfig = useMemo(
    () => SUPPORTED_CURRENCIES.find((c) => c.code === currency) || DEFAULT_CONFIG,
    [currency]
  );

  const convertFromINR = useCallback(
    (amountInInr: number) => {
      const numeric = Number(amountInInr);
      if (!isFinite(numeric)) return 0;
      if (currencyConfig.code === "INR") return Math.round(numeric);
      return Number((numeric * currencyConfig.rateFromInr).toFixed(2));
    },
    [currencyConfig]
  );

  const formatPrice = useCallback(
    (amountInInr: number | string | null | undefined, options?: { prefix?: string; suffix?: string }) => {
      const numeric = Number(String(amountInInr ?? 0).replace(/[^\d.-]/g, ""));
      const safeNum = isFinite(numeric) ? numeric : 0;
      let formatted = "";
      if (currencyConfig.code === "INR") {
        formatted = `${currencyConfig.symbol}${Math.round(safeNum).toLocaleString("en-IN")}`;
      } else {
        const converted = safeNum * currencyConfig.rateFromInr;
        const decimals = converted > 0 && converted < 10 ? 2 : 0;
        const rounded = decimals === 0 ? Math.round(converted) : Number(converted.toFixed(decimals));
        formatted = `${currencyConfig.symbol}${rounded.toLocaleString(currencyConfig.locale, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })}`;
      }
      return `${options?.prefix || ""}${formatted}${options?.suffix || ""}`;
    },
    [currencyConfig]
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        currencyConfig,
        setCurrency,
        convertFromINR,
        formatPrice,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}
