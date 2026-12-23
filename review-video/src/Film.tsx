import {
  AbsoluteFill,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from "remotion";
import take from "./take.json";
import { Audio } from "@remotion/media";
import { lead, sourceTime } from "./sync";
import cues from "./cues.json";
const brown = "#2b241e",
  ivory = "#fff9ec",
  gold = "#e2bd8b";
const smooth = Easing.bezier(0.52, 0.02, 0.21, 1);
const mix = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: smooth,
  });

function useSeconds() {
  const { fps } = useVideoConfig();
  return useCurrentFrame() / fps;
}
function blend(keys: number[][], t: number) {
  const i = keys.findIndex((v) => v[0] > t);
  if (i < 0) return keys[keys.length - 1].slice(1);
  if (i === 0) return keys[0].slice(1);
  const a = keys[i - 1],
    b = keys[i],
    k = mix(t, a[0], b[0]);
  return a.slice(1).map((n, j) => n + (b[j + 1] - n) * k);
}
// Camera coordinates use the recording viewport, not the output pixel grid.
const camera = [
  [0, 640, 310, 1],
  [3, 640, 310, 1],
  [4.2, 407, 560, 1.47],
  [5.17, 407, 560, 1.47],
  [6.3, 1000, 550, 1.52],
  [7.17, 1000, 550, 1.52],
  [8.28, 1090, 165, 1.62],
  [9.3, 1090, 165, 1.62],
  [9.94, 640, 365, 1.09],
  [11, 640, 370, 1.36],
  [15, 640, 417, 1.36],
  [17.5, 640, 473, 1.4],
  [18, 640, 473, 1.4],
  [18.85, 640, 310, 1],
  [19.34, 640, 310, 1],
  [20.2, 1080, 180, 1.5],
  [21.1, 1080, 180, 1.5],
  [22.23, 640, 425, 1.28],
  [26.8, 640, 435, 1.4],
  [27.5, 640, 435, 1.4],
  [28.36, 640, 300, 1],
  [30, 650, 170, 1.36],
  [31.4, 1080, 160, 1.38],
  [32.38, 640, 390, 1.21],
  [34, 640, 390, 1.38],
  [37.5, 640, 460, 1.31],
  [39.8, 640, 480, 1.32],
  [40.5, 640, 480, 1.32],
  [41.37, 360, 280, 1.4],
  [42.16, 360, 280, 1.4],
  [43, 1050, 195, 1.22],
  [44.15, 640, 402, 1.29],
  [48.4, 640, 425, 1.24],
  [49.27, 640, 300, 1],
  [51.4, 640, 300, 1],
  [52.4, 640, 345, 1.4],
  [55, 640, 345, 1.4],
  [57, 640, 403, 1.37],
  [59.2, 640, 489, 1.35],
  [61, 640, 543, 1.4],
  [62.4, 640, 543, 1.4],
  [63.25, 450, 245, 1.4],
  [64.21, 450, 245, 1.4],
  [65.33, 800, 240, 1.19],
  [66.4, 640, 332, 1.38],
  [69, 640, 332, 1.38],
  [70.2, 640, 411, 1.43],
  [72.6, 640, 513, 1.35],
  [75.2, 640, 525, 1.35],
  [76.3, 640, 280, 1],
  [77.45, 435, 274, 1.38],
  [79.35, 435, 274, 1.38],
  [80.95, 1100, 150, 1.72],
  [84.3, 1100, 150, 1.72],
  [85.5, 400, 316, 1.46],
  [89.6, 400, 316, 1.51],
  [90.9, 640, 301, 1],
  [93, 640, 301, 1],
  [94.07, 640, 337, 1.54],
  [96.92, 640, 337, 1.54],
  [98.04, 640, 550, 1.32],
  [98.2, 640, 550, 1.32],
  [99.07, 640, 305, 1],
  [100.7, 640, 305, 1],
  [101.85, 337, 259, 1.55],
  [103.86, 337, 259, 1.55],
  [104.92, 654, 207, 1.19],
  [106, 369, 312, 1.51],
  [107.68, 369, 312, 1.51],
  [108.61, 640, 303, 1],
  [110.17, 515, 324, 1.43],
  [113.78, 515, 324, 1.43],
  [115.6, 935, 305, 1.33],
  [118.72, 935, 305, 1.33],
  [120, 1050, 180, 1.52],
  [121.3, 1050, 180, 1.52],
  [122.45, 640, 471, 1.23],
  [123, 640, 471, 1.23],
  [124.05, 640, 344, 1],
  [126, 430, 562, 1.48],
  [127.45, 430, 562, 1.48],
  [128.48, 950, 561, 1.54],
  [131.78, 950, 561, 1.54],
  [133.3, 640, 270, 1],
  [134.7, 447, 534, 1.36],
  [138.65, 447, 534, 1.36],
  [140.49, 640, 542, 1],
  [141.58, 640, 533, 1],
  [143.2, 640, 433, 1.035],
  [145, 640, 438, 1.04],
];
const pointerPath = [
  [2, 780, 286],
  ...take.moves.flatMap(([time, x, y], i) => {
    const a = take.moves[i - 1] ?? [2, 780, 286];
    const travel = Math.min(
      (time - a[0]) * 0.8,
      0.4 + Math.hypot(x - a[1], y - a[2]) * 0.00054,
    );
    return [
      [time - travel - 0.08, a[1], a[2]],
      [time - 0.08, x, y],
    ];
  }),
];
function Cursor({ x, y, time }: { x: number; y: number; time: number }) {
  const click = take.moves.filter((m) => m[3] && m[0] <= time).at(-1);
  const age = time - (click?.[0] ?? -1),
    r = mix(age, 0, 0.52);
  const press = 1 - 0.2 * Math.sin(Math.min(1, age / 0.25) * Math.PI);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: mix(time, 3.1, 3.5) * (1 - mix(time, 143.7, 144.6)),
      }}
    >
      {r < 1 && (
        <div
          style={{
            position: "absolute",
            width: 105,
            height: 105,
            border: "4px solid #b4773b",
            borderRadius: "100%",
            background: "#d799493b",
            transform: "translate(-50%,-50%) scale(" + (0.15 + r) + ")",
            opacity: 1 - r,
          }}
        />
      )}
      <svg
        width="48"
        height="58"
        viewBox="0 0 48 58"
        style={{
          position: "absolute",
          top: -5,
          left: -6,
          scale: press,
          transformOrigin: "6px 5px",
          filter: "drop-shadow(1px 3px 4px #0005)",
        }}
      >
        <path
          d="M5 4 L8 47 L19 36 L28 54 L37 49 L28 32 L43 30 Z"
          stroke="white"
          strokeLinejoin="round"
          strokeWidth="3.5"
          fill="#241d19"
        />
      </svg>
    </div>
  );
}
function Browser({ voice }: { voice: boolean }) {
  const seconds = useSeconds();
  const time = voice ? sourceTime(seconds) : seconds;
  const i = take.frames.filter((f) => f.t <= time).length - 1;
  const current = take.frames[i];
  const alpha = current.transition
    ? mix(time, current.t, current.t + current.transition)
    : 1;
  const [cx, cy, z] = blend(camera, time);
  const scale = 1.5 * z;
  const left = Math.min(0, Math.max(1920 - 1280 * scale, 960 - cx * scale));
  const top = Math.min(0, Math.max(912 - 850 * scale, 456 - cy * scale));
  const [x, y] = blend(pointerPath, time);
  return (
    <AbsoluteFill
      style={{ height: 912, overflow: "hidden", background: ivory }}
    >
      <div
        style={{
          position: "absolute",
          left,
          top,
          scale,
          transformOrigin: "0 0",
          width: 1280,
          height: 850,
        }}
      >
        {(alpha < 1 ? [take.frames[i - 1], current] : [current]).map((item) => (
          <Img
            key={item.file}
            src={staticFile(item.file)}
            style={{
              position: "absolute",
              inset: 0,
              width: 1280,
              height: 850,
              opacity: item === current ? alpha : 1,
            }}
          />
        ))}
      </div>
      <Cursor x={x * scale + left} y={y * scale + top} time={time} />
      {time >= 116 && time < 119.7 && (
        <div
          style={{
            position: "absolute",
            bottom: 55,
            left: 570,
            background: brown,
            borderRadius: 24,
            color: ivory,
            padding: "22px 40px",
            fontSize: 34,
            boxShadow: "0 10px 32px #301d1122",
            opacity: 1 - mix(time, 119.1, 119.7),
            translate: "0 " + 80 * (1 - mix(time, 116, 116.4)) + "px",
          }}
        >
          <b style={{ color: gold }}>✓ CSV</b>　1 transaksi　 ·　 Makan siang　
          ·　 Rp45.000
        </div>
      )}
    </AbsoluteFill>
  );
}
function Guide({ voice }: { voice: boolean }) {
  const seconds = useSeconds();
  const t = voice ? sourceTime(seconds) : seconds;
  const i = cues.filter((c) => c.start <= t).length - 1,
    cue = cues[i];
  const a =
    mix(t, cue.start, cue.start + 0.42) * (1 - mix(t, cue.end - 0.22, cue.end));
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        background: brown,
        height: 168,
        width: "100%",
        color: ivory,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: 162,
          padding: "0 64px",
          gap: 30,
        }}
      >
        <div
          style={{
            height: 76,
            width: 76,
            background: "#493b2d",
            borderRadius: 24,
            fontSize: 34,
            color: gold,
            display: "grid",
            placeItems: "center",
            fontWeight: 650,
          }}
        >
          {String(i + 1).padStart(2, "0")}
        </div>
        <div style={{ opacity: a, translate: (1 - a) * 24 + "px 0" }}>
          <div style={{ fontWeight: 670, fontSize: 44, letterSpacing: -1.5 }}>
            {cue.title}
          </div>
          <div style={{ fontSize: 31, color: "#e3d8cb", marginTop: 9 }}>
            {cue.hint}
          </div>
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 37,
            fontWeight: 720,
            letterSpacing: -1.4,
          }}
        >
          <Img
            src={staticFile("mysakuu.svg")}
            width={58}
            height={58}
            style={{ borderRadius: 17, outline: "2px solid #c8b398" }}
          />
          MySakuu
        </div>
      </div>
      <div
        style={{ height: 6, width: (t / 153) * 100 + "%", background: gold }}
      />
    </div>
  );
}
function Cover({ end = false }: { end?: boolean }) {
  const t = useSeconds();
  const a = mix(t, 0, 0.84);
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 70% 110%,#644d37,#30261e 56%,#241d19)",
        opacity: end ? a : 1 - mix(t, 2.6, 3.45),
        alignItems: "center",
        justifyContent: "center",
        color: ivory,
      }}
    >
      <svg
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, width: "100%" }}
      >
        {Array.from({ length: 46 }, (_, i) => (
          <path
            key={i}
            d={`M-30 ${656 + i * 11} C490 ${1350 + i * 5} 1280 ${930 - i * 9 + Math.sin(t * 0.65) * 125} 1950 ${527 + i * 17}`}
            fill="none"
            stroke={gold}
            strokeWidth="1.45"
            opacity=".42"
          />
        ))}
      </svg>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 40,
          translate: "0 " + (48 * (1 - a) - 50) + "px",
          scale: 0.94 + 0.06 * a,
        }}
      >
        <Img
          src={staticFile("mysakuu.svg")}
          width={174}
          height={174}
          style={{
            outline: "4px solid #e7d0aa",
            borderRadius: 56,
            rotate: -10 * (1 - a) + "deg",
          }}
        />
        <div style={{ fontSize: 166, fontWeight: 750, letterSpacing: -9 }}>
          MySakuu
        </div>
      </div>
      <div
        style={{
          fontSize: 48,
          letterSpacing: -1,
          color: "#f5debf",
          opacity: mix(t, 0.25, 1.12),
          translate: "0 " + (25 * (1 - a) - 16) + "px",
        }}
      >
        {end
          ? "Catat hari ini, tinjau setiap bulan."
          : "Catatan keuangan pribadi"}
      </div>
    </AbsoluteFill>
  );
}
export function Narrated() {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Film voice />
      <Sequence from={Math.round(lead * fps)} name="Narasi">
        <Audio src={staticFile("voice-over-mysaku.mp3")} />
      </Sequence>
    </AbsoluteFill>
  );
}
export function Film({ voice = false }: { voice?: boolean }) {
  const { fps } = useVideoConfig();
  const outro = Math.round((voice ? 137.48 : 145) * fps);
  return (
    <AbsoluteFill
      style={{ fontFamily: "InterVideo, sans-serif", background: brown }}
    >
      <style>{`@font-face{font-family:InterVideo;src:url("${staticFile("inter.woff2")}") format("woff2");font-weight:100 900;}`}</style>
      <Sequence name="Interaksi MySakuu" durationInFrames={outro + fps}>
        <Browser voice={voice} />
      </Sequence>
      <Sequence name="Panduan langkah" durationInFrames={outro + fps}>
        <Guide voice={voice} />
      </Sequence>
      <Sequence name="Pembuka" durationInFrames={3.5 * fps}>
        <Cover />
      </Sequence>
      <Sequence name="Penutup" from={outro}>
        <Cover end />
      </Sequence>
    </AbsoluteFill>
  );
}
