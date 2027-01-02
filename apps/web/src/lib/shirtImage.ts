import blankBlack from "../assets/shirts/blank-black.webp";
import blankWhite from "../assets/shirts/blank-white.webp";

export const shirtPhotoLink = (photoId: string) =>
  `/api/shirt-photos/${photoId}`;

type Shirt = { colors: string[]; photoId: string | null };

// The shirt's photo, or a blank shirt until it has one.
// Gold goes behind black shirts and dark behind white, so both stand out
// in white and dark mode.
export function shirtImage({ colors, photoId }: Shirt) {
  const isWhite = colors.includes("white") && !colors.includes("black");

  return {
    image: photoId
      ? shirtPhotoLink(photoId)
      : isWhite
        ? blankWhite
        : blankBlack,
    background: isWhite
      ? "always-dark bg-charcoal text-paper"
      : "always-dark bg-gold text-ink",
  };
}
