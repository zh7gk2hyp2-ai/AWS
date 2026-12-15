import { staticFile } from "remotion";

// Atelier Dhawi brand palette
export const C = {
  bg: "#120d0a",
  espresso: "#1c1410",
  gold: "#C8A24B",
  goldSoft: "#E6CE8F",
  cream: "#EDE3D2",
  creamDim: "#B9AC97",
  line: "rgba(200,162,75,0.55)",
};

export const FONT_FACE_CSS = `
@font-face{font-family:'ArefRuqaa';src:url(${staticFile(
  "fonts/ArefRuqaa-Bold.ttf"
)}) format('truetype');font-weight:700;font-display:block;}
@font-face{font-family:'ArefRuqaa';src:url(${staticFile(
  "fonts/ArefRuqaa-Regular.ttf"
)}) format('truetype');font-weight:400;font-display:block;}
@font-face{font-family:'Amiri';src:url(${staticFile(
  "fonts/Amiri-Bold.ttf"
)}) format('truetype');font-weight:700;font-display:block;}
@font-face{font-family:'Amiri';src:url(${staticFile(
  "fonts/Amiri-Regular.ttf"
)}) format('truetype');font-weight:400;font-display:block;}
`;

export const DISPLAY = "'ArefRuqaa', serif";
export const BODY = "'Amiri', serif";
