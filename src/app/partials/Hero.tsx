// ...existing code...
"use client";
import Link from "next/link";
import Button from "../components/Button";
import HeroImg from "../assets/hero.png";

export default function Hero() {
  return (
    <section
      className="relative text-white bg-center bg-cover min-h-screen flex items-center"
      style={{
        backgroundImage: `url(${HeroImg.src})`,
      }}
    >
      {/* overlay for contrast */}
      <div className="absolute inset-0 bg-neutral-900/60 pointer-events-none" />

      <div className="relative w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex flex-col items-center text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight uppercase">
            Tingkatkan Perjalanan Fitness Kamu Sekarang
          </h1>

          <p className="mt-4 text-slate-200 text-base sm:text-lg md:text-xl max-w-3xl">
            Temukan gym & studio pilates terbaik di Kota Tasikmalaya dengan mudah dan cepat.
          </p>

          <div className="mt-6 flex w-full sm:w-auto flex-col sm:flex-row gap-3 justify-center">
            <Link href="/places" className="w-full sm:w-auto">
              <Button variant="primary" size="md" className="w-full sm:w-auto">
                Jelajahi Tempat
              </Button>
            </Link>
            <Link href="/contact" className="w-full sm:w-auto">
              <Button variant="ghost" size="md" className="w-full sm:w-auto">
                Hubungi Kami
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
// ...existing code...