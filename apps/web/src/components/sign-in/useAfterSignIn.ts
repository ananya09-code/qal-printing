import { useNavigate } from "@tanstack/react-router";
import { countShirts, useCart } from "../../lib/cart";

// Someone with a full cart was about to buy, so they go back to it.
export function useAfterSignIn() {
  const navigate = useNavigate();
  const hasShirts = countShirts(useCart()) > 0;
  return () => navigate({ to: hasShirts ? "/cart" : "/account" });
}
