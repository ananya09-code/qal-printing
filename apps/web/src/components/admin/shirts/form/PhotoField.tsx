type PhotoFieldProps = {
  hasPhoto: boolean;
  onChoose: (photo: File) => void;
};

export function PhotoField({ hasPhoto, onChoose }: PhotoFieldProps) {
  return (
    <label className="flex min-h-12.5 cursor-pointer items-center justify-center rounded-md border-2 border-paper px-4 font-bold hover:bg-paper hover:text-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold">
      {hasPhoto ? "Change the photo" : "Add a photo"}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(event) => {
          const photo = event.target.files?.[0];
          if (photo) onChoose(photo);
        }}
      />
    </label>
  );
}
