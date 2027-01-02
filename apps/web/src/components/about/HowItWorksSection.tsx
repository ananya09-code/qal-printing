import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";
import { shirtPhotoLink } from "../../lib/shirtImage";
import { useShop } from "../../lib/shop";
import { buttonStyles } from "../buttonStyles";
import { MakeItPicture } from "../landing-page/delivery/MakeItPicture";
import { OrderItPicture } from "../landing-page/delivery/OrderItPicture";
import { PrintItPicture } from "../landing-page/delivery/PrintItPicture";
import { WearItPicture } from "../landing-page/delivery/WearItPicture";
import { ReadyTime } from "../ReadyTime";
import { TibebStrip } from "../TibebStrip";

// The owner can put a real photo in the place of each picture, on
// /admin/settings.
const steps = [
  {
    id: "make",
    title: "Make it",
    text: "Pick one of our shirts, or upload your own picture. Put your picture on the front, the back or both, and turn the shirt to see it.",
    picture: <MakeItPicture />,
  },
  {
    id: "order",
    title: "Order it",
    text: "Pick your size, then sign up with your phone number and show us your place on the map. You only do that once. You pay with Telebirr after you order.",
    picture: <OrderItPicture />,
  },
  {
    id: "print",
    title: "We print it",
    text: "We call you first to confirm the order and the delivery price. Then we press your print into the cotton, here in Addis Ababa.",
    picture: <PrintItPicture />,
  },
  {
    id: "wear",
    title: "Wear it",
    text: "It comes to your door, ready to go out.",
    picture: <WearItPicture />,
  },
] as const;

export function HowItWorksSection() {
  const photos = useShop()?.stepPhotos;
  const t = useT();

  return (
    <section id="how-it-works">
      <h1 className="page-width pt-6 pb-8.5 text-[clamp(38px,6.9cqw,92px)] leading-[0.98] font-black font-stretch-expanded tracking-[-0.03em] text-balance uppercase">
        {t("From your phone to your door")}
      </h1>
      <TibebStrip height="h-11 md:h-15" />

      <ol className="page-width grid gap-16 pt-11 pb-20 md:gap-24 md:pt-16 md:pb-30">
        {steps.map((step) => (
          <li
            key={t(step.title)}
            className="group grid gap-5.5 md:grid-cols-[5fr_6fr] md:items-center md:gap-18 md:even:grid-cols-[6fr_5fr]"
          >
            <div
              aria-hidden="true"
              className="always-dark @container relative aspect-square overflow-hidden rounded-md md:group-even:order-2"
            >
              {photos?.[step.id] ? (
                <img
                  src={shirtPhotoLink(photos[step.id]!)}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover"
                />
              ) : (
                step.picture
              )}
            </div>
            <div className="space-y-4.5">
              <h2 className="text-[10cqw] leading-[0.98] font-black font-stretch-expanded tracking-[-0.03em] text-balance uppercase md:text-[min(6.4cqw,96px)]">
                {t(step.title)}
              </h2>
              <p className="text-[19px] text-pretty">{t(step.text)}</p>
              {step.id === "print" && (
                <ReadyTime className="text-[19px] font-bold" />
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="page-width pb-20 text-center md:pb-30">
        <Link
          to="/create"
          className={`${buttonStyles.gold} min-h-13 px-7 text-lg`}
        >
          {t("Make a shirt")}
        </Link>
      </div>
    </section>
  );
}
