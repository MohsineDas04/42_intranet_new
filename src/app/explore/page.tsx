import { Compass } from "lucide-react";
import { ExactLoginSearchForm } from "@/components/ExactLoginSearchForm";

export default function ExplorePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <div className="rounded-lg bg-[#161923] text-white p-8 border border-white/10 shadow-xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-[#00babc]/15 border border-[#00babc]/40 flex items-center justify-center text-[#00babc]">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold">
              Exact 42 User Lookup (Worldwide)
            </h1>
            <p className="text-xs text-slate-400">
              Type any exact 42 login across all global campuses to open their
              full Intra profile page.
            </p>
          </div>
        </div>

        <ExactLoginSearchForm />
      </div>
    </div>
  );
}
