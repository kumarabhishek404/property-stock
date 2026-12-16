"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

type ImageSliderProps = {
  images: string[];
  alt: string;
  eyebrow?: string;
  title?: string;
};

export default function ImageSlider({
  images,
  alt,
  eyebrow,
  title,
}: ImageSliderProps) {
  const fallback =
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80";
  const slides = images.length ? images : [fallback];
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState<Record<number, boolean>>({});

  const go = useCallback(
    (next: number) => {
      setIndex((prev) => {
        const len = slides.length;
        return (prev + next + len) % len;
      });
    },
    [slides.length],
  );

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => go(1), 5500);
    return () => window.clearInterval(timer);
  }, [go, slides.length]);

  useEffect(() => {
    setIndex(0);
  }, [slides.join("|")]);

  return (
    <div className="relative mb-8 aspect-[21/9] overflow-hidden rounded-2xl bg-sand sm:aspect-[2.4/1]">
      {slides.map((src, i) => (
        <div
          key={`${src}-${i}`}
          className={`absolute inset-0 transition-opacity duration-500 ${
            i === index ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <Image
            src={broken[i] ? fallback : src}
            alt={`${alt} ${i + 1}`}
            fill
            priority={i === 0}
            className="object-cover"
            sizes="100vw"
            onError={() =>
              setBroken((prev) => (prev[i] ? prev : { ...prev, [i]: true }))
            }
          />
        </div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />

      {(eyebrow || title) && (
        <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-20">
          {eyebrow ? (
            <p className="text-sm text-cream/80">{eyebrow}</p>
          ) : null}
          {title ? (
            <h1 className="mt-1 font-heading text-2xl font-semibold text-cream sm:text-4xl">
              {title}
            </h1>
          ) : null}
        </div>
      )}

      {slides.length > 1 ? (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => go(-1)}
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-ink/45 px-3 py-2 text-cream backdrop-blur-sm transition hover:bg-ink/70"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => go(1)}
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-ink/45 px-3 py-2 text-cream backdrop-blur-sm transition hover:bg-ink/70"
          >
            ›
          </button>

          <div className="absolute bottom-3 right-4 z-10 flex items-center gap-1.5 sm:bottom-5">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to image ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-5 bg-cream" : "w-2 bg-cream/45 hover:bg-cream/70"
                }`}
              />
            ))}
          </div>

          <p className="absolute right-4 top-4 rounded-full bg-ink/50 px-2.5 py-1 text-xs font-medium text-cream backdrop-blur-sm">
            {index + 1} / {slides.length}
          </p>
        </>
      ) : null}
    </div>
  );
}
