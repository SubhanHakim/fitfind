const WHY_POINTS = [
    {
        icon: "📋",
        title: "Informasi Lengkap & Jelas",
        description:
            "Lihat deskripsi tempat, fasilitas, foto, dan harga membership dalam satu halaman tanpa perlu tanya sana-sini.",
    },
    {
        icon: "🎯",
        title: "Filter Sesuai Kebutuhan",
        description:
            "Temukan gym atau studio pilates berdasarkan jenis olahraga, harga, dan fasilitas yang kamu inginkan.",
    },
    {
        icon: "📍",
        title: "Fokus Kota Tasikmalaya",
        description:
            "Dirancang khusus untuk warga Tasikmalaya, jadi rekomendasi tempat latihanmu lebih relevan dan dekat.",
    },
];

export default function Why() {
    return (
        <section id="why" className="mt-16 md:mt-20 px-4 md:px-8 lg:px-16 py-12">
            <div className="max-w-5xl mx-auto text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-white">
                    Kenapa Pakai FitFind Tasik?
                </h2>
                <p className="mt-3 text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
                    FitFind membantu kamu menemukan tempat fitness yang paling cocok
                    dengan kebutuhanmu — tanpa ribet, tanpa harus cek satu-satu.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">

                {WHY_POINTS.map((point, index) => {
                    return (
                        <div className="rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl p-5 flex flex-col gap-2" key={index}>
                            <div className="w-9 h-9 rounded-full bg-emerald-400/20 flex items-center justify-center text-emerald-300 text-lg">
                                {point.icon}
                            </div>
                            <h3 className="text-base md:text-lg font-semibold text-white">
                                {point.title}
                            </h3>
                            <p className="text-sm text-gray-300">
                                {point.description}
                            </p>
                        </div>
                    )
                })}
            </div>
        </section>

    );
}
