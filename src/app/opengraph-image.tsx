import { ImageResponse } from "next/og";

export const alt = "KAINOVATE — Ideas are only the beginning. We build what comes next.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#BFC2C1", padding: 80, color: "#333B45" }}>
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 10, fontWeight: 600 }}>KAINOVATE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", width: 120, height: 4, background: "#637D9B", marginBottom: 36 }} />
          <div style={{ display: "flex", fontSize: 84, lineHeight: 1.05, maxWidth: 980 }}>Ideas are only the beginning. We build what comes next.</div>
        </div>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#637D9B" }}>VENTURE BUILDING · DIGITAL PRODUCTS</div>
      </div>
    ),
    size,
  );
}
