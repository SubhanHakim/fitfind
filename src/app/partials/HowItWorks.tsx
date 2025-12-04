const STEPS = [
  {
    step: "01",
    title: "Cari & Filter Tempat",
    description:
      "Masukkan kata kunci, pilih jenis olahraga (gym/pilates), dan filter berdasarkan harga atau fasilitas.",
  },
  {
    step: "02",
    title: "Lihat Detail Lengkap",
    description:
      "Baca deskripsi, cek foto, lihat kisaran harga membership, dan pastikan tempatnya cocok dengan kebutuhanmu.",
  },
  {
    step: "03",
    title: "Datangi / Hubungi Tempat",
    description:
      "Gunakan informasi alamat dan kontak untuk langsung datang atau menghubungi tempat fitness pilihanmu.",
  },
];

export default function HowItWorks() {
  return (
    <section className="mt-16 md:mt-20 px-4 md:px-8 lg:px-16">
      <div className="max-w-4xl mx-auto text-center mb-10">
        <h2 className="text-2xl md:text-3xl font-bold text-white">
          Cara Kerja FitFind Tasik
        </h2>
        <p className="mt-3 text-sm md:text-base text-gray-300">
          FitFind dirancang agar kamu bisa menemukan tempat fitness yang pas
          hanya dalam beberapa langkah sederhana.
        </p>
      </div>

      <div className="max-w-4xl mx-auto grid gap-5 md:gap-6">
        {STEPS.map((item) => (
          <div
            key={item.step}
            className="
              relative
              rounded-2xl
              bg-white/5
              border border-white/10
              backdrop-blur-xl
              px-4 py-4 md:px-6 md:py-5
              flex gap-4 md:gap-6
              items-start
              transition-transform transition-shadow
              duration-300
              hover:-translate-y-1
              hover:shadow-[0_20px_50px_rgba(15,23,42,0.75)]
            "
          >
            {/* Badge step */}
            <div className="flex-shrink-0">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-emerald-400/15 flex items-center justify-center">
                <span className="text-sm md:text-base font-semibold text-emerald-300">
                  {item.step}
                </span>
              </div>
            </div>

            {/* Text */}
            <div>
              <h3 className="text-base md:text-lg font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-gray-300">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
