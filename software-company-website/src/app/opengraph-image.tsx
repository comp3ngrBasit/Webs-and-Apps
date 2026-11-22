export const dynamic = "force-static";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "radial-gradient(circle at 80% 20%, #1d3a7a 0%, #080D19 55%)",
          color: "#F5F7FC",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "linear-gradient(135deg,#39D5E8,#3987FF,#865DFF)",
            }}
          />
          <div style={{ fontSize: 36, fontWeight: 700 }}>{siteConfig.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, maxWidth: 900, letterSpacing: -2 }}>
            We engineer software that thinks, scales and delivers.
          </div>
          <div style={{ fontSize: 28, color: "#A0AEC0" }}>
            Custom Software · AI & ML · AI Agents · Web Apps · Cloud & DevOps
          </div>
        </div>
      </div>
    ),
    size,
  );
}
