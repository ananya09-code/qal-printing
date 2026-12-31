// The two sides touch behind the slider, then spread apart in front of it.
const spreadEnd = "calc(var(--slider) + var(--gap) * 5)";
const fabricShape = `polygon(0 0, 100% 0, 100% calc(100% - var(--gap)), ${spreadEnd} calc(100% - var(--gap)), var(--slider) 100%, 0 100%)`;

const teeth =
  "absolute inset-x-0 -bottom-[3px] h-2.5 bg-[repeating-linear-gradient(90deg,transparent_0_var(--shift),var(--color-gold)_var(--shift)_calc(var(--shift)+5px),transparent_calc(var(--shift)+5px)_12px)]";

// One strip of fabric with its teeth on the bottom edge.
// The same row of teeth is drawn closed, spreading and open, and each copy
// shows only its own part. That is much faster than moving every tooth.
export function ZipperSide({ className }: { className: string }) {
  return (
    <div className={`absolute inset-x-0 h-1/2 [--shift:0px] ${className}`}>
      <div className="size-full bg-line" style={{ clipPath: fabricShape }}>
        <div className="relative top-1.5 border-t border-dashed border-gold/50" />
      </div>
      <div
        className={teeth}
        style={{ clipPath: "inset(0 calc(100% - var(--slider)) 0 0)" }}
      />
      <div
        className={teeth}
        style={{
          clipPath: `inset(0 calc(100% - ${spreadEnd}) 0 var(--slider))`,
          transform: "skewY(atan(-1 / 5))",
          transformOrigin: "var(--slider) 100%",
        }}
      />
      <div
        className={`${teeth} -translate-y-(--gap)`}
        style={{ clipPath: `inset(0 0 0 ${spreadEnd})` }}
      />
    </div>
  );
}
