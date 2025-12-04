"use client";

import { useState, useEffect, FormEvent } from "react";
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
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function EditPlacePage({ params }: PageProps) {
  const router = useRouter();

  const [placeId, setPlaceId] = useState<string | null>(null);
  const [form, setForm] = useState<PlaceForm>({
    name: "",
    type: "gym",
    address: "",
    description: "",
    priceRange: "",
    latitude: "",
    longitude: "",
    facilities: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Ambil data awal dari Supabase
  useEffect(() => {
    let mounted = true;

    async function fetchPlace() {
      setLoading(true);
      setErrorMsg(null);

      const { id } = await params;
      setPlaceId(id);

      const { data, error } = await supabase
        .from("places")
        .select(
          `
          id,
          name,
          type,
          address,
          description,
          price_range,
          latitude,
          longitude,
          facilities
        `
        )
        .eq("id", id)
        .single();

      if (!mounted) return;

      if (error || !data) {
        console.error(error);
        setErrorMsg("Gagal mengambil data tempat.");
        setLoading(false);
        return;
      }

      setForm({
        name: data.name ?? "",
        type: (data.type as PlaceForm["type"]) ?? "gym",
        address: data.address ?? "",
        description: data.description ?? "",
        priceRange: data.price_range ?? "",
        latitude:
          typeof data.latitude === "number" ? String(data.latitude) : "",
        longitude:
          typeof data.longitude === "number" ? String(data.longitude) : "",
        facilities: data.facilities ?? "",
      });

      setLoading(false);
    }

    fetchPlace();

    return () => {
      mounted = false;
    };
  }, [params]);

  function handleChange(field: keyof PlaceForm, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!placeId) {
      setErrorMsg("ID tempat tidak ditemukan.");
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase
        .from("places")
        .update({
          name: form.name,
          type: form.type,
          address: form.address,
          description: form.description || null,
          price_range: form.priceRange || null,
          latitude: form.latitude ? Number(form.latitude) : null,
          longitude: form.longitude ? Number(form.longitude) : null,
          facilities: form.facilities || null,
        })
        .eq("id", placeId);

      if (error) {
        console.error(error);
        setErrorMsg(error.message || "Gagal menyimpan perubahan.");
        setSaving(false);
        return;
      }

      // Sukses → balik ke dashboard admin
      router.push("/admin");
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan tak terduga.");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p>Memuat data tempat...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white px-4 md:px-10 lg:px-16 py-10">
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
          Admin • Edit Tempat
        </p>
        <h1 className="mt-2 text-2xl md:text-3xl font-bold">
          Edit Tempat Fitness
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Perbarui informasi gym atau studio pilates yang sudah terdaftar di FitFind Tasik.
        </p>
      </header>

      <section className="max-w-3xl">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl px-5 py-6 md:px-8 md:py-7"
        >
          {/* Nama + Tipe */}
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
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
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
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
              >
                <option value="gym">Gym</option>
                <option value="pilates">Pilates</option>
                <option value="both">Gym & Pilates</option>
              </select>
            </div>
          </div>

          {/* Alamat */}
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
              className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 resize-none"
            />
          </div>

          {/* Deskripsi */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              Deskripsi Singkat
            </label>
            <textarea
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={3}
              placeholder="Ceritakan fasilitas utama, suasana, atau keunggulan tempat ini."
              className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 resize-none"
            />
          </div>

          {/* Price range + koordinat */}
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
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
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
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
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
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
              />
            </div>
          </div>

          {/* Fasilitas */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              Fasilitas (opsional)
            </label>
            <textarea
              value={form.facilities}
              onChange={(e) => handleChange("facilities", e.target.value)}
              rows={3}
              placeholder="Contoh: Parkir luas, Locker, Shower, Personal Trainer, Kelas Zumba"
              className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 resize-none"
            />
            <p className="text-[11px] text-slate-400">
              Sekarang disimpan sebagai teks biasa. Nanti bisa di-upgrade jadi list fasilitas yang terstruktur.
            </p>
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
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/40 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
