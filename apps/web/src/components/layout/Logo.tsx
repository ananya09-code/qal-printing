import logoPhoto from "../../assets/qal.png";

export function Logo({ height = "h-7" }: { height?: string }) {
  // The picture is white, so white mode turns it black.
  return (
    <img
      className={`w-auto light:brightness-0 ${height}`}
      src={logoPhoto}
      alt="QAL"
    />
  );
}
