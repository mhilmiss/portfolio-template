import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.wordmark}. ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const serif = await readFile(join(process.cwd(), "src/fonts/InstrumentSerif-Regular.ttf"));
const sans = await readFile(join(process.cwd(), "src/fonts/InstrumentSans-Regular.ttf"));

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#111118",
          padding: "0 120px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "Instrument Serif",
            fontSize: 148,
            lineHeight: 0.9,
            letterSpacing: "-0.03em",
            color: "#f7f5f1",
          }}
        >
          {site.wordmark}
          <span style={{ color: "#cc9933" }}>.</span>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            fontFamily: "Instrument Sans",
            fontSize: 26,
            lineHeight: 1.2,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#f7f5f1",
          }}
        >
          {site.tagline.toLocaleUpperCase("en")}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
        { name: "Instrument Sans", data: sans, style: "normal", weight: 400 },
      ],
    },
  );
}
