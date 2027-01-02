import { customerTexts } from "./customer";
import { ownerTexts } from "./owner";
import { privacyTexts } from "./privacy";
import { serverTexts } from "./server";
import { shirtTexts } from "./shirts";

// All the Amharic of the site. The key is the English text exactly as it is in
// the code. Keep what is in {curly brackets} as it is.
export const amharic: Record<string, string> = {
  ...shirtTexts,
  ...serverTexts,
  ...ownerTexts,
  ...privacyTexts,
  ...customerTexts,
};
