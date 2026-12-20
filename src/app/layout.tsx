import type { Metadata } from "next";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-sp-base text-sp-white">
        {children}
      </body>
    </html>
  );
}
