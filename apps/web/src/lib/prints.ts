import addisAbaba from "../assets/shirts/addis-ababa.webp";
import gigi from "../assets/shirts/gigi.webp";
import her from "../assets/shirts/her.webp";
import humble from "../assets/shirts/humble.webp";
import jordan from "../assets/shirts/jordan.webp";
import kanye from "../assets/shirts/kanye.webp";
import lauryn from "../assets/shirts/lauryn.webp";
import lion from "../assets/shirts/lion.webp";
import pink from "../assets/shirts/pink.webp";
import pray from "../assets/shirts/pray.webp";
import psycho from "../assets/shirts/psycho.webp";
import unseen from "../assets/shirts/unseen.webp";
import vi from "../assets/shirts/vi.webp";
import west from "../assets/shirts/west.webp";
import xo from "../assets/shirts/xo.webp";

export type Print = { id: string; name: string; image: string };

export const prints = {
  lion: { id: "lion", name: "Lion of Judah", image: lion },
  her: { id: "her", name: "Her", image: her },
  gigi: { id: "gigi", name: "Gigi", image: gigi },
  unseen: { id: "unseen", name: "Unseen", image: unseen },
  psycho: { id: "psycho", name: "Psychodrama", image: psycho },
  lauryn: { id: "lauryn", name: "Lauryn", image: lauryn },
  addisAbaba: { id: "addis-ababa", name: "Addis Ababa", image: addisAbaba },
  jordan: { id: "jordan", name: "Jordan", image: jordan },
  humble: { id: "humble", name: "Be humble", image: humble },
  pink: { id: "pink", name: "PinkPantheress", image: pink },
  west: { id: "west", name: "Kanye West", image: west },
  kanye: { id: "kanye", name: "Kanye", image: kanye },
  pray: { id: "pray", name: "Pray for cars", image: pray },
  vi: { id: "vi", name: "VI", image: vi },
  xo: { id: "xo", name: "XO", image: xo },
} satisfies Record<string, Print>;

// The studio page does not exist yet. It will read the print from the address.
export const studioLink = (print: Print) => `/create?print=${print.id}`;
