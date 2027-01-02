import { SectionHeading } from "../SectionHeading";
import { DeliveryZipper } from "./DeliveryZipper";
import { DeliveryStep } from "./DeliveryStep";
import { MakeItPicture } from "./MakeItPicture";
import { OrderItPicture } from "./OrderItPicture";
import { PrintItPicture } from "./PrintItPicture";
import { useDeliveryProgress } from "./useDeliveryProgress";
import { WearItPicture } from "./WearItPicture";
import { useT } from "../../../lib/language";

const steps = [
  {
    title: "Make it",
    text: "Pick one of our shirts or upload your own picture.",
    picture: <MakeItPicture />,
  },
  {
    title: "Order it",
    text: "Choose your size. Pay with Telebirr after you order.",
    picture: <OrderItPicture />,
  },
  {
    title: "We print it",
    text: "We call you first, then press it in Addis Ababa.",
    picture: <PrintItPicture />,
  },
  {
    title: "Wear it",
    text: "It comes to your door, ready to go out.",
    picture: <WearItPicture />,
  },
];

export function DeliverySection() {
  const t = useT();
  const { tripRef, stepsReached } = useDeliveryProgress(steps.length);

  return (
    <section className="relative isolate py-18 md:py-30">
      <div className="page-width space-y-11">
        <SectionHeading>{t("From your phone to your door")}</SectionHeading>

        {/* The zipper closes down the side on phones and across on desktop. */}
        <div
          ref={tripRef}
          className="relative grid gap-5 pl-11 [--progress:0.96] md:grid-cols-4 md:gap-x-5.5 md:gap-y-8.5 md:pl-0"
        >
          <DeliveryZipper />
          {steps.map((step, index) => (
            <DeliveryStep
              key={step.title}
              picture={step.picture}
              title={t(step.title)}
              text={t(step.text)}
              isReached={index < stepsReached}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
