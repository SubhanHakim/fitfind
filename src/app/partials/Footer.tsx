import Link from 'next/link'
import React from 'react'
import Image from 'next/image'
import Logi from "../assets/logo.png"

export default function Footer() {
    return (
        <footer className="mt-20 border-t border-white/10 bg-neutral-900/40 backdrop-blur-xl">
            <div className="max-w-6xl mx-auto px-6 py-12 grid gap-8 md:grid-cols-3 text-white">

                {/* BRAND */}
                <div className="space-y-3">
                    <Image src={Logi} alt="FitFind Tasik Logo" width={150} height={50} />
                    <p className="text-sm text-gray-400 max-w-xs">
                        Platform pencarian gym & studio pilates di Kota Tasikmalaya untuk
                        membantu kamu menemukan tempat fitness terbaik dengan cepat dan mudah.
                    </p>
                </div>

                {/* NAVIGATION */}
                <div>
                    <h4 className="text-sm font-semibold mb-3">Navigasi</h4>
                    <ul className="space-y-2 text-sm text-gray-400">
                        <li><Link href="/" className="hover:text-emerald-300 transition">Beranda</Link></li>
                        <li><Link href="/product" className="hover:text-emerald-300 transition">Tempat Fitness</Link></li>
                        <li><Link href="#why" className="hover:text-emerald-300 transition">Kenapa FitFind</Link></li>
                        <li><Link href="#how" className="hover:text-emerald-300 transition">Cara Kerja</Link></li>
                    </ul>
                </div>

                {/* CONTACT */}
                <div>
                    <h4 className="text-sm font-semibold mb-3">Kontak</h4>
                    <ul className="space-y-2 text-sm text-gray-400">
                        <li>Email: fitfindtasik@gmail.com</li>
                        <li>Instagram: @fitfind.tasik</li>
                        <li>WhatsApp: 08xxxxxxxxxx</li>
                    </ul>
                </div>

            </div>

            {/* COPYRIGHT */}
            <div className="border-t border-white/5 text-center py-4 text-xs text-gray-500">
                © {new Date().getFullYear()} FitFind Tasik. All rights reserved.
            </div>
        </footer>
    )
}
