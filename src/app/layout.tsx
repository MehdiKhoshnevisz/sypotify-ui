import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

export const metadata: Metadata = {
  title: "سایپوتیفای",
  description: "اینجا موسیقی ما رو به هم وصل می‌کنه.",
};

// Dastkhat Bar (Main build, merged bar dots, variable wght 100–900). Derived
// from Vazirmatn; SIL OFL 1.1, license in ./fonts/dastkhat/OFL.txt.
const dastkhat = localFont({
  src: "./fonts/dastkhat/DastkhatBar-Variable.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-dastkhat",
  display: "swap",
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${dastkhat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-sp-base text-sp-white">
        {children}
      </body>
    </html>
  );
}
