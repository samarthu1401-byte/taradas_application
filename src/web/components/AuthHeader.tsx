import { Crown, Sparkles } from "lucide-react";

export default function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-7 mt-1 flex flex-col items-center text-center">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#2A2315] bg-[#11100A] shadow-[0_0_30px_rgba(219,195,126,0.15)]">
        <Crown size={24} className="text-[#DBC37E]" strokeWidth={1.5} />
      </div>
      <div className="flex items-center gap-2">
        <Sparkles size={14} className="text-[#DBC37E]" />
        <h2 className="text-[28px] font-bold tracking-[0.08em] text-white">{title}</h2>
        <Sparkles size={14} className="text-[#DBC37E]" />
      </div>
      <p className="mt-3 max-w-[280px] text-sm leading-6 text-[#635E54]">{subtitle}</p>
    </div>
  );
}
