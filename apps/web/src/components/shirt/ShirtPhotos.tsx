import { ZoomIn } from "lucide-react";
import { useState } from "react";
import { shirtImage, shirtPhotoLink } from "../../lib/shirtImage";
import type { Shirt } from "../../lib/shirts";
import { Dialog } from "../Dialog";
import { Photo } from "../Photo";
import { useT } from "../../lib/language";
import { useShirtName } from "../../lib/shirtText";

// The photos the owner has added. Only the front is always there.
function listPhotos(shirt: Shirt) {
  const more = [
    ["Back", shirt.backPhotoId],
    ["Close-up", shirt.closePhotoId],
    ["On a person", shirt.wornPhotoId],
  ] as const;
  return [
    { name: "Front", link: shirtImage(shirt).image },
    ...more.flatMap(([name, id]) =>
      id ? [{ name, link: shirtPhotoLink(id) }] : [],
    ),
  ];
}

export function ShirtPhotos({ shirt }: { shirt: Shirt }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [isLarge, setIsLarge] = useState(false);
  const photos = listPhotos(shirt);
  const photo = photos[index] ?? photos[0]!;
  const { background } = shirtImage(shirt);
  const shirtName = useShirtName();
  const photoText = t("{shirt}, {photo}", {
    shirt: shirtName(shirt),
    photo: t(photo.name).toLowerCase(),
  });

  return (
    <>
      <div
        className={`relative flex h-[62svh] min-h-90 flex-col gap-3 p-5 lg:sticky lg:top-0 lg:h-[calc(100svh-76px)] ${background}`}
      >
        <button
          type="button"
          aria-label={`${t("Make the photo bigger")}: ${t(photo.name)}`}
          onClick={() => setIsLarge(true)}
          className="flex min-h-0 flex-1 cursor-zoom-in items-center justify-center"
        >
          <Photo
            src={photo.link}
            alt={photoText}
            className="h-full max-w-full object-contain"
          />
          <span className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-ink text-paper">
            <ZoomIn size={20} aria-hidden="true" />
          </span>
        </button>

        {photos.length > 1 && (
          <div
            role="group"
            aria-label={t("Photos")}
            className="flex justify-center gap-2"
          >
            {photos.map(({ name, link }, photoIndex) => (
              <button
                key={name}
                type="button"
                aria-label={t(name)}
                aria-pressed={photoIndex === index}
                onClick={() => setIndex(photoIndex)}
                className="size-15 overflow-hidden rounded-md border-2 border-transparent bg-black/15 aria-pressed:border-current"
              >
                <Photo src={link} alt="" className="size-full object-contain" />
              </button>
            ))}
          </div>
        )}
      </div>
      {isLarge && (
        <Dialog title={photoText} isWide onClose={() => setIsLarge(false)}>
          {/* Wider than a phone, so people can move it to look closely. */}
          <div className={`overflow-auto rounded-md ${background}`}>
            <Photo
              src={photo.link}
              alt={shirtName(shirt)}
              className="w-[180%] max-w-none md:w-full"
            />
          </div>
        </Dialog>
      )}
    </>
  );
}
