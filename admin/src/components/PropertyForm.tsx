"use client";

import { FormEvent, type ReactNode, useRef, useState } from "react";
import { Select } from "@/components/Select";
import { uploadPropertyImages } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  parseCommaList,
  titleCase,
  toNumberOrUndefined,
} from "@/lib/format";
import type {
  CreatePropertyPayload,
  Property,
  PropertyStatus,
  PropertyType,
  UpdatePropertyPayload,
} from "@/lib/types";

const TYPES: PropertyType[] = [
  "land",
  "residential",
  "commercial",
  "industrial",
];

const STATUSES: PropertyStatus[] = [
  "draft",
  "listed",
  "fully_funded",
  "sold",
  "archived",
];

const SAMPLE_IMAGES = [
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200",
  "https://images.unsplash.com/photo-1560493676-04071c5fba47?w=1200",
  "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1200",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200",
  "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200",
];

export type PropertyFormMode = "create" | "edit";

interface PropertyFormProps {
  mode: PropertyFormMode;
  initial?: Property;
  submitting?: boolean;
  error?: string | null;
  onSubmit: (
    payload: CreatePropertyPayload | UpdatePropertyPayload,
  ) => Promise<void> | void;
}

function fieldValue(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return "";
  return String(value);
}

export function PropertyForm({
  mode,
  initial,
  submitting,
  error,
  onSubmit,
}: PropertyFormProps) {
  const { token } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [type, setType] = useState<PropertyType>(initial?.type ?? "land");
  const [city, setCity] = useState(initial?.city ?? "");
  const [state, setState] = useState(initial?.state ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [pincode, setPincode] = useState(initial?.pincode ?? "");
  const [totalValue, setTotalValue] = useState(fieldValue(initial?.totalValue));
  const [minInvestment, setMinInvestment] = useState(
    fieldValue(initial?.minInvestment ?? "10000"),
  );
  const [expectedReturnPercent, setExpectedReturnPercent] = useState(
    fieldValue(initial?.expectedReturnPercent ?? "8"),
  );
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [imageUrlDraft, setImageUrlDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [areaSqft, setAreaSqft] = useState(fieldValue(initial?.areaSqft));
  const [bedrooms, setBedrooms] = useState(fieldValue(initial?.bedrooms));
  const [bathrooms, setBathrooms] = useState(fieldValue(initial?.bathrooms));
  const [amenitiesText, setAmenitiesText] = useState(
    (initial?.amenities ?? []).join(", "),
  );
  const [status, setStatus] = useState<PropertyStatus>(
    initial?.status ?? "draft",
  );
  const [listingType, setListingType] = useState(
    initial?.listingType ?? "buy",
  );
  const [featured, setFeatured] = useState(Boolean(initial?.featured));

  const addImages = (urls: string[]) => {
    setImages((prev) => {
      const next = [...prev];
      urls.forEach((url) => {
        const cleaned = url.trim();
        if (cleaned && !next.includes(cleaned)) next.push(cleaned);
      });
      return next;
    });
  };

  const removeImage = (url: string) => {
    setImages((prev) => prev.filter((item) => item !== url));
  };

  const handleAddUrl = () => {
    const cleaned = imageUrlDraft.trim();
    if (!cleaned) return;
    addImages([cleaned]);
    setImageUrlDraft("");
    setMediaError(null);
  };

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    if (!token) {
      setMediaError("Please sign in again to upload images.");
      return;
    }

    setUploading(true);
    setMediaError(null);
    try {
      const urls = await uploadPropertyImages(fileList, token);
      addImages(urls);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setMediaError(
        err instanceof Error ? err.message : "Image upload failed",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const amenities = parseCommaList(amenitiesText);

    if (mode === "create") {
      const payload: CreatePropertyPayload = {
        title: title.trim(),
        description: description.trim(),
        type,
        city: city.trim(),
        state: state.trim(),
        address: address.trim(),
        pincode: pincode.trim() || undefined,
        totalValue: Number(totalValue),
        minInvestment: toNumberOrUndefined(minInvestment),
        expectedReturnPercent: toNumberOrUndefined(expectedReturnPercent),
        images: images.length ? images : undefined,
        areaSqft: toNumberOrUndefined(areaSqft),
        bedrooms: toNumberOrUndefined(bedrooms),
        bathrooms: toNumberOrUndefined(bathrooms),
        amenities: amenities.length ? amenities : undefined,
        status,
        listingType,
        featured,
      };
      await onSubmit(payload);
      return;
    }

    const payload: UpdatePropertyPayload = {
      title: title.trim(),
      description: description.trim(),
      type,
      city: city.trim(),
      state: state.trim(),
      address: address.trim(),
      pincode: pincode.trim() || undefined,
      listingType,
      featured,
      minInvestment: toNumberOrUndefined(minInvestment),
      expectedReturnPercent: toNumberOrUndefined(expectedReturnPercent),
      images,
      areaSqft: toNumberOrUndefined(areaSqft),
      bedrooms: toNumberOrUndefined(bedrooms),
      bathrooms: toNumberOrUndefined(bathrooms),
      amenities,
      status,
    };
    await onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error ? (
        <div className="rounded-md border border-copper/30 bg-copper/10 px-4 py-3 text-sm text-ink">
          {error}
        </div>
      ) : null}

      <section className="space-y-4">
        <SectionHeading
          title="Basics"
          subtitle="Plot title, land type, and listing copy"
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Title" className="md:col-span-2">
            <input
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="field"
              placeholder="Highway Frontage Plots, Ring Road"
            />
          </Field>
          <Field label="Type">
            <Select
              aria-label="Property type"
              value={type}
              onChange={(next) => setType(next as PropertyType)}
              options={TYPES.map((t) => ({
                value: t,
                label: titleCase(t),
              }))}
            />
          </Field>
          <Field label="Status">
            <Select
              aria-label="Property status"
              value={status}
              onChange={(next) => setStatus(next as PropertyStatus)}
              options={STATUSES.map((s) => ({
                value: s,
                label: titleCase(s),
              }))}
            />
          </Field>
          <Field label="Listing type">
            <Select
              aria-label="Listing type"
              value={listingType}
              onChange={setListingType}
              options={[
                { value: "buy", label: "Buy" },
                { value: "sell", label: "Sell" },
                { value: "rent", label: "Rent" },
              ]}
            />
          </Field>
          <Field label="Featured">
            <label className="flex h-[42px] items-center gap-2 rounded-md border border-line bg-white px-3 text-sm">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Show as featured listing
            </label>
          </Field>
          <Field label="Description" className="md:col-span-2">
            <textarea
              required
              minLength={10}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="field resize-y"
              placeholder="Describe the plot/jameen, road access, survey status, and land thesis."
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading title="Location" subtitle="Where the property sits" />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="City">
            <input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="field"
            />
          </Field>
          <Field label="State">
            <input
              required
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="field"
            />
          </Field>
          <Field label="Address" className="md:col-span-2">
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="field"
            />
          </Field>
          <Field label="Pincode">
            <input
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="field"
              placeholder="560001"
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading
          title="Investment"
          subtitle="Valuation and return assumptions"
        />
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Total value (INR)">
            <input
              required={mode === "create"}
              type="number"
              min={1000}
              step="1000"
              value={totalValue}
              onChange={(e) => setTotalValue(e.target.value)}
              className="field"
              disabled={mode === "edit"}
            />
            {mode === "edit" ? (
              <p className="mt-1 text-xs text-ink/45">
                Total value is fixed after creation.
              </p>
            ) : null}
          </Field>
          <Field label="Min investment (INR)">
            <input
              type="number"
              min={1000}
              step="1000"
              value={minInvestment}
              onChange={(e) => setMinInvestment(e.target.value)}
              className="field"
            />
          </Field>
          <Field label="Expected return %">
            <input
              type="number"
              min={0}
              step="0.1"
              value={expectedReturnPercent}
              onChange={(e) => setExpectedReturnPercent(e.target.value)}
              className="field"
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading title="Specs" subtitle="Area and unit details" />
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Area (sqft)">
            <input
              type="number"
              min={0}
              value={areaSqft}
              onChange={(e) => setAreaSqft(e.target.value)}
              className="field"
            />
          </Field>
          <Field label="Bedrooms">
            <input
              type="number"
              min={0}
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="field"
            />
          </Field>
          <Field label="Bathrooms">
            <input
              type="number"
              min={0}
              value={bathrooms}
              onChange={(e) => setBathrooms(e.target.value)}
              className="field"
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading
          title="Property images"
          subtitle="Upload multiple photos or paste image URLs — all appear in the detail slider"
        />

        {mediaError ? (
          <div className="rounded-md border border-copper/30 bg-copper/10 px-4 py-3 text-sm text-ink">
            {mediaError}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-forest px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              disabled={uploading}
              onChange={(e) => handleUpload(e.target.files)}
            />
            {uploading ? "Uploading…" : "Upload images"}
          </label>
          <p className="text-xs text-ink/50">
            Select multiple files at once (JPG, PNG, WEBP — up to 12, 8MB each).
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={imageUrlDraft}
            onChange={(e) => setImageUrlDraft(e.target.value)}
            className="field flex-1"
            placeholder="Or paste an image URL and press Add"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddUrl();
              }
            }}
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="rounded-md border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-forest hover:text-forest"
          >
            Add URL
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_IMAGES.map((url, i) => (
            <button
              key={url}
              type="button"
              className="rounded-lg border border-line bg-sand/50 px-2.5 py-1 text-xs text-ink/70 transition hover:border-forest hover:text-forest"
              onClick={() => addImages([url])}
            >
              Sample {i + 1}
            </button>
          ))}
        </div>

        {images.length === 0 ? (
          <p className="rounded-md border border-dashed border-line bg-white/60 px-4 py-8 text-center text-sm text-ink/45">
            No images yet. Upload files or add URLs to build the gallery slider.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((url, index) => (
              <li
                key={`${url}-${index}`}
                className="group relative overflow-hidden rounded-md border border-line bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Property image ${index + 1}`}
                  className="h-36 w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-ink/70 px-2 py-1.5 text-xs text-cream">
                  <span>Image {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    className="rounded bg-cream/15 px-2 py-0.5 font-medium hover:bg-copper"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Field label="Amenities">
          <input
            value={amenitiesText}
            onChange={(e) => setAmenitiesText(e.target.value)}
            className="field"
            placeholder="Clear title, Road access, Compound wall, Water"
          />
          <p className="mt-1 text-xs text-ink/45">
            Comma-separated tags, e.g. Parking, Gym, 24x7 Security
          </p>
        </Field>
      </section>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button
          type="submit"
          disabled={submitting || uploading}
          className="rounded-md bg-forest px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Saving…"
            : mode === "create"
              ? "Create property"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div>
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      <p className="text-sm text-ink/50">{subtitle}</p>
    </div>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-ink/70">
        {label}
      </span>
      {children}
    </div>
  );
}
