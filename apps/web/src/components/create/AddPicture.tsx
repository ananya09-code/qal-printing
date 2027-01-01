import { useMutation } from "@tanstack/react-query";
import { ImageUp } from "lucide-react";
import { buttonStyles } from "../buttonStyles";
import { ErrorText } from "../ErrorText";
import { Spinner } from "../Spinner";
import { readPicture } from "./readPicture";
import { type Design, maxPicturesOnSide } from "./useDesign";

// Adds a picture to the side that is showing.
export function AddPicture({ design }: { design: Design }) {
  const { side, prints } = design.look;
  const count = prints[side].length;
  const isFull = count >= maxPicturesOnSide;

  const openPicture = useMutation({
    mutationFn: readPicture,
    onSuccess: (picture) => design.addPicture(picture),
  });

  if (isFull) {
    return (
      <p className="text-sm text-muted">
        That is all the {side} can hold: {maxPicturesOnSide} pictures.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <label
        className={`${count > 0 ? buttonStyles.outline : buttonStyles.gold} min-h-12.5 w-full cursor-pointer gap-2.5 px-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold`}
      >
        {openPicture.isPending ? (
          <Spinner className="size-5.5" />
        ) : (
          <ImageUp size={22} aria-hidden="true" />
        )}
        {openPicture.isPending
          ? "Opening…"
          : count > 0
            ? "Add another picture"
            : `Add a picture to the ${side}`}
        <input
          type="file"
          accept="image/png,image/jpeg"
          disabled={openPicture.isPending}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) openPicture.mutate(file);
            // Lets the customer pick the same file again.
            event.target.value = "";
          }}
        />
      </label>
      {openPicture.isError && (
        <ErrorText>{openPicture.error.message}</ErrorText>
      )}
      {count === 0 && !openPicture.isError && (
        <p className="text-sm text-muted">PNG or JPG, up to 25 MB.</p>
      )}
    </div>
  );
}
