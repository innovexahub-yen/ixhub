import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt =
  "IXHUB — Innovexa Hub | Bridging the gap between education and employment.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0B1020",
          padding: "64px",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "12px",
              backgroundColor: "#141D35",
              border: "1px solid rgba(96, 165, 250, 0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <svg width="30" height="30" viewBox="0 0 36 36" fill="none">
              <path d="M5 21V31H15V26H10V21H5Z" fill="#3558F7" />
              <path d="M13 13V23H23V18H18V13H13Z" fill="#4B7BF5" />
              <path d="M21 5V15H31V10H26V5H21Z" fill="#5BC8FF" />
            </svg>
          </div>
          <div
            style={{
              fontSize: "26px",
              fontWeight: 800,
              letterSpacing: "-0.02em",
            }}
          >
            IXHUB · INNOVEXA HUB
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "920px",
          }}
        >
          <div
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#93C5FD",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            LEARN → INTERN → GET PLACED
          </div>
          <div
            style={{
              fontSize: "56px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Education That Takes You Beyond the Classroom.
          </div>
          <div style={{ fontSize: "24px", color: "#CBD5E1", lineHeight: 1.4 }}>
            Bridging the gap between education and employment across India.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.18)",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#93C5FD",
          }}
        >
          <span>Hosur, Tamil Nadu · Pan-India Career Ecosystem</span>
          <span style={{ color: "#FFFFFF", fontWeight: 700 }}>ixhub.in</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
