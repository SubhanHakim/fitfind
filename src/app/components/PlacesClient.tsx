"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Place } from "@/app/places/page";

type FilterType = "all" | "gym" | "pilates" | "both";

type Props = {
    initialPlaces: Place[];
};

function getCoverPhoto(place: Place) {
    const photo = place.media.find((m) => m.type === "photo" && m.url);
    return photo?.url || "/placeholder.jpg";
}

function getMinPrice(place: Place) {
    if (!place.membership_plans || place.membership_plans.length === 0) return null;
    const prices = place.membership_plans.map((p) => Number(p.price));
    return Math.min(...prices);
}
export default function PlacesClient({ initialPlaces }: Props) {
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState<FilterType>("all");

    const filteredPlaces = useMemo(() => {
        const q = search.trim().toLowerCase();

        return initialPlaces.filter((place) => {
            // filter type
            if (typeFilter !== "all" && place.type !== typeFilter) {
                return false;
            }

            // search name / address / description
            if (!q) return true;

            const haystack = `${place.name} ${place.address} ${place.description ?? ""}`.toLowerCase();
            return haystack.includes(q);
        });
    }, [initialPlaces, search, typeFilter]);


    return (
        <section className="max-w-6xl mx-auto">
            {/* FILTER BAR */}
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                {/* Search */}
                <div className="w-full md:w-1/2">
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-300 mb-1 block">
                        Cari tempat
                    </label>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama gym, studio pilates, atau alamat..."
                        className="w-full rounded-full bg-slate-900/80 border border-white/10 px-4 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                    />
                </div>

                {/* Filter type */}
                <div className="flex flex-wrap gap-2 md:justify-end">
                    <FilterChip
                        label="Semua"
                        active={typeFilter === "all"}
                        onClick={() => setTypeFilter("all")}
                    />
                    <FilterChip
                        label="Gym"
                        active={typeFilter === "gym"}
                        onClick={() => setTypeFilter("gym")}
                    />
                    <FilterChip
                        label="Pilates"
                        active={typeFilter === "pilates"}
                        onClick={() => setTypeFilter("pilates")}
                    />
                    <FilterChip
                        label="Gym & Pilates"
                        active={typeFilter === "both"}
                        onClick={() => setTypeFilter("both")}
                    />
                </div>
            </div>

            {/* Info jumlah hasil */}
            <div className="flex items-center justify-between mb-4 text-xs text-slate-400">
                <span>
                    Menampilkan{" "}
                    <span className="text-emerald-300 font-semibold">
                        {filteredPlaces.length}
                    </span>{" "}
                    dari {initialPlaces.length} tempat
                </span>
            </div>

            {/* LIST / GRID */}
            {filteredPlaces.length === 0 ? (
                <p className="text-center text-sm text-slate-300 mt-8">
                    Tidak ada tempat yang cocok dengan pencarian / filter kamu.
                </p>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredPlaces.map((place) => {
                        const cover = getCoverPhoto(place);
                        const minPrice = getMinPrice(place);

                        return (
                            <Link href={`/places/${place.id}`} key={place.id}>
                                <div
                                    className="group rounded-3xl bg-white/10 border border-white/15 shadow-[0_18px_45px_rgba(15,23,42,0.55)] 
                             backdrop-blur-xl px-5 pt-5 pb-6 flex flex-col gap-4 
                             transition-transform transition-shadow duration-300 
                             hover:-translate-y-1.5 hover:shadow-[0_26px_65px_rgba(15,23,42,0.9)] cursor-pointer"
                                >
                                    {/* IMAGE */}
                                    <div className="relative rounded-2xl bg-slate-900/40 overflow-hidden aspect-[4/3]">
                                        <Image
                                            src={cover}
                                            alt={place.name}
                                            width={400}
                                            height={300}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />

                                        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />

                                        {/* BADGE */}
                                        <div className="absolute top-4 right-4">
                                            <span className="rounded-full bg-emerald-300/95 text-emerald-900 text-xs md:text-sm font-bold px-4 py-1 shadow">
                                                {place.type === "gym"
                                                    ? "Gym"
                                                    : place.type === "pilates"
                                                        ? "Pilates"
                                                        : "Gym & Pilates"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* NAME + PRICE */}
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 space-y-1">
                                            <h3 className="text-lg md:text-xl font-bold text-white leading-snug line-clamp-2">
                                                {place.name}
                                            </h3>
                                            <p className="text-xs md:text-sm text-gray-300 line-clamp-1">
                                                {place.address}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-base md:text-lg font-extrabold text-emerald-300">
                                                {minPrice ? `Rp ${minPrice.toLocaleString("id-ID")}` : "—"}
                                            </p>
                                            <p className="text-[11px] text-slate-400">Mulai dari</p>
                                        </div>
                                    </div>

                                    {/* RATING (dummy) */}
                                    <div className="flex items-center gap-2 text-xs md:text-sm text-emerald-300">
                                        <span className="text-emerald-400 text-base">★</span>
                                        <span className="font-semibold">4.9</span>
                                        <span className="text-gray-400 text-xs">(120+ review)</span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </section>
    );
}


type ChipProps = {
    label: string;
    active: boolean;
    onClick: () => void;
};

function FilterChip({ label, active, onClick }: ChipProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition
      ${active
                    ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                    : "bg-slate-900/70 border-white/15 text-slate-200 hover:border-emerald-400 hover:text-emerald-200"
                }`}
        >
            {label}
        </button>
    );
}
