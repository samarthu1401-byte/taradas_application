import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function CustomInput({
  label,
  placeholder,
  value,
  onChangeText,
  prefix,
  isPassword,
  keyboardType = "default",
  editable = true,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  prefix?: string;
  isPassword?: boolean;
  keyboardType?: "default" | "email-address" | "phone-pad" | "number-pad";
  editable?: boolean;
}) {
  const [isSecure, setIsSecure] = useState(Boolean(isPassword));

  return (
    <label className="mb-5 block w-full">
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8474]">
        {label}
      </span>
      <div className="flex h-14 items-center rounded-xl border border-[#1C180E] bg-[#13110C] px-4">
        {prefix ? <span className="mr-3 text-sm font-semibold text-[#6A6455]">{prefix}</span> : null}
        <input
          className="h-full w-full border-0 bg-transparent p-0 text-base text-white placeholder:text-[#6A6455] focus:ring-0"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChangeText(event.target.value)}
          disabled={!editable}
          type={
            isPassword && isSecure
              ? "password"
              : keyboardType === "email-address"
                ? "email"
                : keyboardType === "phone-pad" || keyboardType === "number-pad"
                  ? "tel"
                  : "text"
          }
          inputMode={keyboardType === "number-pad" ? "numeric" : keyboardType === "phone-pad" ? "tel" : undefined}
          autoCapitalize="none"
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setIsSecure((value) => !value)}
            className="ml-2 text-[#8A8474] transition hover:text-[#DBC37E]"
            aria-label={isSecure ? "Show password" : "Hide password"}
          >
            {isSecure ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
        ) : null}
      </div>
    </label>
  );
}
