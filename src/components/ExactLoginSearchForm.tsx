"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Globe2, Search } from "lucide-react";

export function ExactLoginSearchForm({
  placeholder = "Enter exact 42 login (e.g. mlakhlil, norminet)...",
  buttonLabel = "Load Profile",
}: {
  placeholder?: string;
  buttonLabel?: string;
}) {
  const router = useRouter();
  const [login, setLogin] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = login.trim().toLowerCase();
    if (!cleaned) return;
    router.push(`/users/${encodeURIComponent(cleaned)}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col sm:flex-row gap-2.5 w-full"
    >
      <div className="relative flex-1">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          className="w-full h-11 pl-10 pr-4 rounded-md bg-black/45 border border-white/15 text-white placeholder:text-slate-400 font-mono text-sm outline-none focus:border-[#00babc] transition-colors"
        />
      </div>
      <button
        type="submit"
        className="h-11 px-5 rounded-md bg-[#00babc] hover:bg-[#00a2a4] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
      >
        <Globe2 className="w-4 h-4" />
        <span>{buttonLabel}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}
