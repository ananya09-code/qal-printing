import tibebStrip from "../assets/tibeb-strip.webp";

export function TibebStrip({ height }: { height: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative bg-size-[auto_100%] bg-center bg-repeat-x ${height}`}
      style={{ backgroundImage: `url(${tibebStrip})` }}
    />
  );
}
