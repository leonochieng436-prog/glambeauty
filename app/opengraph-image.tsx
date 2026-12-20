import { ImageResponse } from "next/og";

export const alt = "GlamifyBeauty - beauty essentials in Kenya";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background: "#f1ece7",
        color: "#241a16"
      }}>
        <div style={{display: "flex", fontSize: 30, letterSpacing: 6, marginBottom: 30}}>GLAMIFYBEAUTY</div>
        <div style={{display: "flex", flexDirection: "column", fontSize: 82, lineHeight: 1.05, fontWeight: 700, maxWidth: 900}}>
          <span>Beauty essentials,</span>
          <span>made for you.</span>
        </div>
        <div style={{display: "flex", fontSize: 34, marginTop: 38}}>Shop skincare, makeup and haircare in Kenya</div>
      </div>
    ),
    size
  );
}
