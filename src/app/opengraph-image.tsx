/* eslint-disable @next/next/no-img-element -- next/og requires a plain image element. */
import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const alt = "Qodily — Digital Solutions Agency";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const monogramDataUrl = `data:image/svg+xml;base64,${readFileSync(
  join(process.cwd(), "public", "brand", "qodily-monogram-white.svg"),
).toString("base64")}`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#F7F7F9",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "72px",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              width: "72px",
              height: "72px",
              background: "#201A8B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img src={monogramDataUrl} width={52} height={52} alt="" />
          </div>
          <span
            style={{
              fontSize: "28px",
              fontWeight: 600,
              color: "#000000",
              letterSpacing: "-0.02em",
            }}
          >
            Qodily
          </span>
        </div>

        <div
          style={{
            fontSize: "64px",
            fontWeight: 700,
            color: "#ffffff",
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            marginBottom: "24px",
            display: "flex",
          }}
        >
            Designed with purpose. Engineered to last.
        </div>

        <div
          style={{
            fontSize: "24px",
            color: "#55565D",
            lineHeight: 1.4,
            maxWidth: "800px",
            display: "flex",
          }}
        >
          Digital products and business systems for organizations that need the
          work to hold together.
        </div>

        <div
          style={{
            position: "absolute",
            bottom: "80px",
            right: "80px",
            fontSize: "18px",
            color: "#201A8B",
            display: "flex",
          }}
        >
          qodily.dz
        </div>
      </div>
    ),
    { ...size },
  );
}
