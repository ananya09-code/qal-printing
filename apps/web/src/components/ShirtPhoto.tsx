import { useQuery } from "@tanstack/react-query";
import blankBlackShirt from "../assets/shirts/blank-black.webp";
import { shirtImage } from "../lib/shirtImage";
import { shopShirtsQuery } from "../lib/shirts";
import { Photo } from "./Photo";

type ShirtPhotoProps = { slug: string; alt?: string; className?: string };

// The photo of one shirt from the shop.
// If the owner hides that shirt, a blank one takes its place.
export function ShirtPhoto({ slug, alt = "", className }: ShirtPhotoProps) {
  const { data: shirts, isPending } = useQuery(shopShirtsQuery);
  const shirt = shirts?.find((shirt) => shirt.slug === slug);
  const style = `aspect-5/6 w-full object-contain ${className ?? ""}`;

  if (isPending) return <div className={style} />;
  return (
    <Photo
      src={shirt ? shirtImage(shirt).image : blankBlackShirt}
      alt={alt}
      loading="lazy"
      className={style}
    />
  );
}
