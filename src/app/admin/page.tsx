"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { MapPin, Dumbbell, Sparkles, Plus, ClipboardList, ExternalLink } from "lucide-react";
import Link from "next/link";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Client Supabase dipakai di browser
const supabase = createClient(supabaseUrl, supabaseAnonKey);

type Place = {
  id: string;
  name: string;
  type: "gym" | "pilates" | "both";
  address: string;
  description: string | null;
};

export default function AdminDashboard() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPlaces() {
      const { data, error } = await supabase
        .from("places")
        .select("id, name, type, address, description")
        .order("name", { ascending: true });

      if (error) {
        console.error("SUPABASE ERROR:", error.message);
      }

      setPlaces(data || []);
      setLoading(false);
    }

    fetchPlaces();
  }, []);

  const { totalPlaces, totalGym, totalPilates, totalHybrid } = useMemo(() => {
    const gym = places.filter((p) => p.type === "gym" || p.type === "both").length;
    const pilates = places.filter((p) => p.type === "pilates" || p.type === "both").length;
    const hybrid = places.filter((p) => p.type === "both").length;

    return {
      totalPlaces: places.length,
      totalGym: gym,
      totalPilates: pilates,
      totalHybrid: hybrid,
    };
  }, [places]);

  const typeLabel = (type: Place["type"]) =>
    type === "gym" ? "Gym" : type === "pilates" ? "Pilates" : "Gym & Pilates";

  const actionButtons = useMemo(
    () => [
      { label: "Detail", tone: "neutral", getHref: (id: string) => `/places/${id}` },
      { label: "Edit", tone: "neutral", getHref: (id: string) => `/admin/places/${id}/edit` },
      { label: "Membership", tone: "info", getHref: (id: string) => `/admin/places/${id}/memberships` },
      { label: "Media", tone: "success", getHref: (id: string) => `/admin/places/${id}/media` },
    ],
    []
  );

  const actionClassNames: Record<string, string> = {
    neutral: "border-white/15 text-slate-100 hover:border-white/40",
    info: "border-sky-400/30 text-sky-200 hover:border-sky-300",
    success: "border-emerald-400/30 text-emerald-200 hover:border-emerald-300",
  };

  const renderActions = (placeId: string, layout: "grid" | "stack") => (
    <div
      className={
        layout === "grid"
          ? "grid grid-cols-2 gap-2"
          : "flex flex-col items-end gap-2"
      }
    >
      {actionButtons.map((action) => (
        <Link
          key={`${placeId}-${action.label}`}
          href={action.getHref(placeId)}
          className={`inline-flex items-center justify-center rounded-full border px-3 py-1 text-[11px] transition ${
            actionClassNames[action.tone]
          }`}
        >
          {action.label}
        </Link>
      ))}
    </div>
  );

  if (loading) {
    return (
      <main className="min-h-screen text-white flex items-center justify-center">
        <p>Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-white px-4 md:px-10 lg:px-16 py-10">
      {/* HEADER */}
      <header className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl px-6 py-6 md:px-10 md:py-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-400/80">Admin Dashboard</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Kelola FitFind Tasik</h1>
          <p className="mt-2 text-sm text-slate-300/90 max-w-2xl">
            Pantau performa direktori, tambah lokasi baru, dan perbarui informasi gym & studio pilates secara cepat.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/places"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-slate-200 hover:border-white/40"
          >
            <ExternalLink className="h-4 w-4" />
            Lihat Halaman Publik
          </Link>
          <Link
            href="/admin/places/new"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/40 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" /> Tambah Tempat
          </Link>
        </div>
      </header>

      {/* STATS */}
      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Tempat", value: totalPlaces, icon: Sparkles, accent: "from-emerald-500/30" },
          { label: "Gym", value: totalGym, icon: Dumbbell, accent: "from-teal-500/30" },
          { label: "Studio Pilates", value: totalPilates, icon: MapPin, accent: "from-sky-500/30" },
          { label: "Gym & Pilates", value: totalHybrid, icon: ClipboardList, accent: "from-purple-500/30" },
        ].map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl border border-white/10 bg-gradient-to-br ${card.accent} to-slate-900/40 px-5 py-5 flex items-center gap-4`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/30 text-emerald-200">
              <card.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-300">{card.label}</p>
              <p className="text-2xl font-semibold">{card.value}</p>
            </div>
          </div>
        ))}
      </section>

      {/* LIST SECTION */}
      <section className="mt-10 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl px-5 py-6 md:px-8 md:py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Daftar Tempat</h2>
            <p className="text-sm text-slate-400">{totalPlaces} lokasi tersimpan di database.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/places/new"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-200 hover:border-emerald-400"
            >
              <Plus className="h-4 w-4" /> Input Baru
            </Link>
            <Link
              href="/admin/places"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-200 hover:border-white/40"
            >
              <ClipboardList className="h-4 w-4" /> Kelola Semua
            </Link>
          </div>
        </div>

        <div className="mt-6 hidden lg:block">
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-white/5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Nama Tempat</th>
                  <th className="px-5 py-3">Tipe</th>
                  <th className="px-5 py-3">Alamat</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {places.map((place) => (
                  <tr key={place.id} className="hover:bg-slate-900/40">
                    <td className="px-5 py-4 align-top">
                      <p className="font-semibold text-white">{place.name}</p>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {place.description || "Belum ada deskripsi singkat."}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-[11px] uppercase tracking-wide">
                        {typeLabel(place.type)}
                      </span>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <div className="flex items-start gap-2 text-sm text-slate-300">
                        <MapPin className="h-4 w-4 text-emerald-300" />
                        <span className="line-clamp-2">{place.address}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 align-top text-right">
                      {renderActions(place.id, "stack")}
                    </td>
                  </tr>
                ))}

                {places.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-400">
                      Belum ada tempat terdaftar. Mulai dengan menambahkan gym atau studio pilates pertama.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 space-y-4 lg:hidden">
          {places.map((place) => (
            <article key={place.id} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{place.name}</p>
                <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] uppercase tracking-wide">{typeLabel(place.type)}</span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">{place.description || "Belum ada deskripsi singkat."}</p>
              <p className="text-xs text-slate-300 flex items-center gap-1">
                <MapPin className="h-3 w-3 text-emerald-300" />
                <span className="line-clamp-2">{place.address}</span>
              </p>
              <div className="pt-2 border-t border-white/5">
                {renderActions(place.id, "grid")}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
