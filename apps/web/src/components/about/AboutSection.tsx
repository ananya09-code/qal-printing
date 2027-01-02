import goldWall from "../../assets/gold-wall.webp";
import { useT } from "../../lib/language";

export function AboutSection() {
  const t = useT();
  return (
    <section id="about">
      <div
        className="always-dark bg-size-[auto_100%] bg-center bg-no-repeat pt-[22cqw] pb-[32cqw] text-ink md:bg-size-[100%_100%] md:pt-27.5 md:pb-42.5"
        style={{ backgroundImage: `url(${goldWall})` }}
      >
        <div className="page-width">
          <p
            aria-hidden="true"
            lang="am"
            className="-ml-[0.03em] text-[clamp(170px,42cqw,520px)] leading-[1.05] font-black"
          >
            ቃል
          </p>
          <h2 className="text-[clamp(34px,7cqw,92px)] leading-[0.98] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
            {t("Qal means word.")}
          </h2>
        </div>
      </div>

      <div className="page-width grid gap-8 pt-14 pb-20 md:grid-cols-[3fr_2fr] md:items-start md:gap-15 md:pb-30">
        <p className="max-w-[19ch] text-[clamp(30px,5cqw,66px)] leading-[1.02] font-black font-stretch-[80%] tracking-[-0.02em] text-balance">
          {t("The best shirt is the one that says what you mean.")}
        </p>
        <div className="space-y-4.5 text-lg text-pretty">
          <p>
            {t(
              "Qal makes oversized custom shirts for people who want to wear their own ideas. We give young Ethiopians a good blank and the tools to put their own voice on it.",
            )}
          </p>
          <p>{t("Every shirt is printed in Addis Ababa.")}</p>
        </div>
      </div>
    </section>
  );
}
