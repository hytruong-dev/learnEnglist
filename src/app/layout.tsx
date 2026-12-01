import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D9488",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "TOEIC 650 Studio — Tự Học Từ Số 0 (4 Kỹ Năng AI)",
  description:
    "Ứng dụng web tự học tiếng Anh từ con số 0 lên TOEIC 650+ (Nghe, Nói, Đọc, Viết) với lộ trình 2–3 giờ/ngày, tối ưu cho điện thoại.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "TOEIC 650",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${jakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
