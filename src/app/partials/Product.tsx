import { createClient } from "@supabase/supabase-js";
import Image from "next/image";
import Link from "next/link";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabaseServer = () => createClient(supabaseUrl, supabaseAnonKey);

type Media = {
    id: string;
    type: "photo" | "video" | "testimonial";
    url: string | null;
    caption: string | null;
};

type MembershipPlan = {
    id: string;
    name: string;
    price: number;
    billing_period: string;
};

type Place = {
    id: string;
    name: string;
    type: "gym" | "pilates" | "both";
    description: string | null;
    address: string;
    media: Media[];
    membership_plans: MembershipPlan[];
};



export default async function Product() {
    const supabase = supabaseServer();

    function getCoverPhoto(place: Place) {
        const photo = place.media.find((m) => m.type === "photo");
        return photo?.url || "/placeholder.jpg";
    }

    function getMinPrice(place: Place) {
        if (place.membership_plans.length === 0) return null;
        const prices = place.membership_plans.map((p) => Number(p.price));
        return Math.min(...prices);
    }

    const { data: places, error } = await supabase
        .from("places")
        .select(`
    id,
    name,
    type,
    description,
    address,
    media ( id, type, url, caption ),
    membership_plans ( id, name, price, billing_period )
  `)
        .order("name", { ascending: true })
        .limit(3);
    if (error) {
        console.error("SUPABASE ERROR:", error.message);
    }


    return (
        <main className="min-h-screen  text-white px-4 md:px-8 lg:px-16 py-12">
            <div className="flex flex-col items-center text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                    Temukan Tempat Fitness <br /> Terbaik di Tasikmalaya
                </h1>

                <p className="mt-3 max-w-xl text-sm md:text-base text-gray-200">
                    Jelajahi gym dan studio pilates pilihan lengkap dengan foto, fasilitas, dan harga membership yang transparan.
                </p>

            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {places?.map((place: Place) => {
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
            <div className="flex justify-center mt-12">
                <Link
                    href="/places"
                    className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 py-3 text-sm md:text-base font-semibold text-white backdrop-blur-md transition hover:bg-white/20 hover:border-emerald-400"
                >
                    <span>Lihat Semua Tempat</span>
                    <span className="transition group-hover:translate-x-1">→</span>
                </Link>
            </div>
        </main>
    );

}
