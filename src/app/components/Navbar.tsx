'use client';   
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Logo from "../assets/logo.png";
import Button from "./Button";

const menuItems = [
  { name: "Beranda", link: "/" },
  { name: "Tempat", link: "/places" },
  { name: "Kenapa FitFind", link: "#why" },
  { name: "Cara Kerja", link: "#how" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-transparent">
      <nav className="max-w-7xl mx-auto  py-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="inline-flex items-center">
              <Image src={Logo} alt="FitFind Logo" width={96} height={40} />
              <span className="sr-only">FitFind</span>
            </Link>
          </div>

          {/* Desktop menu */}
          <div className="hidden md:flex md:items-center md:space-x-8 bg-white/5 px-8 py-4 rounded-full">
            <ul className="flex items-center gap-6">
              {menuItems.map((item) => (
                <li key={item.link}>
                  <Link
                    href={item.link}
                    className="text-white hover:text-gray-300 text-sm font-medium"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <Link href="/contact">
                <Button variant="primary" size="md">Contact Us</Button>
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-slate-800 md:hidden focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                {open ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div className={`${open ? "block" : "hidden"} md:hidden`}>
          <div className="mt-2 pb-4 space-y-1 rounded-b-lg bg-slate-900/80 p-4">
            <ul className="flex flex-col gap-3">
              {menuItems.map((item) => (
                <li key={item.link}>
                  <Link
                    href={item.link}
                    onClick={() => setOpen(false)}
                    className="block text-white hover:text-gray-300 px-3 py-2 rounded-md text-base font-medium"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-slate-800">
              <Link href="/contact" onClick={() => setOpen(false)}>
                <Button variant="primary" size="md" className="w-full">Contact Us</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}