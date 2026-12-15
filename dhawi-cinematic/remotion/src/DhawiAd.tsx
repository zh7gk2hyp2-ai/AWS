import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  continueRender,
  delayRender,
  cancelRender,
} from "remotion";
import { C, DISPLAY, BODY, FONT_FACE_CSS } from "./theme";

const FontStyle: React.FC = () => <style>{FONT_FACE_CSS}</style>;

// Block render until the Arabic fonts are really loaded (no FOUT in the output).
const useFonts = () => {
  const [handle] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    const want = ['700 40px "ArefRuqaa"', '400 40px "Amiri"', '700 40px "Amiri"'];
    Promise.all(want.map((f) => (document as any).fonts.load(f)))
      .then(() => (document as any).fonts.ready)
      .then(() => continueRender(handle))
      .catch((e) => cancelRender(e));
  }, [handle]);
};

const fade = (frame: number, inAt: number, inDur: number, outAt: number, outDur: number) =>
  interpolate(
    frame,
    [inAt, inAt + inDur, outAt, outAt + outDur],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.9 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(130% 90% at 50% 38%, rgba(0,0,0,0) 40%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

const GoldRule: React.FC<{ w: number; o: number }> = ({ w, o }) => (
  <div
    style={{
      width: w,
      height: 2,
      opacity: o,
      background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`,
      margin: "0 auto",
    }}
  />
);

/* ---------------- Scene A: cinematic hero ---------------- */
const Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const name = spring({ frame: frame - 18, fps, config: { damping: 200 } });
  const nameY = interpolate(name, [0, 1], [40, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill style={{ opacity: fade(frame, 0, 20, 140, 25) }}>
        {/* push the bottle down + slight scale so the top third stays clean for type */}
        <OffthreadVideo
          src={staticFile("hero.mp4")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "translateY(180px) scale(1.04)",
          }}
          muted
        />
      </AbsoluteFill>
      <Vignette strength={0.92} />
      {/* top scrim so the brand name reads on clean darkness */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,7,5,0.98) 18%, rgba(10,7,5,0.72) 34%, rgba(10,7,5,0) 52%)",
        }}
      />
      {/* eyebrow */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          paddingTop: 210,
          opacity: fade(frame, 12, 18, 150, 20),
        }}
      >
        <div
          dir="rtl"
          style={{
            fontFamily: BODY,
            color: C.gold,
            letterSpacing: 10,
            fontSize: 30,
          }}
        >
          مُنذ الجذور
        </div>
      </AbsoluteFill>
      {/* brand name + tagline */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          paddingTop: 270,
          opacity: fade(frame, 16, 20, 150, 22),
          transform: `translateY(${nameY}px)`,
        }}
      >
        <div
          dir="rtl"
          style={{
            fontFamily: DISPLAY,
            fontWeight: 700,
            color: C.cream,
            fontSize: 132,
            lineHeight: 1.1,
            textShadow: "0 8px 40px rgba(0,0,0,0.6)",
          }}
        >
          أتيليه ضاوي
        </div>
        <div style={{ height: 26 }} />
        <GoldRule w={260} o={fade(frame, 34, 18, 150, 20)} />
        <div style={{ height: 26 }} />
        <div
          dir="rtl"
          style={{
            fontFamily: BODY,
            color: C.creamDim,
            fontSize: 42,
            letterSpacing: 2,
          }}
        >
          فنّ العود الأصيل
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- Scene B: the six originals ---------------- */
const SIX: { img: string; label: string }[] = [
  { img: "img/rose.jpg", label: "الورد" },
  { img: "img/oud-world.jpg", label: "العود" },
  { img: "img/golden-drop.jpg", label: "الذهب" },
  { img: "img/forest.jpg", label: "الغابة" },
  { img: "img/man.jpg", label: "الحضور" },
  { img: "img/asala.jpg", label: "الأصالة" },
];

const Tile: React.FC<{ item: (typeof SIX)[0]; i: number }> = ({ item, i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 10 - i * 7, fps, config: { damping: 200 } });
  const y = interpolate(s, [0, 1], [60, 0]);
  const scale = interpolate(s, [0, 1], [1.12, 1]);
  return (
    <div
      style={{
        position: "relative",
        borderRadius: 18,
        overflow: "hidden",
        opacity: s,
        transform: `translateY(${y}px)`,
        border: `1px solid ${C.line}`,
        boxShadow: "0 18px 50px rgba(0,0,0,0.5)",
      }}
    >
      <Img
        src={staticFile(item.img)}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }}
      />
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.78) 100%)" }}
      />
      <div
        dir="rtl"
        style={{
          position: "absolute",
          bottom: 14,
          right: 18,
          fontFamily: DISPLAY,
          fontWeight: 700,
          color: C.cream,
          fontSize: 40,
        }}
      >
        {item.label}
      </div>
    </div>
  );
};

const SixOriginals: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.espresso, padding: "150px 70px 90px" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(120% 80% at 50% 0%, rgba(200,162,75,0.10), transparent 60%)",
        }}
      />
      <div style={{ textAlign: "center", opacity: fade(frame, 4, 16, 170, 18) }}>
        <div dir="rtl" style={{ fontFamily: DISPLAY, fontWeight: 700, color: C.gold, fontSize: 92 }}>
          الستّة الأصيلة
        </div>
        <div style={{ height: 14 }} />
        <div dir="rtl" style={{ fontFamily: BODY, color: C.creamDim, fontSize: 40 }}>
          ستّ روائح، حكايةٌ واحدة
        </div>
        <div style={{ height: 34 }} />
      </div>
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr 1fr",
          gap: 22,
        }}
      >
        {SIX.map((it, i) => (
          <Tile key={it.img} item={it} i={i} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Scene C: end card ---------------- */
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seal = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const sealScale = interpolate(seal, [0, 1], [0.8, 1]);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(90% 60% at 50% 45%, rgba(200,162,75,0.12), transparent 65%)",
        }}
      />
      <div style={{ opacity: seal, transform: `scale(${sealScale})` }}>
        <Img
          src={staticFile("img/seal.jpg")}
          style={{
            width: 260,
            height: 260,
            objectFit: "cover",
            borderRadius: "50%",
            border: `2px solid ${C.gold}`,
            boxShadow: "0 20px 60px rgba(0,0,0,0.55)",
          }}
        />
      </div>
      <div style={{ height: 50 }} />
      <div
        dir="rtl"
        style={{
          fontFamily: DISPLAY,
          fontWeight: 700,
          color: C.cream,
          fontSize: 118,
          opacity: fade(frame, 14, 18, 999, 1),
        }}
      >
        أتيليه ضاوي
      </div>
      <div style={{ height: 24 }} />
      <GoldRule w={300} o={fade(frame, 26, 16, 999, 1)} />
      <div style={{ height: 24 }} />
      <div
        dir="rtl"
        style={{
          fontFamily: BODY,
          color: C.creamDim,
          fontSize: 40,
          letterSpacing: 2,
          opacity: fade(frame, 30, 18, 999, 1),
        }}
      >
        عطور العود الفاخرة · صناعة سعودية
      </div>
      <div style={{ height: 46 }} />
      <div
        dir="rtl"
        style={{
          fontFamily: BODY,
          fontWeight: 700,
          color: C.bg,
          background: `linear-gradient(90deg, ${C.gold}, ${C.goldSoft})`,
          padding: "16px 54px",
          borderRadius: 999,
          fontSize: 40,
          opacity: fade(frame, 40, 18, 999, 1),
        }}
      >
        اكتشف المجموعة
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Root composition ---------------- */
export const DhawiAd: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <FontStyle />
      <Sequence durationInFrames={170} name="Hero">
        <Hero />
      </Sequence>
      <Sequence from={162} durationInFrames={158} name="Six">
        <SixOriginals />
      </Sequence>
      <Sequence from={312} durationInFrames={128} name="End">
        <EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};

export const DHAWI_AD_FRAMES = 440;
