"use client";

import { useState, FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Supabase client untuk di browser
const supabase = createClient(supabaseUrl, supabaseAnonKey);

type PlaceForm = {
  name: string;
  type: "gym" | "pilates" | "both";
  address: string;
  description: string;
  priceRange: string;
  latitude: string;
  longitude: string;
  facilities: string;
  contactPhone: string;
  instagram: string;
  website: string;
};

export default function NewPlacePage() {
  const router = useRouter();

  const [form, setForm] = useState<PlaceForm>({
    name: "",
    type: "gym",
    address: "",
    description: "",
    priceRange: "",
    latitude: "",
    longitude: "",
    facilities: "",
    contactPhone: "",
    instagram: "",
    website: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleChange(field: keyof PlaceForm, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase.from("places").insert({
        name: form.name,
        type: form.type,
        address: form.address,
        description: form.description || null,
        price_range: form.priceRange || null,
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null,
        facilities: form.facilities || null,
        contact_phone: form.contactPhone || null,
        instagram: form.instagram || null,
        website: form.website || null,
      });

      if (error) {
        console.error(error);
        setErrorMsg(error.message || "Gagal menambahkan tempat.");
        setLoading(false);
        return;
      }

      // Sukses: balik ke dashboard admin
      router.push("/admin");
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan tak terduga.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen text-white px-4 md:px-10 lg:px-16 py-10">
      {/* Back */}
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-200 hover:text-emerald-300 transition"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Kembali ke Dashboard</span>
      </button>

      {/* Header */}
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400/80">
          Admin • Tempat Baru
        </p>
        <h1 className="mt-2 text-2xl md:text-3xl font-bold">
          Tambah Tempat Fitness
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Isi detail gym atau studio pilates yang ingin ditambahkan ke FitFind Tasik.
        </p>
      </header>

      <section className="max-w-3xl">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl px-5 py-6 md:px-8 md:py-7"
        >
          <div className="space-y-6">
            {/* Informasi Utama */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-5 md:px-6 md:py-6 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-400/70">
                  Informasi Utama
                </p>
                <p className="text-sm text-slate-400">Nama, tipe, alamat, dan deskripsi singkat.</p>
              </div>

              <div className="grid gap-4 md:grid-cols-[1.6fr,0.9fr]">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                    Nama Tempat
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    required
                    placeholder="Contoh: PowerFit Tasikmalaya"
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                    Tipe
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      handleChange("type", e.target.value as PlaceForm["type"])
                    }
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  >
                    <option value="gym">Gym</option>
                    <option value="pilates">Pilates</option>
                    <option value="both">Gym & Pilates</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Alamat Lengkap
                </label>
                <textarea
                  value={form.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  required
                  rows={2}
                  placeholder="Contoh: Jl. Contoh Raya No. 10, Tasikmalaya"
                  className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Deskripsi Singkat
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  rows={3}
                  placeholder="Ceritakan fasilitas utama, suasana, atau keunggulan tempat ini."
                  className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 resize-none"
                />
              </div>
            </div>

            {/* Harga & Koordinat */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-5 md:px-6 md:py-6 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-400/70">
                  Harga & Koordinat
                </p>
                <p className="text-sm text-slate-400">
                  Opsional, tapi berguna agar pengguna tahu estimasi biaya dan posisi di peta.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2 md:col-span-1">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                    Rentang Harga
                  </label>
                  <input
                    type="text"
                    value={form.priceRange}
                    onChange={(e) => handleChange("priceRange", e.target.value)}
                    placeholder="Contoh: 150k - 400k / bulan"
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                    Latitude (opsional)
                  </label>
                  <input
                    type="text"
                    value={form.latitude}
                    onChange={(e) => handleChange("latitude", e.target.value)}
                    placeholder="-7.350xxx"
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                    Longitude (opsional)
                  </label>
                  <input
                    type="text"
                    value={form.longitude}
                    onChange={(e) => handleChange("longitude", e.target.value)}
                    placeholder="108.21xxx"
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
              </div>
            </div>

            {/* Kontak & Sosial */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-5 md:px-6 md:py-6 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-400/70">
                  Kontak & Sosial
                </p>
                <p className="text-sm text-slate-400">
                  Bantu calon member menghubungi tempat ini dengan mudah.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                    Nomor Kontak
                  </label>
                  <input
                    type="text"
                    value={form.contactPhone}
                    onChange={(e) => handleChange("contactPhone", e.target.value)}
                    placeholder="Contoh: +62 812-xxxx-xxxx"
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={form.instagram}
                    onChange={(e) => handleChange("instagram", e.target.value)}
                    placeholder="@fitfindtasik atau https://instagram.com/..."
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                    Website
                  </label>
                  <input
                    type="text"
                    value={form.website}
                    onChange={(e) => handleChange("website", e.target.value)}
                    placeholder="https://contoh.co.id"
                    className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                Link boleh pakai format @username atau URL penuh. Kamu bisa isi salah satu saja.
              </p>
            </div>

            {/* Fasilitas */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-5 md:px-6 md:py-6 space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-400/70">
                  Fasilitas (opsional)
                </p>
                <p className="text-sm text-slate-400">
                  Pisahkan dengan koma atau baris baru untuk mempermudah parsing.
                </p>
              </div>
              <textarea
                value={form.facilities}
                onChange={(e) => handleChange("facilities", e.target.value)}
                rows={3}
                placeholder="Contoh: Parkir luas, Locker, Shower, Personal Trainer, Kelas Zumba"
                className="w-full rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 resize-none"
              />
              <p className="text-[11px] text-slate-500">
                Saat ini disimpan sebagai teks biasa, nanti bisa dikembangkan menjadi list terstruktur.
              </p>
            </div>
          </div>

          {/* Error */}
          {errorMsg && (
            <p className="text-sm text-red-400 bg-red-950/40 border border-red-500/40 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => router.push("/admin")}
              className="rounded-full border border-white/20 px-4 py-2 text-sm text-slate-200 hover:border-slate-300 hover:text-white transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/40 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? "Menyimpan..." : "Simpan Tempat"}</span>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
