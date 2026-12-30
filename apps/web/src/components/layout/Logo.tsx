import logoPhoto from "../../assets/qal.png";

export function Logo({ height = "h-7" }: { height?: string }) {
  return <img className={`w-auto ${height}`} src={logoPhoto} alt="QAL" />;
}
