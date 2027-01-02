import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import goldWall from "../../../assets/gold-wall.webp";
import { Logo } from "../../layout/Logo";
import { ModeSwitch } from "../../mode/ModeSwitch";
import { ShirtPhoto } from "../../ShirtPhoto";
import { SignInForm } from "./SignInForm";
import { useT } from "../../../lib/language";
import { LanguageSwitch } from "../../language/LanguageSwitch";

// Without the shop's menu, so it is clear that this is not for customers.
// Phones only show the form.
export function SignInPage() {
  const t = useT();
  return (
    <main className="grid min-h-svh md:grid-cols-2">
      <div
        className="hidden items-center justify-center bg-size-[100%_100%] px-[12%] py-20 md:order-2 md:flex"
        style={{ backgroundImage: `url(${goldWall})` }}
      >
        <ShirtPhoto
          slug="gigi"
          alt={t("Black oversized tee with the Gigi print")}
        />
      </div>

      <div className="mx-auto w-full space-y-5 px-5 py-7 md:max-w-130 md:self-center md:px-10">
        <div className="flex items-center justify-between gap-4 pb-3">
          <Logo />
          <span className="ml-auto flex items-center gap-4.5">
            <LanguageSwitch />
            <ModeSwitch />
          </span>
          <Link
            to="/shirts"
            className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-gold"
          >
            <ArrowLeft size={20} aria-hidden="true" />
            {t("Back to the shop")}
          </Link>
        </div>
        <h1 className="text-4xl leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[56px]">
          {t("Owner sign in")}
        </h1>
        <SignInForm />
      </div>
    </main>
  );
}
