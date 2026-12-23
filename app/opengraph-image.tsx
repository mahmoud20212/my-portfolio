import { ImageResponse } from "next/og";
import Logo from "./Logo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const alt = "Mahmoud Ouda — AI Automation Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const host = SITE_URL.replace(/^https?:\/\//, "").replace(/\/+$/, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          backgroundColor: "#060606",
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <Logo color="#ffffff" width={88} height={53} />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.18)",
              backgroundColor: "rgba(255,255,255,0.06)",
              fontSize: 20,
              color: "rgba(255,255,255,0.85)",
              letterSpacing: "0.02em",
            }}
          >
            {host}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.04em",
            }}
          >
            <span>I build digital products.</span>
            <span style={{ color: "#a3a3a3" }}>I make them intelligent.</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: "rgba(255,255,255,0.68)",
              letterSpacing: "-0.01em",
            }}
          >
            AI Agents · Workflow Automation · Full-Stack Development
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            paddingTop: 28,
            borderTop: "1px solid rgba(255,255,255,0.14)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", fontSize: 28, fontWeight: 600 }}>
              {SITE_NAME}
            </div>
            <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.45)" }}>
              —
            </div>
            <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.72)" }}>
              AI Automation Engineer
            </div>
          </div>
          <div
            style={{
              display: "flex",
              width: 14,
              height: 14,
              borderRadius: "999px",
              backgroundColor: "#22c55e",
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
