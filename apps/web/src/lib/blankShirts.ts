import blankBlack from "../assets/shirts/blank-black.webp";
import blankWhite from "../assets/shirts/blank-white.webp";

// Gold behind a black shirt and dark behind a white one, so both stand out.
const blankShirts = {
  black: { image: blankBlack, background: "bg-gold" },
  white: { image: blankWhite, background: "bg-charcoal" },
};

// Stands in until the shirt has its own photo.
export const blankShirtFor = (colors: string[]) =>
  colors.includes("black") || colors.length === 0
    ? blankShirts.black
    : blankShirts.white;
