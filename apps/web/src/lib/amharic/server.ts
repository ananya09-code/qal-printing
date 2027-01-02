// The Amharic for what the shop's server answers when something is wrong, with a
// name or a number in it. The ones without are in customer.ts and owner.ts. When
// you change a sentence in apps/api, change it here too.
export const serverTexts: Record<string, string> = {
  "{name} is out of stock. Remove it to order the rest.":
    "«{name}» አልቋል። ሌሎቹን ለማዘዝ ያስወግዱት።",
  "{name} no longer comes in {color}, size {size}. Remove it and pick again.":
    "«{name}» በ{color} ቀለም፣ በመጠን {size} አሁን የለም። ያስወግዱት እና እንደገና ይምረጡ።",
  "{name} is sold out in size {size}. Pick another size.":
    "«{name}» በመጠን {size} አልቋል። ሌላ መጠን ይምረጡ።",
  "We can't print on the {side} of size {size} yet. Pick another size.":
    "በመጠን {size} {side} ላይ ማተም ገና አንችልም። ሌላ መጠን ይምረጡ።",
  "We can't print on the {side} of {size} yet. Pick another size.":
    "በመጠን {size} {side} ላይ ማተም ገና አንችልም። ሌላ መጠን ይምረጡ።",
  "We can't print on the {side} of {size} any more. Edit it to pick another size.":
    "በመጠን {size} {side} ላይ ማተም አሁን አንችልም። ሌላ መጠን ለመምረጥ ያስተካክሉት።",
  "The picture on the {side} goes outside the area we can print.":
    "{side} ላይ ያለው ሥዕል ማተም ከምንችልበት ቦታ ይወጣል።",
  "Order up to {count} of your own designs at a time.":
    "በአንድ ጊዜ እስከ {count} የራስዎ ዲዛይኖች ይዘዙ።",
  "Order up to {count} different shirts at a time.":
    "በአንድ ጊዜ እስከ {count} የተለያዩ ቲሸርቶች ይዘዙ።",
  "Order 1 to {count} shirts.": "ከ1 እስከ {count} ቲሸርቶች ይዘዙ።",

  // Only the owner sees these.
  "Enter 1 to {count} days.": "ከ1 እስከ {count} ቀናት ያስገቡ።",
  "{place}: enter whole birr, 0 for free, or leave it empty.":
    "{place}፦ ሙሉ ብር ያስገቡ፣ ነጻ ከሆነ 0፣ ወይም ባዶ ይተዉት።",
  "Size {size}, {side}: enter a width and a height from 1 to 100 cm, or leave both empty.":
    "መጠን {size}፣ {side}፦ ከ1 እስከ 100 ሴ.ሜ ስፋት እና ቁመት ያስገቡ፣ ወይም ሁለቱንም ባዶ ይተዉ።",
  "Telegram is not set up here yet. In Vercel, add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID for {where}, then deploy again.":
    "ቴሌግራም እዚህ ገና አልተዘጋጀም። ድረ ገጹን የሠራውን ሰው የቴሌግራም ቁልፎቹን እንዲያስገባ ይጠይቁ።",
};
