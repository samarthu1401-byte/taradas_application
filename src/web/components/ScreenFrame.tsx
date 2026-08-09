import { ReactNode } from "react";

export default function ScreenFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-h-screen bg-[#0A0905] text-white ${className}`}>
      <div className="mx-auto flex min-h-screen w-full max-w-[520px] flex-col bg-[radial-gradient(circle_at_top,rgba(219,195,126,0.10),transparent_26%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent)]">
        {children}
      </div>
    </div>
  );
}
