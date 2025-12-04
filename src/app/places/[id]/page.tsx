"use client";

import { createClient } from "@supabase/supabase-js";
import { ArrowLeft, Globe, Instagram, ListChecks, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// single client instance (module-level)
const supabase = createClient(supabaseUrl, supabaseAnonKey);

type Media = {
  id: string;
  type: "photo" | "video" | "testimonial";
  url: string | null;
  caption: string | null;
};

type MembershipPlan = {
  id: string;
  name: string;
  price: number | string | null;
  billing_period: string | null;
};

type Place = {
  id: string;
  name: string;
  type: "gym" | "pilates" | "both";
  description: string | null;
  address: string;
  price_range?: string | null;
  facilities?: string | string[] | null;
  contact_phone?: string | null;
  instagram?: string | null;
  website?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  media?: Media[] | null;
  membership_plans?: MembershipPlan[] | null;
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function PlaceDetailPage({ params }: PageProps) {
  const [place, setPlace] = useState<Place | null>(null);
  const [photos, setPhotos] = useState<Media[]>([]);
  const [activeImage, setActiveImage] = useState<string>("/placeholder.jpg");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetchPlace() {
      const { id } = await params;

      const { data, error } = await supabase
        .from("places")
        .select(`
          id,
          name,
          type,
          description,
          address,
          price_range,
          facilities,
          contact_phone,
          instagram,
          website,
          latitude,
          longitude,
          media ( id, type, url, caption ),
          membership_plans ( id, name, price, billing_period )
        `)
        .eq("id", id)
        .single();

      if (!mounted) return;

      if (error || !data) {
        console.error(error);
        setLoading(false);
        return;
      }

      const photoList = data.media?.filter((m: Media) => m.type === "photo" && m.url) ?? [];

      setPlace(data);
      setPhotos(photoList);
      setActiveImage(photoList[0]?.url ?? "/placeholder.jpg");
      setLoading(false);
    }

    fetchPlace();

    return () => {
      mounted = false;
    };
  }, [params]);

  if (loading) {
    return (
      <main className="min-h-screen text-white flex items-center justify-center">
        <p>Loading...</p>
      </main>
    );
  }

  if (!place) {
    return (
      <main className="min-h-screen text-white flex items-center justify-center">
        <p>Tempat tidak ditemukan.</p>
      </main>
    );
  }

  const hasCoords = Boolean(place.latitude) && Boolean(place.longitude);
  const mapSrc = hasCoords
    ? `https://www.google.com/maps?q=${place.latitude},${place.longitude}&hl=id&z=16&output=embed`
    : `https://www.google.com/maps?q=${encodeURIComponent(place.address)}&hl=id&z=16&output=embed`;
  const priceRange = place.price_range?.trim() || null;
  const facilitiesList = (() => {
    const raw = place.facilities;
    if (!raw) return [];

    const fromArray = (list: unknown[]): string[] =>
      list
        .map((item) => (typeof item === "string" ? item.trim() : ""))
        .filter(Boolean);

    if (Array.isArray(raw)) {
      return fromArray(raw);
    }

    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return fromArray(parsed);
        }
      } catch (err) {
        // ignore JSON parse errors and fallback to split below
      }

      return raw
        .split(/[\n,]+/)
        .map((item) => item.trim())
        .filter(Boolean);
    }

    return [];
  })();
  const sanitizedPhone = place.contact_phone?.trim() || null;
  const phoneHref = sanitizedPhone ? `tel:${sanitizedPhone.replace(/[^+\d]/g, "")}` : null;
  const instagramRaw = place.instagram?.trim() || null;
  const instagramHandle = instagramRaw
    ? instagramRaw
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
        .replace(/\/$/, "")
        .replace(/^@/, "")
    : null;
  const instagramDisplay = instagramHandle ? `@${instagramHandle}` : null;
  const instagramUrl = instagramRaw
    ? instagramRaw.startsWith("http")
      ? instagramRaw
      : instagramHandle
      ? `https://instagram.com/${instagramHandle}`
      : null
    : null;
  const websiteRaw = place.website?.trim() || null;
  const websiteUrl = websiteRaw ? (websiteRaw.startsWith("http") ? websiteRaw : `https://${websiteRaw}`) : null;

  return (
    <main className="min-h-screen text-white px-4 md:px-10 lg:px-16 py-10">
      {/* Back */}
      <button
        type="button"
        onClick={() => window.history.back()}
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-200 hover:text-emerald-300 transition"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Kembali</span>
      </button>

      <section className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[1.6fr,1.1fr] items-start">
        {/* Left: Gallery */}
        <div className="space-y-4">
          <div className="grid grid-cols-12 gap-4 items-start">
            {/* Main image (left) */}
            <div className="col-span-12 lg:col-span-8">
              <figure className="relative w-full h-64 sm:h-80 lg:h-[480px] rounded-3xl overflow-hidden bg-slate-900">
                <Image
                  src={activeImage}
                  alt={place.name}
                  fill
                  className="object-cover transition-transform duration-500"
                />
              </figure>
            </div>

            {/* Thumbnails (right) */}
            {photos.length > 0 && (
              <aside className="col-span-12 lg:col-span-4">
                {/* Desktop: vertical stack that fills the same height as the main image */}
                <div
                  className="hidden lg:grid gap-3 h-[480px] overflow-hidden"
                  style={{
                    // grid with equal rows so thumbnails split the height evenly
                    gridTemplateRows: `repeat(${photos.length}, 1fr)`,
                  }}
                >
                  {photos.map((photo, idx) => (
                    <button
                      key={photo.id ?? idx}
                      onClick={() => setActiveImage(photo.url!)}
                      aria-pressed={activeImage === photo.url}
                      aria-label={`Pilih foto ${idx + 1}`}
                      className={`relative w-full rounded-xl overflow-hidden border transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                        activeImage === photo.url
                          ? "ring-2 ring-emerald-400 border-transparent scale-105"
                          : "border-white/10 bg-slate-800/30"
                      }`}
                    >
                      <Image src={photo.url!} alt={`thumbnail-${idx + 1}`} fill className="object-cover" />
                    </button>
                  ))}
                </div>

                {/* Mobile: horizontal scroll squares under the main image */}
                <div className="flex lg:hidden gap-3 overflow-x-auto pt-1">
                  {photos.map((photo, idx) => (
                    <button
                      key={photo.id ?? idx}
                      onClick={() => setActiveImage(photo.url!)}
                      aria-pressed={activeImage === photo.url}
                      aria-label={`Pilih foto ${idx + 1}`}
                      className={`relative w-28 aspect-square rounded-xl overflow-hidden shrink-0 border transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                        activeImage === photo.url ? "ring-2 ring-emerald-400 border-transparent scale-105" : "border-white/10 bg-slate-800/30"
                      }`}
                    >
                      <Image src={photo.url!} alt={`thumbnail-${idx + 1}`} fill className="object-cover" />
                    </button>
                  ))}
                </div>
              </aside>
            )}
          </div>
        </div>

        {/* Right: Info */}
        <div className="space-y-4">
          <span className="inline-flex text-xs px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300">
            {place.type === "gym" ? "Gym" : place.type === "pilates" ? "Pilates" : "Gym & Pilates"}
          </span>

          <h1 className="text-2xl md:text-3xl font-bold">{place.name}</h1>

          <p className="text-sm text-slate-300/90 leading-relaxed">{place.description ?? "Deskripsi belum tersedia."}</p>

          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/70 to-slate-900/30 px-5 py-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl bg-emerald-500/10 p-2">
                <MapPin className="h-4 w-4 text-emerald-300" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">Alamat Lengkap</p>
                <p className="text-sm text-white">{place.address}</p>
              </div>
            </div>

            {priceRange && (
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-emerald-500/10 px-2 py-2">
                  <span className="text-[11px] font-semibold text-emerald-300">Rp</span>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Rentang Harga</p>
                  <p className="text-sm font-semibold text-white">{priceRange}</p>
                </div>
              </div>
            )}

            {(sanitizedPhone || instagramUrl || websiteUrl) && (
              <div className="grid gap-3 md:grid-cols-2">
                {sanitizedPhone && (
                  <a
                    href={phoneHref ?? undefined}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm transition hover:border-emerald-400/60"
                  >
                    <div className="rounded-full bg-emerald-500/15 p-2 text-emerald-300">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">Kontak</p>
                      <p className="font-medium text-white">{sanitizedPhone}</p>
                    </div>
                  </a>
                )}

                {instagramUrl && instagramDisplay && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm transition hover:border-emerald-400/60"
                  >
                    <div className="rounded-full bg-emerald-500/15 p-2 text-emerald-300">
                      <Instagram className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">Instagram</p>
                      <p className="font-medium text-white">{instagramDisplay}</p>
                    </div>
                  </a>
                )}

                {websiteUrl && (
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm transition hover:border-emerald-400/60"
                  >
                    <div className="rounded-full bg-emerald-500/15 p-2 text-emerald-300">
                      <Globe className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">Website</p>
                      <p className="font-medium text-white break-words">{websiteRaw}</p>
                    </div>
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 mt-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ListChecks className="h-4 w-4 text-emerald-300" />
              <span>Fasilitas</span>
            </div>
            {facilitiesList.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {facilitiesList.map((facility, idx) => (
                  <span
                    key={`${facility}-${idx}`}
                    className="rounded-full border border-white/10 bg-slate-900/60 px-3 py-1 text-xs text-slate-200"
                  >
                    {facility}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-400">Belum ada informasi fasilitas.</p>
            )}
          </div>

          {place.membership_plans && place.membership_plans.length > 0 && (
            <div className="mt-5 space-y-3">
              <h2 className="text-lg font-semibold">Paket Membership</h2>
              <div className="space-y-2">
                {place.membership_plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold">{plan.name}</p>
                      <p className="text-xs text-slate-400">{plan.billing_period ?? "-"}</p>
                    </div>
                    <p className="font-bold text-emerald-300 text-base">
                      {plan.price ? `Rp ${Number(plan.price).toLocaleString("id-ID")}` : "-"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="max-w-5xl mx-auto mt-12">
        <h2 className="text-lg md:text-xl font-semibold mb-3">Lokasi di Peta</h2>
        <p className="text-xs md:text-sm text-slate-300 mb-3">
          Gunakan peta di bawah ini untuk melihat perkiraan lokasi <span className="font-semibold">{place.name}</span>.
        </p>

        <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
          <iframe
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-64 md:h-80"
            allowFullScreen
          />
        </div>

        {!hasCoords && (
          <p className="text-[11px] text-slate-400 mt-2">
            Lokasi ditentukan berdasarkan alamat. Koordinat belum diset di database, sehingga posisi bisa sedikit meleset.
          </p>
        )}
      </section>
    </main>
  );
}
