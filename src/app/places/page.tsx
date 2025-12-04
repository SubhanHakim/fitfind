import { createClient } from "@supabase/supabase-js";
import PlacesClient from "../components/PlacesClient";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabaseServer = () => createClient(supabaseUrl, supabaseAnonKey);

export type Media = {
    id: string;
    type: "photo" | "video" | "testimonial";
    url: string | null;
    caption: string | null;
};

export type MembershipPlan = {
    id: string;
    name: string;
    price: number;
    billing_period: string;
};

export type Place = {
    id: string;
    name: string;
    type: "gym" | "pilates" | "both";
    description: string | null;
    address: string;
    media: Media[];
    membership_plans: MembershipPlan[];
};

export default async function PlacesPage() {
    const supabase = supabaseServer();

    const { data, error } = await supabase
        .from("places")
        .select(
            `
      id,
      name,
      type,
      description,
      address,
      media ( id, type, url, caption ),
      membership_plans ( id, name, price, billing_period )
    `
        )
        .order("name", { ascending: true });

    if (error) {
        console.error("SUPABASE ERROR (places page):", error.message);
    }

    const places = (data ?? []) as Place[];

    return (
        <main className="min-h-screen bg-black text-white px-4 md:px-8 lg:px-16 py-12">
            <div className="flex justify-start mb-6">
                <Link
                    href="/"
                    aria-label="Kembali ke Beranda"
                    className="inline-flex items-center gap-3 text-sm text-slate-200 bg-slate-900/40 border border-white/6 px-3 py-2 rounded-lg hover:bg-slate-900/60 transition"
                >
                    <ArrowLeft className="w-4 h-4 text-emerald-300" />
                    <span className="hidden sm:inline">Kembali ke Beranda</span>
                    <span className="sm:hidden">Kembali</span>
                </Link>
            </div>

            {/* HEADER SECTION */}
            <section className="max-w-3xl mx-auto text-center mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400/80">
                    FitFind Tasik • Daftar Tempat
                </p>
                <h1 className="mt-3 text-3xl md:text-4xl font-extrabold tracking-tight">
                    Semua Tempat Fitness di Tasikmalaya
                </h1>
                <p className="mt-3 text-sm md:text-base text-gray-200">
                    Jelajahi seluruh gym dan studio pilates yang terdaftar di FitFind Tasik.
                    Bandingkan lokasi, fasilitas, dan harga membership sebelum kamu mulai latihan.
                </p>
            </section>

            <PlacesClient initialPlaces={places} />
        </main>
    );
}
