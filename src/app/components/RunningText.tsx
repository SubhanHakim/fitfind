"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

type RunningTextProps = {
  angle?: number;            // derajat miring
  bgClass?: string;          // warna background
  borderClass?: string;      // warna border
  reverse?: boolean;         // arah kebalikan
  items?: string[];          // teks custom
};

const DEFAULT_ITEMS = ["GYM", "FITFIND", "PILATES", "CARDIO", "CLASSES"];
const SPEED_PX_PER_SEC = 120;

export default function RunningText({
  angle = -10,
  bgClass = "bg-emerald-400",
  borderClass = "border-emerald-500",
  reverse = false,
  items = DEFAULT_ITEMS,
}: RunningTextProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;

    const wrapEl = wrap;
    const trackEl = track;
    const originalHTML = trackEl.innerHTML;

    let tween: gsap.core.Tween | null = null;

    const build = () => {
      // reset isi ke versi awal
      trackEl.innerHTML = originalHTML;

      // gandakan sampai panjang
      while (trackEl.scrollWidth < wrapEl.clientWidth * 2) {
        trackEl.innerHTML += originalHTML;
      }

      const halfWidth = trackEl.scrollWidth / 2;

      gsap.set(trackEl, { x: 0 });

      tween = gsap.to(trackEl, {
        x: reverse ? halfWidth : -halfWidth,      // arah kiri/kanan
        duration: halfWidth / SPEED_PX_PER_SEC,
        ease: "none",
        repeat: -1,
      });
    };

    build();

    const onResize = () => {
      if (tween) {
        tween.kill();
        tween = null;
      }
      build();
    };

    window.addEventListener("resize", onResize);

    return () => {
      if (tween) {
        tween.kill();
        tween = null;
      }
      window.removeEventListener("resize", onResize);
      // jangan otak-atik innerHTML di cleanup
    };
  }, [reverse]);

  return (
    <div className="relative w-full h-24 md:h-28 overflow-hidden pointer-events-none">
      <div
        ref={wrapRef}
        className="absolute -inset-x-16 top-1/2 -translate-y-1/2"
      >
        <div
          className={`${bgClass} border-y-4 ${borderClass} shadow-[0_10px_25px_rgba(0,0,0,0.45)]`}
          style={{
            transform: `rotate(${angle}deg)`,
            transformOrigin: "center",
          }}
        >
          <div className="-skew-x-12">
            <div ref={trackRef} className="flex skew-x-12 py-3">
              {items.map((text, index) => (
                <span
                  key={`a-${index}`}
                  className="inline-block mx-10 text-lg md:text-xl font-extrabold uppercase text-white tracking-[0.35em]"
                >
                  {text}
                </span>
              ))}
              {items.map((text, index) => (
                <span
                  key={`b-${index}`}
                  className="inline-block mx-10 text-lg md:text-xl font-extrabold uppercase text-white tracking-[0.35em]"
                >
                  {text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
