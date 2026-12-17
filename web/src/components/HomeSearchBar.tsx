"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Select } from "@/components/Select";

const PROPERTY_TYPES = [
  { value: "", label: "All types" },
  { value: "land", label: "Plot / Land" },
  { value: "residential", label: "House / Flat" },
  { value: "commercial", label: "Commercial" },
];

const BUDGET_OPTIONS = [
  { value: "", label: "Any budget" },
  { value: "1000000", label: "Under ₹10L" },
  { value: "2500000", label: "Under ₹25L" },
  { value: "5000000", label: "Under ₹50L" },
  { value: "10000000", label: "Under ₹1 Cr" },
];

export default function HomeSearchBar() {
  const router = useRouter();
  const [city, setCity] = useState("Prayagraj");
  const [locality, setLocality] = useState("");
  const [pincode, setPincode] = useState("");
  const [type, setType] = useState("");
  const [budget, setBudget] = useState("");
  const [locating, setLocating] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (locality) params.set("locality", locality);
    if (pincode) params.set("pincode", pincode);
    if (type) params.set("type", type);
    if (budget) params.set("maxPrice", budget);
    router.push(`/buy?${params.toString()}`);
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setCity("Prayagraj");
        setLocality("Near me");
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const fieldClass =
    "input-field !box-border !h-11 !min-h-11 !py-0 !leading-none";
  const selectClass =
    "[&>button]:!box-border [&>button]:!h-11 [&>button]:!min-h-11 [&>button]:!py-0";

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-lg border border-white/25 bg-white/95 p-3.5 shadow-[0_28px_70px_-30px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:p-4"
    >
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
        <label className="block">
          <span className="label !mb-1.5 !text-[10px]">City</span>
          <input
            className={fieldClass}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
          />
        </label>
        <label className="block">
          <span className="label !mb-1.5 !text-[10px]">Locality</span>
          <input
            className={fieldClass}
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder="Area / locality"
          />
        </label>
        <label className="block">
          <span className="label !mb-1.5 !text-[10px]">PIN</span>
          <input
            className={fieldClass}
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="PIN code"
            inputMode="numeric"
          />
        </label>
        <label className="block">
          <span className="label !mb-1.5 !text-[10px]">Type</span>
          <Select
            aria-label="Property type"
            value={type}
            onChange={setType}
            options={PROPERTY_TYPES}
            className={selectClass}
          />
        </label>
        <label className="block">
          <span className="label !mb-1.5 !text-[10px]">Budget</span>
          <Select
            aria-label="Budget"
            value={budget}
            onChange={setBudget}
            options={BUDGET_OPTIONS}
            className={selectClass}
          />
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            className="btn-primary !box-border !h-11 !min-h-11 w-full !py-0 !leading-none"
          >
            Search properties
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={useCurrentLocation}
        className="mt-3 text-sm font-bold text-primary transition hover:underline"
      >
        {locating ? "Detecting location…" : "📍 Use current location"}
      </button>
    </form>
  );
}
