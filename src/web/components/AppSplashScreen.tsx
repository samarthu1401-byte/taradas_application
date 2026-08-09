import { useEffect, useState } from "react";
import splashIcon from "../../../assets/images/splash-icon.png";

export default function AppSplashScreen() {
  const [spin, setSpin] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSpin((value) => (value + 1) % 360);
    }, 24);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center overflow-hidden bg-[#0F0D0A] text-white">
      <div className="flex flex-col items-center justify-center">
        <div
          className="absolute h-[194px] w-[194px] rounded-full border-[2px] border-t-[#F7DF8A] border-r-[rgba(212,175,55,0.18)] border-b-[#8C681B] border-l-[rgba(212,175,55,0.18)]"
          style={{ transform: `rotate(${spin}deg)` }}
        />
        <div className="z-10 h-[166px] w-[166px] overflow-hidden rounded-full border border-[#E8C968] bg-[#AF175F]">
          <img src={splashIcon} alt="Taradas splash icon" className="h-full w-full object-cover" />
        </div>
        <h1 className="mt-8 text-[31px] font-black tracking-[0.08em] text-[#F1D77F]">Taradas</h1>
        <p className="mt-2 text-[11px] font-extrabold tracking-[0.32em] text-white/60">GOLD SAVINGS</p>
      </div>
    </div>
  );
}
