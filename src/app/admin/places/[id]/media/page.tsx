"use client";

import { useEffect, useState, FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";
import { ArrowLeft, Loader2, Trash2, Upload, ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Supabase client (browser)
const supabase = createClient(supabaseUrl, supabaseAnonKey);

type MediaRow = {
  id: string;
  type: "photo";
  url: string | null;
  caption: string | null;
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function ManageMediaPage({ params }: PageProps) {
  const router = useRouter();

  const [placeId, setPlaceId] = useState<string | null>(null);
  const [placeName, setPlaceName] = useState<string>("");
  const [mediaList, setMediaList] = useState<MediaRow[]>([]);

  // form state
  const [file, setFile] = useState<File | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [caption, setCaption] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Ambil nama tempat + daftar media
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

      // Ambil media
      const { data: media, error: mediaError } = await supabase
        .from("media")
        .select("id, type, url, caption")
        .eq("place_id", id)
        .eq("type", "photo")
        .order("id", { ascending: false });

      if (mediaError) {
        console.error(mediaError);
        setErrorMsg("Gagal mengambil data media.");
        setMediaList([]);
      } else {
        setMediaList((media || []) as MediaRow[]);
      }

      setLoading(false);
    }

    fetchData();

    return () => {
      mounted = false;
    };
  }, [params]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!placeId) {
      setErrorMsg("ID tempat tidak ditemukan.");
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    try {
      if (!file && !urlInput.trim()) {
        setErrorMsg("Isi file foto atau URL gambar terlebih dahulu.");
        setSaving(false);
        return;
      }

      let finalUrl: string | null = null;

      if (file) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const filePath = `${placeId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("fitfind-media")
          .upload(filePath, file);

        if (uploadError) {
          console.error(uploadError);
          setErrorMsg("Gagal mengupload file ke storage.");
          setSaving(false);
          return;
        }

        const { data: publicUrlData } = supabase.storage
          .from("fitfind-media")
          .getPublicUrl(filePath);

        finalUrl = publicUrlData.publicUrl;
      } else {
        finalUrl = urlInput.trim();
      }

      const { data, error } = await supabase
        .from("media")
        .insert({
          place_id: placeId,
          type: "photo",
          url: finalUrl,
          caption: caption || null,
        })
        .select("id, type, url, caption")
        .single();

      if (error) {
        console.error(error);
        setErrorMsg(error.message || "Gagal menyimpan media.");
        setSaving(false);
        return;
      }

      // Tambah ke list di UI
      setMediaList((prev) => [data as MediaRow, ...prev]);

      // Reset form
      setFile(null);
      setUrlInput("");
      setCaption("");

      setSaving(false);
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan tak terduga.");
      setSaving(false);
    }
  }

  async function handleDelete(mediaId: string) {
    if (!placeId) return;

    const sure = window.confirm("Yakin ingin menghapus media ini?");
    if (!sure) return;

    try {
      const { error } = await supabase
        .from("media")
        .delete()
        .eq("id", mediaId)
        .eq("place_id", placeId);

      if (error) {
        console.error(error);
        alert("Gagal menghapus media.");
        return;
      }

      setMediaList((prev) => prev.filter((m) => m.id !== mediaId));
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menghapus media.");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen text-white flex items-center justify-center">
        <p>Memuat data media...</p>
      </main>
    );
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
        <span>Kembali ke Admin</span>
      </button>

      {/* Header */}
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400/80">
          Admin • Media
        </p>
        <h1 className="mt-2 text-2xl md:text-3xl font-bold">
          Media untuk: {placeName || "Tanpa Nama"}
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Kelola galeri foto untuk tempat ini.
        </p>
      </header>

      <section className="grid gap-8 xl:grid-cols-[1.1fr,1.3fr] items-start max-w-6xl">
        {/* FORM TAMBAH MEDIA */}
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl px-5 py-6 md:px-7 md:py-7">
          <h2 className="text-base md:text-lg font-semibold mb-4">
            Tambah Foto Baru
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Upload Foto
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-slate-900/60 px-3 py-4 text-xs text-slate-300 hover:border-emerald-400 hover:bg-slate-900 transition">
                  <Upload className="w-4 h-4" />
                  <span>
                    Pilih file gambar (opsional) untuk di-upload ke storage Supabase
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      setFile(e.target.files?.[0] ? e.target.files[0] : null)
                    }
                  />
                </label>
                {file && (
                  <p className="text-[11px] text-emerald-300">
                    File dipilih: <b>{file.name}</b>
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  atau URL Gambar
                </label>
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://contoh.com/gambar.jpg"
                  className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                />
                <p className="text-[11px] text-slate-400">
                  Isi salah satu: upload file <b>atau</b> masukkan URL gambar.
                </p>
              </div>
            </div>

            {/* Caption / deskripsi */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Caption / Deskripsi
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
                placeholder="Teks singkat pendukung foto ini (opsional)."
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 resize-none"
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
                <span>{saving ? "Menyimpan..." : "Tambah Media"}</span>
              </button>
            </div>
          </form>
        </div>

        {/* LIST MEDIA */}
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl px-5 py-6 md:px-7 md:py-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base md:text-lg font-semibold">
              Media Terdaftar
            </h2>
            <span className="text-xs text-slate-400">
              {mediaList.length} item
            </span>
          </div>

          {mediaList.length === 0 ? (
              <p className="text-sm text-slate-400">
              Belum ada foto untuk tempat ini. Tambahkan foto dari form di kiri.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mediaList.map((m) => (
                <div
                  key={m.id}
                  className="group rounded-2xl border border-white/10 bg-slate-900/70 overflow-hidden flex flex-col"
                >
                  {/* Preview */}
                  <div className="relative w-full h-32 bg-slate-800">
                    {m.url ? (
                      <Image
                        src={m.url}
                        alt={m.caption || "media-photo"}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-slate-300 px-3 text-center">
                        <span>Belum ada preview</span>
                      </div>
                    )}

                    <span className="absolute left-2 top-2 rounded-full bg-neutral-900/60 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-200 flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" />
                      Foto
                    </span>
                  </div>

                  {/* Caption + Action */}
                  <div className="flex flex-1 flex-col justify-between px-3 py-3 gap-2">
                    <p className="text-xs text-slate-200 line-clamp-3">
                      {m.caption || "(Tanpa caption)"}
                    </p>

                    {m.url && (
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-emerald-300 hover:underline break-all"
                      >
                        {m.url}
                      </a>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleDelete(m.id)}
                        className="inline-flex items-center justify-center rounded-full border border-red-500/40 bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20 hover:border-red-400 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
