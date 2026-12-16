import type { Metadata } from "next";
import localFont from "next/font/local";
import { APP_URL } from "@/lib/invite";
import "./globals.css";

const DESCRIPTION = "یه جمع از ایرانی‌هایی که اسپاتیفای گوش می‌دن. بیا آهنگ‌هاتو به اشتراک بذار.";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: "سایپوتیفای",
  description: DESCRIPTION,
  // Shown as the preview card when an invite link is pasted into Telegram, WhatsApp and the like.
  openGraph: {
    type: "website",
    url: "/",
    siteName: "سایپوتیفای",
    title: "سایپوتیفای · اینجا موسیقی ما رو به هم وصل می‌کنه",
    description: DESCRIPTION,
    locale: "fa_IR",
  },
  twitter: {
    card: "summary",
    title: "سایپوتیفای",
    description: DESCRIPTION,
  },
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
