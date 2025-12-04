"use client";

type Props = {
    id: string;
};

export default function AdminActionButtons({ id }: Props) {
    return (
        <div className="flex items-center gap-2">
            <button
                className="text-[11px] px-3 py-1 rounded-full border border-white/15 hover:border-emerald-400 hover:text-emerald-300 transition"
                onClick={() => {
                    window.location.href = `/places/${id}`;
                }}
            >
                Lihat Detail
            </button>

            <button
                className="text-[11px] px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition"
                onClick={() => {
                    window.location.href = `/admin/places/${id}/edit`;
                }}
            >
                Edit
            </button>
        </div>
    )
}
