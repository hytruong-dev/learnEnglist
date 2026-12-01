import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TOEIC 650 Studio — Tự học từ số 0",
    short_name: "TOEIC 650",
    description:
      "Web app tự học tiếng Anh từ con số 0 lên TOEIC 650 (Nghe, Nói, Đọc, Viết) tối ưu cho điện thoại.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#0D9488",
    orientation: "portrait",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}

