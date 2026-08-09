/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      boxShadow: {
        gold: "0 8px 24px rgba(219, 195, 126, 0.28)",
        soft: "0 20px 50px rgba(0, 0, 0, 0.45)",
      },
      backgroundImage: {
        "gold-radial":
          "radial-gradient(circle at top, rgba(219, 195, 126, 0.14), transparent 38%), linear-gradient(180deg, rgba(255,255,255,0.02), transparent)",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};
