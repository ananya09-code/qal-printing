import tibebStrip from "../../assets/landing-page/tibeb-strip.webp";

export function TibebStrip() {
  return (
    <div
      aria-hidden="true"
      className="relative h-11 bg-size-[auto_100%] bg-center bg-repeat-x md:h-15"
      style={{ backgroundImage: `url(${tibebStrip})` }}
    />
  );
}
