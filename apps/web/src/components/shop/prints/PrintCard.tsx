import { Link } from "@tanstack/react-router";
import type { Shirt } from "../../../lib/shirts";
import { PrintCardFace } from "./PrintCardFace";

type PrintCardProps = { shirt: Shirt; isLarge: boolean };

export function PrintCard({ shirt, isLarge }: PrintCardProps) {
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
