"use client";

import { useEffect, useState, FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Supabase client (browser)
const supabase = createClient(supabaseUrl, supabaseAnonKey);

type MembershipPlan = {
  id: string;
  name: string;
  price: number | null;
  billing_period: string | null;
};

type MembershipForm = {
  name: string;
  price: string;
  billing_period: string;
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function ManageMembershipPage({ params }: PageProps) {
  const router = useRouter();

  const [placeId, setPlaceId] = useState<string | null>(null);
  const [placeName, setPlaceName] = useState<string>("");
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [form, setForm] = useState<MembershipForm>({
    name: "",
    price: "",
    billing_period: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Ambil data awal: nama tempat + semua membership
  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      setLoading(true);
      setErrorMsg(null);

      const { id } = await params;
      setPlaceId(id);

      // Ambil nama tempat
      const { data: place, error: placeError } = await supabase
        .from("places")
        .select("name")
        .eq("id", id)
        .single();

      if (!mounted) return;

      if (placeError) {
        console.error(placeError);
        setErrorMsg("Gagal mengambil data tempat.");
        setLoading(false);
        return;
      }

      setPlaceName(place?.name ?? "");

      // Ambil membership plans
      const { data: memberships, error: membershipError } = await supabase
        .from("membership_plans")
        .select("id, name, price, billing_period")
        .eq("place_id", id)
        .order("price", { ascending: true });

      if (membershipError) {
        console.error(membershipError);
        setErrorMsg("Gagal mengambil data membership.");
        setPlans([]);
      } else {
        setPlans(memberships || []);
      }

      setLoading(false);
    }

    fetchData();

    return () => {
      mounted = false;
    };
  }, [params]);

  function handleChange(field: keyof MembershipForm, value: string) {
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

    if (!form.name.trim() || !form.price.trim()) {
      setErrorMsg("Nama dan harga membership wajib diisi.");
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    try {
      const priceNumber = Number(form.price.replace(/\./g, "").replace(/,/g, ""));

      const { data, error } = await supabase
        .from("membership_plans")
        .insert({
          place_id: placeId,
          name: form.name,
          price: isNaN(priceNumber) ? null : priceNumber,
          billing_period: form.billing_period || null,
        })
        .select("id, name, price, billing_period")
        .single();

      if (error) {
        console.error(error);
        setErrorMsg(error.message || "Gagal menambah membership.");
        setSaving(false);
        return;
      }

      // tambah ke state
      setPlans((prev) => [...prev, data as MembershipPlan]);

      // reset form
      setForm({
        name: "",
        price: "",
        billing_period: "",
      });

      setSaving(false);
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan tak terduga.");
      setSaving(false);
    }
  }

  async function handleDelete(planId: string) {
    if (!placeId) return;

    const confirmDelete = window.confirm("Yakin ingin menghapus membership ini?");
    if (!confirmDelete) return;

    try {
      const { error } = await supabase
        .from("membership_plans")
        .delete()
        .eq("id", planId)
        .eq("place_id", placeId);

      if (error) {
        console.error(error);
        alert("Gagal menghapus membership.");
        return;
      }

      setPlans((prev) => prev.filter((p) => p.id !== planId));
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menghapus.");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p>Memuat data membership...</p>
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
        <span>Kembali ke Admin</span>
      </button>

      {/* Header */}
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400/80">
          Admin • Membership
        </p>
        <h1 className="mt-2 text-2xl md:text-3xl font-bold">
          Membership untuk: {placeName || "Tanpa Nama"}
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Tambah, perbarui, dan kelola paket membership untuk tempat ini.
        </p>
      </header>

      <section className="grid gap-8 lg:grid-cols-[1.1fr,1.2fr] items-start max-w-5xl">
        {/* FORM TAMBAH MEMBERSHIP */}
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl px-5 py-6 md:px-7 md:py-7">
          <h2 className="text-base md:text-lg font-semibold mb-4">
            Tambah Membership Baru
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Nama Paket
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                required
                placeholder="Contoh: Paket Bulanan Reguler"
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Harga (Rp)
              </label>
              <input
                type="text"
                value={form.price}
                onChange={(e) => handleChange("price", e.target.value)}
                required
                placeholder="Contoh: 250000"
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
              />
              <p className="text-[11px] text-slate-400">
                Masukkan angka saja tanpa “Rp” atau tanda titik. Contoh: <b>250000</b>
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Periode / Keterangan
              </label>
              <input
                type="text"
                value={form.billing_period}
                onChange={(e) => handleChange("billing_period", e.target.value)}
                placeholder="Contoh: per bulan, 12x pertemuan, drop-in, dll."
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
              />
            </div>

            {errorMsg && (
              <p className="text-sm text-red-400 bg-red-950/40 border border-red-500/40 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/40 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{saving ? "Menyimpan..." : "Tambah Membership"}</span>
              </button>
            </div>
          </form>
        </div>

        {/* LIST MEMBERSHIP */}
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl px-5 py-6 md:px-7 md:py-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base md:text-lg font-semibold">
              Daftar Membership
            </h2>
            <span className="text-xs text-slate-400">
              {plans.length} paket
            </span>
          </div>

          {plans.length === 0 ? (
            <p className="text-sm text-slate-400">
              Belum ada membership untuk tempat ini. Tambahkan paket pertama di sebelah kiri.
            </p>
          ) : (
            <div className="space-y-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm"
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-white">
                      {plan.name}
                    </p>
                    <p className="text-xs text-slate-300">
                      {plan.billing_period || "-"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-bold text-emerald-300 text-sm whitespace-nowrap">
                      {plan.price !== null
                        ? `Rp ${plan.price.toLocaleString("id-ID")}`
                        : "Rp -"}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDelete(plan.id)}
                      className="inline-flex items-center justify-center rounded-full border border-red-500/40 bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20 hover:border-red-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
