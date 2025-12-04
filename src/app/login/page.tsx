"use client";

import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabaseClient"; // kalau kamu taruh di src/lib

import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    // kalau sukses, sementara redirect ke home dulu
    router.push("/admin");

  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm bg-slate-900/80 p-6 rounded-xl space-y-4"
      >
        <h1 className="text-xl font-semibold text-center">
          Login Admin FitFind
        </h1>

        <div className="space-y-1">
          <label className="text-sm">Email</label>
          <input
            name="email"
            type="email"
            required
            className="w-full px-3 py-2 rounded-md bg-slate-800 border border-slate-700 text-sm outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm">Password</label>
          <input
            name="password"
            type="password"
            required
            className="w-full px-3 py-2 rounded-md bg-slate-800 border border-slate-700 text-sm outline-none"
          />
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 rounded-md bg-emerald-500 hover:bg-emerald-600 font-semibold text-sm disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
