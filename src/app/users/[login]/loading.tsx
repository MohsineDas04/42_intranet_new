export default function LoadingProfile() {
  return (
    <div className="animate-pulse">
      <div className="bg-[#1b1f29] h-72 border-b border-black/30">
        <div className="max-w-[1440px] mx-auto px-6 py-8 space-y-5">
          <div className="h-6 w-48 bg-white/10 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 h-36 bg-white/10 rounded-md" />
            <div className="lg:col-span-4 h-36 bg-white/10 rounded-md" />
            <div className="lg:col-span-3 h-36 bg-white/10 rounded-md" />
          </div>
          <div className="h-7 bg-white/10 rounded" />
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 py-6 space-y-5">
        <div className="h-44 rounded-md bg-slate-200 dark:bg-slate-800/70" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="h-72 rounded-md bg-slate-200 dark:bg-slate-800/70" />
          <div className="h-72 rounded-md bg-slate-200 dark:bg-slate-800/70" />
        </div>
      </div>
    </div>
  );
}
