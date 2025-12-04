"use client";

import { createClient } from "@supabase/supabase-js";
import { ArrowLeft } from "lucide-react";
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

      const photoList = (data.media?.filter((m: Media) => m.type === "photo" && m.url) ?? []);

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
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p>Loading...</p>
      </main>
    );
  }

  if (!place) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p>Tempat tidak ditemukan.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white px-4 md:px-10 lg:px-16 py-10">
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
                      className={`relative w-28 aspect-square rounded-xl overflow-hiddenshrink-0 border transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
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

          <p className="text-sm text-slate-300">{place.address}</p>

          <p className="text-sm text-slate-300/90 leading-relaxed">{place.description ?? "Deskripsi belum tersedia."}</p>

          {place.membership_plans && place.membership_plans.length > 0 && (
            <div className="mt-5 space-y-3">
              <h2 className="text-lg font-semibold">Paket Membership</h2>
              <div className="space-y-2">
                {place.membership_plans.map((plan) => (
                  <div key={plan.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                    <div>
                      <p className="font-semibold">{plan.name}</p>
                      <p className="text-xs text-slate-400">{plan.billing_period ?? "-"}</p>
                    </div>
                    <p className="font-bold text-emerald-300 text-base">
                      {plan.price ? `Rp ${Number(plan.price).toLocaleString("id-ID")}` : "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}