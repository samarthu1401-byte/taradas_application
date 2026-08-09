import { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

export function Page({
  title,
  subtitle,
  children,
  onBack,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onBack?: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#0A0905] px-4 py-4 text-white sm:px-6">
      <div className="mx-auto w-full max-w-[520px]">
        <div className="mb-6 flex items-center gap-3">
          {onBack ? (
            <button
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#3B3222] bg-[#211D15]"
            >
              <ArrowLeft size={20} className="text-white" />
            </button>
          ) : null}
          <div>
            <h1 className="text-[21px] font-extrabold tracking-tight text-white">{title}</h1>
            {subtitle ? <p className="mt-1 text-sm text-[#A0A0A0]">{subtitle}</p> : null}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-[16px] border border-[#382F16] bg-[#16130B] p-5 ${className}`}>
      {children}
    </div>
  );
}

export function Button({
  children,
  onClick,
  secondary,
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void | Promise<void>;
  secondary?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[
        "inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-[28px] px-4 py-3 text-[15px] font-bold tracking-[0.08em] transition",
        secondary
          ? "border border-[#8A8474] bg-transparent text-[#DBC37E]"
          : "bg-[#DBC37E] text-[#000000] shadow-[0_8px_24px_rgba(219,195,126,0.24)]",
        disabled ? "cursor-not-allowed opacity-50" : "hover:brightness-105",
        className,
      ].join(" ")}
    >
      {children}
    </button>
  );
}

export function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  className = "",
  prefix,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  className?: string;
  prefix?: string;
}) {
  return (
    <label className={`mb-4 block ${className}`}>
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A8474]">
        {label}
      </span>
      <div className="flex h-14 items-center rounded-[12px] border border-[#1C180E] bg-[#13110C] px-4">
        {prefix ? <span className="mr-3 text-sm font-semibold text-[#6A6455]">{prefix}</span> : null}
        <input
          className="h-full w-full border-0 bg-transparent p-0 text-[16px] text-white placeholder:text-[#6A6455] focus:ring-0"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          type={type}
          autoComplete="off"
        />
      </div>
    </label>
  );
}

export function Pill({
  children,
  active = false,
  onClick,
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "rounded-full border px-4 py-2 text-xs font-bold tracking-wide transition",
        active
          ? "border-[#DBC37E] bg-[#DBC37E] text-[#171208]"
          : "border-[#3B3222] bg-[#211D15] text-[#A0A0A0]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-[11px] font-extrabold tracking-[0.16em] text-[#DBC37E]">{children}</p>;
}
