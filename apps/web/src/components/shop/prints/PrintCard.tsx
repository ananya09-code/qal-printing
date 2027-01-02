import { Link } from "@tanstack/react-router";
import type { Shirt } from "../../../lib/shirts";
import { PrintCardFace } from "./PrintCardFace";
import { useT } from "../../../lib/language";

type PrintCardProps = { shirt: Shirt; isLarge: boolean };

export function PrintCard({ shirt, isLarge }: PrintCardProps) {
  const t = useT();
  return (
    <Link
      to="/shirts/$slug"
      params={{ slug: shirt.slug }}
      className={`rounded-md ${isLarge ? "col-span-2 row-span-2" : ""}`}
    >
      <PrintCardFace shirt={shirt} isLarge={isLarge} />
    </Link>
  );
}
