import { Link } from "@tanstack/react-router";
import goldWall from "../../assets/gold-wall.webp";
import { ShirtPhoto } from "../ShirtPhoto";
import { TibebStrip } from "../TibebStrip";
import { SignInForm } from "./SignInForm";

export function SignInPage() {
  return (
    <main>
      <div className="grid md:min-h-160 md:grid-cols-2">
        <div
          className="flex items-center justify-center bg-cover bg-center px-[34%] py-8 md:order-2 md:bg-size-[100%_100%] md:px-[12%] md:pt-27.5 md:pb-35"
          style={{ backgroundImage: `url(${goldWall})` }}
        >
          <ShirtPhoto
            slug="gigi"
            alt="Black oversized tee with the Gigi print"
          />
        </div>

        <div className="mx-auto w-full space-y-5 px-5 pt-7 pb-14 md:max-w-130 md:self-center md:px-10 md:py-15">
          <h1 className="text-4xl leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[56px]">
            Sign in
          </h1>
          <p className="text-muted">
            Use the phone number from your order to see how it is going. If
            you're new, this makes your account.
          </p>
          <SignInForm />
          <p className="text-muted">
            You don't need an account to order.{" "}
            <Link
              to="/shirts"
              className="font-bold text-paper underline hover:text-gold"
            >
              Keep shopping
            </Link>
          </p>
        </div>
      </div>
      <TibebStrip height="h-8 md:h-11" />
    </main>
  );
}
