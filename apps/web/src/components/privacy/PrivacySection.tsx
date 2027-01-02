import { useT } from "../../lib/language";
import { Facts, Half, Part } from "./TextParts";

// The columns are in apps/api/src/db/schema.ts.
const kept = [
  [
    "Your phone number",
    "To call you about your order, and so you can sign in.",
  ],
  [
    "Your name and your place",
    "To bring your order to you. Your place is your sub-city and the pin you put on the map, or the place you typed.",
  ],
  [
    "Your age group",
    "Only if you pick one. We count how many customers are in each group, to know who our shirts are for.",
  ],
  [
    "Your orders",
    "The shirts, sizes, prices and your note, how far each order is, and if we called and nobody answered. We need them to print and deliver your order.",
  ],
  [
    "Your own pictures",
    "When you send an order with your own design, we get the finished design and the pictures in it. If you removed a background, we also get the picture as it was before. We need them to print your shirt.",
  ],
  [
    "Your payment",
    "The Telebirr transaction number, and the screenshot or receipt if you send one. We use them to check that your money came.",
  ],
  [
    "Your password",
    "We only save it in a scrambled form that nobody can read, not even us.",
  ],
  [
    "Your internet address",
    "When you sign in or sign up, we count the tries from your internet address and for your phone number, so nobody can guess your password. We save both only as a code. We delete it the next time someone signs in after 10 minutes.",
  ],
] as const;

const services = [
  [
    "Vercel",
    "Runs this site. What you send us goes through it, and it sees your internet address.",
  ],
  ["Neon", "Keeps our list of customers, orders and payment numbers."],
  [
    "Cloudflare",
    "Keeps the pictures, screenshots and receipts you send, in private storage.",
  ],
  [
    "Telegram",
    "Brings the owner a message about each order and payment: the order number, the shirts, the price, your sub-city and a button that opens your pin. Your name, phone number and pictures are not in it.",
  ],
  [
    "links.et",
    "Checks your Telebirr payment. We send it your transaction number, the price and our own Telebirr account.",
  ],
  [
    "OpenFreeMap",
    "Draws the map. It sees your internet address and which part of the map you look at.",
  ],
  [
    "Google",
    "Sends the letter styles of this site to your browser, so it sees your internet address. When the owner opens your pin in Google Maps, Google also gets that place.",
  ],
] as const;

export function PrivacySection() {
  const t = useT();

  return (
    <Half id="privacy" title="Privacy">
      <Part title="What we keep, and why">
        <p>
          {t(
            "To order, you must give us your phone number, name and place. Without them we can't deliver. Your age group and a note are up to you.",
          )}
        </p>
        <Facts facts={kept} />
      </Part>

      <Part title="Who gets it">
        <p>
          {t(
            "In the shop, only the owner can open your place, your pictures and your payments. These services help us run the site. This is what each one does and gets:",
          )}
        </p>
        <Facts facts={services} />
        <p>
          {t(
            "Our database is in the United States. Your pictures are also kept outside Ethiopia.",
          )}
        </p>
        <p>{t("This site has no ads, and nothing that follows you to other sites.")}</p>
      </Part>

      <Part title="What stays on your phone or computer">
        <p>
          {t(
            "One cookie keeps you signed in for 30 days. Your browser also remembers your cart, designs you have not finished, small pictures of designs you ordered, the links to your payment pages, your language, and white or dark mode.",
          )}
        </p>
        <p>
          {t(
            "When you sign out, the pictures of your orders and the payment links are removed from that browser.",
          )}
        </p>
        <p>
          {t(
            "Anyone who has the link to your payment page can open it, so don't share it.",
          )}
        </p>
      </Part>

      <Part title="How long we keep it">
        <p>
          {t(
            "Your account, orders and pictures are not deleted by themselves after some time. You can ask us to delete them.",
          )}
        </p>
      </Part>

      <Part title="What you can ask us">
        <p>
          {t(
            "You can see and change your name and place yourself, in My details. You can also ask us what we know about you, and ask us to correct it, delete it or stop using it.",
          )}
        </p>
        <p>
          {t(
            "If you are not happy with our answer, you can complain to the Ethiopian Communications Authority.",
          )}
        </p>
      </Part>

      <Part title="If you are under 16">
        <p>
          {t("Ask your parent or guardian to sign up and order for you.")}
        </p>
      </Part>
    </Half>
  );
}
