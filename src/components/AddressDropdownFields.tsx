"use client";
import React, { useEffect, useState, useMemo } from "react";
import { MapPin, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import {
  INDIAN_STATES,
  findIndianState,
  getCitiesForState,
  getStatesForPinPrefix,
  isValidIndianPincodeFormat,
  isPincodeValidForState,
} from "@/lib/indiaLocations";

const OTHER_CITY_VALUE = "__OTHER_CITY__";

export default function AddressDropdownFields({
  streetAddress,
  onStreetAddressChange,
  city,
  onCityChange,
  state,
  onStateChange,
  pincode,
  onPincodeChange,
  streetLabel = "Street Address *",
  streetPlaceholder = "House / Flat No., Building, Street Name...",
  compact = false,
}: {
  streetAddress: string;
  onStreetAddressChange: (val: string) => void;
  city: string;
  onCityChange: (val: string) => void;
  state: string;
  onStateChange: (val: string) => void;
  pincode: string;
  onPincodeChange: (val: string) => void;
  streetLabel?: string;
  streetPlaceholder?: string;
  compact?: boolean;
}) {
  const [pinLookupLoading, setPinLookupLoading] = useState(false);
  const [pinStatusMsg, setPinStatusMsg] = useState<{ type: "ok" | "error" | "info"; text: string } | null>(null);
  const [postOffices, setPostOffices] = useState<string[]>([]);
  const [apiCities, setApiCities] = useState<string[]>([]);
  const [customCityMode, setCustomCityMode] = useState(false);
  const [selectedArea, setSelectedArea] = useState("");

  const normalizedState = useMemo(() => findIndianState(state)?.name || "", [state]);

  const baseCities = useMemo(() => getCitiesForState(normalizedState), [normalizedState]);

  const cityOptions = useMemo(() => {
    const merged = Array.from(new Set([...apiCities, ...baseCities].filter(Boolean)));
    return merged.sort((a, b) => a.localeCompare(b));
  }, [apiCities, baseCities]);

  // Keep customCityMode synced if a prefilled city isn't in standard dropdown options
  useEffect(() => {
    if (city && cityOptions.length > 0 && !cityOptions.some((c) => c.toLowerCase() === city.toLowerCase())) {
      setCustomCityMode(true);
    } else if (!city) {
      setCustomCityMode(false);
    }
  }, [city, cityOptions]);

  // Automatic 6-digit Indian PIN code verification & State/City/Locality auto-fill
  useEffect(() => {
    const cleanPin = String(pincode || "").replace(/\D/g, "").slice(0, 6);
    if (cleanPin.length === 0) {
      setPinStatusMsg(null);
      setPostOffices([]);
      setApiCities([]);
      return;
    }

    if (cleanPin.length < 6) {
      setPinStatusMsg({ type: "info", text: "Enter 6-digit Indian PIN code for auto-fill & verification" });
      setPostOffices([]);
      return;
    }

    if (!isValidIndianPincodeFormat(cleanPin)) {
      setPinStatusMsg({ type: "error", text: "Invalid PIN code format (must start with 1–8 and have 6 digits)." });
      setPostOffices([]);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    async function lookupPin() {
      // Immediate offline prefix check first
      const prefixMatches = getStatesForPinPrefix(cleanPin);
      if (normalizedState && !isPincodeValidForState(cleanPin, normalizedState)) {
        const expected = prefixMatches.map((s) => s.name).join(" / ");
        setPinStatusMsg({
          type: "error",
          text: expected
            ? `PIN ${cleanPin} belongs to ${expected}, not ${normalizedState}.`
            : `PIN ${cleanPin} does not match ${normalizedState}.`,
        });
      }

      setPinLookupLoading(true);
      try {
        const timer = setTimeout(() => controller.abort(), 3500);
        const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`, {
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (cancelled) return;
        const json = await res.json();
        const entry = Array.isArray(json) ? json[0] : null;
        if (entry?.Status === "Success" && Array.isArray(entry.PostOffice) && entry.PostOffice.length > 0) {
          const poList = entry.PostOffice;
          const detectedStateRaw = poList[0].State || "";
          const detectedState = findIndianState(detectedStateRaw)?.name || detectedStateRaw;
          const detectedDistricts = Array.from(
            new Set(
              poList
                .flatMap((po: any) => [po.District, po.Region, po.Division])
                .filter((v: any) => typeof v === "string" && v.trim().length > 1)
            )
          ) as string[];
          const primaryCity = poList[0].District || poList[0].Division || "";
          const areas = Array.from(
            new Set(
              poList
                .map((po: any) => po.Name)
                .filter((v: any) => typeof v === "string" && v.trim().length > 1)
            )
          ) as string[];

          setPostOffices(areas);
          setApiCities(detectedDistricts);

          // Auto-select canonical State & City when empty or mismatched
          if (detectedState && findIndianState(detectedState)) {
            onStateChange(detectedState);
          }
          if (primaryCity) {
            setCustomCityMode(false);
            onCityChange(primaryCity);
          }

          setPinStatusMsg({
            type: "ok",
            text: `Verified PIN: ${primaryCity ? `${primaryCity}, ` : ""}${detectedState}`,
          });
        } else if (prefixMatches.length > 0) {
          const fallbackState = normalizedState && isPincodeValidForState(cleanPin, normalizedState)
            ? normalizedState
            : prefixMatches[0].name;
          if (!normalizedState) onStateChange(fallbackState);
          setPinStatusMsg({
            type: "ok",
            text: `PIN ${cleanPin} verified for ${fallbackState}.`,
          });
        } else {
          setPinStatusMsg({
            type: "error",
            text: `PIN code ${cleanPin} could not be recognized in India Post.`,
          });
        }
      } catch {
        if (cancelled) return;
        // Offline / timeout fallback using canonical PIN prefix table
        if (prefixMatches.length > 0) {
          if (!normalizedState) {
            onStateChange(prefixMatches[0].name);
            setPinStatusMsg({
              type: "ok",
              text: `PIN ${cleanPin} matched ${prefixMatches[0].name}. Select your city below.`,
            });
          } else if (isPincodeValidForState(cleanPin, normalizedState)) {
            setPinStatusMsg({
              type: "ok",
              text: `PIN ${cleanPin} verified for ${normalizedState}.`,
            });
          } else {
            setPinStatusMsg({
              type: "error",
              text: `PIN ${cleanPin} belongs to ${prefixMatches.map((s) => s.name).join(" / ")}.`,
            });
          }
        }
      } finally {
        if (!cancelled) setPinLookupLoading(false);
      }
    }

    lookupPin();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [pincode]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStateSelect = (nextState: string) => {
    onStateChange(nextState);
    setCustomCityMode(false);
    setSelectedArea("");
    // Reset city if it doesn't belong to the newly selected state
    const validNextCities = getCitiesForState(nextState);
    if (!validNextCities.some((c) => c.toLowerCase() === city.toLowerCase())) {
      onCityChange("");
    }
    if (isValidIndianPincodeFormat(pincode)) {
      if (nextState && !isPincodeValidForState(pincode, nextState)) {
        const expected = getStatesForPinPrefix(pincode).map((s) => s.name).join(" / ");
        setPinStatusMsg({
          type: "error",
          text: expected
            ? `PIN ${pincode} belongs to ${expected}, not ${nextState}.`
            : `PIN ${pincode} does not match ${nextState}.`,
        });
      } else if (nextState) {
        setPinStatusMsg({ type: "ok", text: `PIN ${pincode} matches ${nextState}.` });
      }
    }
  };

  const handleCitySelect = (val: string) => {
    if (val === OTHER_CITY_VALUE) {
      setCustomCityMode(true);
      onCityChange("");
    } else {
      setCustomCityMode(false);
      onCityChange(val);
    }
  };

  const handleAreaSelect = (areaName: string) => {
    setSelectedArea(areaName);
    if (!areaName) return;
    const current = streetAddress.trim();
    if (!current) {
      onStreetAddressChange(areaName);
    } else if (!current.toLowerCase().includes(areaName.toLowerCase())) {
      onStreetAddressChange(`${current}, ${areaName}`);
    }
  };

  const labelClass = compact
    ? "block text-[10px] text-[#6F6A60] dark:text-[#A8A196] mb-0.5 font-semibold"
    : "block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1 font-bold";

  const fieldClass = compact
    ? "w-full px-2.5 py-2 bg-[#FFFFFF] dark:bg-[#1E1C18] border border-[#E8E1D4] dark:border-[#3D3A32] focus:border-[#B99A5B] rounded-sm text-xs text-[#171717] dark:text-[#FAF8F5] focus:outline-none"
    : "w-full px-3 py-2.5 bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/25 dark:border-[#3D3A32] focus:border-[#B99A5B] rounded-lg text-xs text-[#121110] dark:text-[#FAF8F5] focus:outline-none transition-colors";

  const selectedCityInList =
    !customCityMode &&
    city &&
    cityOptions.find((c) => c.toLowerCase() === city.toLowerCase());

  return (
    <div className="space-y-2.5">
      {/* Row 1: PIN Code (auto-fills State/City/Area) + State Dropdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className={labelClass}>PIN Code *</label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={pincode}
              onChange={(e) => onPincodeChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="e.g. 400001"
              aria-label="PIN Code"
              className={`${fieldClass} pr-8 font-mono`}
            />
            {pinLookupLoading ? (
              <Loader2 className="w-3.5 h-3.5 text-[#B99A5B] animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
            ) : pinStatusMsg?.type === "ok" ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 absolute right-2.5 top-1/2 -translate-y-1/2" />
            ) : pinStatusMsg?.type === "error" ? (
              <AlertCircle className="w-3.5 h-3.5 text-red-600 absolute right-2.5 top-1/2 -translate-y-1/2" />
            ) : null}
          </div>
        </div>

        <div>
          <label className={labelClass}>State / UT *</label>
          <select
            required
            value={normalizedState}
            onChange={(e) => handleStateSelect(e.target.value)}
            aria-label="State or Union Territory"
            className={`${fieldClass} cursor-pointer`}
          >
            <option value="">-- Select State / UT --</option>
            {INDIAN_STATES.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {pinStatusMsg && (
        <p
          className={`text-[11px] font-medium flex items-center gap-1 ${
            pinStatusMsg.type === "error"
              ? "text-red-600 dark:text-red-400"
              : pinStatusMsg.type === "ok"
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-[#6F6A60] dark:text-[#A8A196]"
          }`}
        >
          <MapPin className="w-3 h-3 shrink-0" />
          <span>{pinStatusMsg.text}</span>
        </p>
      )}

      {/* Row 2: Cascading City Dropdown (strictly linked to selected State) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className={labelClass}>City / District *</label>
          <select
            required={!customCityMode}
            disabled={!normalizedState}
            value={customCityMode ? OTHER_CITY_VALUE : selectedCityInList || ""}
            onChange={(e) => handleCitySelect(e.target.value)}
            aria-label="City or District"
            className={`${fieldClass} cursor-pointer disabled:opacity-60`}
          >
            <option value="">
              {normalizedState ? "-- Select City / District --" : "-- Select State first --"}
            </option>
            {cityOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            {normalizedState && <option value={OTHER_CITY_VALUE}>Other City / Town (Type below)</option>}
          </select>

          {customCityMode && (
            <input
              type="text"
              required
              value={city}
              onChange={(e) => onCityChange(e.target.value)}
              placeholder="Enter exact city / town name"
              className={`${fieldClass} mt-1.5`}
            />
          )}
        </div>

        {/* Locality / Area quick-pick dropdown from PIN lookup (or manual indicator) */}
        <div>
          <label className={labelClass}>Area / Post Office Locality</label>
          {postOffices.length > 0 ? (
            <select
              value={selectedArea}
              onChange={(e) => handleAreaSelect(e.target.value)}
              aria-label="Area or Post Office Locality"
              className={`${fieldClass} cursor-pointer`}
            >
              <option value="">-- Select Locality to add --</option>
              {postOffices.map((po) => (
                <option key={po} value={po}>
                  {po}
                </option>
              ))}
            </select>
          ) : (
            <div className={`${fieldClass} text-[#6F6A60] dark:text-[#A8A196] flex items-center opacity-80`}>
              <span>
                {isValidIndianPincodeFormat(pincode)
                  ? "Use Street box below for flat/landmark"
                  : "Enter 6-digit PIN to load localities"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Row 3: House / Building / Street Address */}
      <div>
        <label className={labelClass}>{streetLabel}</label>
        <textarea
          rows={2}
          required
          value={streetAddress}
          onChange={(e) => onStreetAddressChange(e.target.value)}
          placeholder={streetPlaceholder}
          className={fieldClass}
        />
      </div>
    </div>
  );
}
