"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { MapPin, Dumbbell, Sparkles } from "lucide-react";
import Link from "next/link";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Client Supabase – dipakai di browser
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

    const totalPlaces = places.length;
    const totalGym = places.filter((p) => p.type === "gym" || p.type === "both").length;
    const totalPilates = places.filter((p) => p.type === "pilates" || p.type === "both").length;

    if (loading) {
        return (
            <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <p>Loading dashboard...</p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-slate-950 text-white px-4 md:px-10 lg:px-16 py-10">
            {/* HEADER */}
            <header className="mb-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400/80">
                        Admin Dashboard
                    </p>
                    <h1 className="mt-2 text-2xl md:text-3xl font-bold">
                        Kelola FitFind Tasik
                    </h1>
                    <p className="mt-1 text-sm text-slate-300">
                        Pantau dan atur daftar gym & studio pilates di Kota Tasikmalaya.
                    </p>
                </div>

                {/* Pakai Link, bukan onClick, biar simple */}
                <Link
                    href="/admin/places/new"
                    className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/40 hover:bg-emerald-400 transition"
                >
                    + Tambah Tempat
                </Link>
            </header>

            {/* STATS CARDS */}
            <section className="grid gap-4 md:grid-cols-3 mb-10">
                <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20">
                        <Sparkles className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-slate-300">
                            Total Tempat
                        </p>
                        <p className="text-xl font-semibold">{totalPlaces}</p>
                    </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20">
                        <Dumbbell className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-slate-300">
                            Gym
                        </p>
                        <p className="text-xl font-semibold">{totalGym}</p>
                    </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20">
                        <MapPin className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-slate-300">
                            Studio Pilates
                        </p>
                        <p className="text-xl font-semibold">{totalPilates}</p>
                    </div>
                </div>
            </section>

            {/* LIST TEMPAT */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg md:text-xl font-semibold">
                        Daftar Tempat Terdaftar
                    </h2>
                    <span className="text-xs text-slate-400">
                        {totalPlaces} tempat ditampilkan
                    </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {places.map((place) => (
                        <article
                            key={place.id}
                            className="group rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-4 flex flex-col gap-3 hover:border-emerald-400/70 hover:shadow-[0_18px_45px_rgba(16,185,129,0.25)] transition"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1">
                                    <h3 className="font-semibold text-base md:text-lg line-clamp-2">
                                        {place.name}
                                    </h3>
                                    <p className="text-xs text-slate-300 flex items-center gap-1">
                                        <MapPin className="h-3 w-3 text-emerald-400" />
                                        <span className="line-clamp-1">{place.address}</span>
                                    </p>
                                </div>
                                <span className="rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wide bg-emerald-500/15 text-emerald-300">
                                    {place.type === "gym"
                                        ? "Gym"
                                        : place.type === "pilates"
                                            ? "Pilates"
                                            : "Gym & Pilates"}
                                </span>
                            </div>

                            <p className="text-xs text-slate-300/90 line-clamp-2">
                                {place.description || "Belum ada deskripsi singkat."}
                            </p>

                            <div className="mt-1 flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                                <div className="text-[11px] text-slate-400">
                                    ID:{" "}
                                    <span className="font-mono text-[11px]">
                                        {place.id.slice(0, 8)}…
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Link
                                        href={`/places/${place.id}`}
                                        className="text-[11px] px-3 py-1 rounded-full border border-white/15 hover:border-emerald-400 hover:text-emerald-300 transition"
                                    >
                                        Detail
                                    </Link>

                                    <Link
                                        href={`/admin/places/${place.id}/edit`}
                                        className="text-[11px] px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition"
                                    >
                                        Edit
                                    </Link>

                                    <Link
                                        href={`/admin/places/${place.id}/memberships`}
                                        className="text-[11px] px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 transition"
                                    >
                                        Membership
                                    </Link>

                                    <Link
                                        href={`/admin/places/${place.id}/media`}
                                        className="text-[11px] px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 transition"
                                    >
                                        Media
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                    {places.length === 0 && (
                        <p className="text-sm text-slate-400 col-span-full">
                            Belum ada tempat yang terdaftar. Mulai dengan menambahkan gym atau
                            studio pilates pertama kamu.
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}
