// The Amharic for the owner's pages, under /admin. A text that customers see too
// is in customer.ts.
export const ownerTexts: Record<string, string> = {
  // Menu
  Admin: "የሱቁ አስተዳደር",
  Today: "ዛሬ",
  Orders: "ትዕዛዞች",
  Sales: "ሽያጭ",
  Prices: "ዋጋዎች",
  "Print sizes": "የህትመት መጠኖች",
  Customers: "ደንበኞች",
  Settings: "ቅንብሮች",
  More: "ተጨማሪ",
  "View the shop": "ሱቁን ይመልከቱ",
  "Go to Today": "ወደ «ዛሬ» ገጽ ይሂዱ",

  // Used on many pages
  "Show all": "ሁሉንም ያሳዩ",
  "Go back": "ይመለሱ",
  "Not saved yet.": "ገና አልተቀመጠም።",
  "Saved.": "ተቀምጧል።",
  "Leave without saving?": "ሳያስቀምጡ ይውጡ?",
  "What you changed on this page will be gone.": "በዚህ ገጽ ላይ የቀየሩት ሁሉ ይጠፋል።",
  Leave: "ይውጡ",
  "Stay here": "እዚህ ይቆዩ",
  "Open in Google Maps": "በጉግል ካርታ ይክፈቱ",
  "Add a photo": "ፎቶ ይጨምሩ",
  "No internet. You can't save anything until it is back.":
    "ኢንተርኔት የለም። እስኪመለስ ድረስ ምንም ማስቀመጥ አይችሉም።",

  // Signing in
  "Owner sign in": "የባለቤት መግቢያ",
  Email: "ኢሜይል",
  "Ask the person who built this site. They can make a new one in a minute.":
    "ይህን ድረ ገጽ የሠራውን ሰው ይጠይቁ። በደቂቃ ውስጥ አዲስ ያወጣልዎታል።",
  "Enter your email and password": "ኢሜይልዎን እና የይለፍ ቃልዎን ያስገቡ",
  "Wrong email or password.": "ኢሜይሉ ወይም የይለፍ ቃሉ ትክክል አይደለም።",
  "Could not sign in. Please try again.": "መግባት አልተቻለም። እባክዎ እንደገና ይሞክሩ።",

  // The steps of an order
  all: "ሁሉም",
  placed: "የታዘዘ",
  confirmed: "የተረጋገጠ",
  printing: "በህትመት ላይ",
  ready: "ዝግጁ",
  "on the way": "በመንገድ ላይ",
  delivered: "የደረሰ",
  cancelled: "የተሰረዘ",
  "not paid": "ያልተከፈለ",
  "Not paid": "አልተከፈለም",
  "Check payment first": "መጀመሪያ ክፍያውን ያረጋግጡ",
  "Confirm and print": "ያረጋግጡ እና ያትሙ",
  "Mark as printed": "ታትሟል ይበሉ",
  "Mark as delivered": "ደርሷል ይበሉ",
  "Mark as paid": "ተከፍሏል ይበሉ",
  "Mark as not paid": "አልተከፈለም ይበሉ",
  "I didn't get it": "አልደረሰኝም",
  "Check it again": "እንደገና ያረጋግጡ",
  "Change status": "ሁኔታውን ይቀይሩ",
  Status: "ሁኔታ",

  // Orders
  "1 order": "1 ትዕዛዝ",
  "{count} orders": "{count} ትዕዛዞች",
  "No orders yet": "እስካሁን ትዕዛዝ የለም",
  "Orders that customers send will show here.": "ደንበኞች የሚልኳቸው ትዕዛዞች እዚህ ይታያሉ።",
  "Search orders": "ትዕዛዞችን ይፈልጉ",
  "Order, name, phone or area": "ትዕዛዝ፣ ስም፣ ስልክ ወይም ቦታ",
  "Filter by status": "በሁኔታ ይለዩ",
  'No order matches "{text}"': "«{text}» የሚል ትዕዛዝ የለም",
  "No orders here now": "አሁን እዚህ ትዕዛዝ የለም",
  "Ordered {date}": "የታዘዘው፦ {date}",
  "Note: {note}": "ማስታወሻ፦ {note}",
  "Shirts:": "ቲሸርቶች፦",
  "Delivery:": "ማድረሻ፦",
  "Total:": "ጠቅላላ፦",
  "no price yet": "ገና ዋጋ የለውም",
  free: "ነጻ",
  "Add the price": "ዋጋውን ይጨምሩ",
  "Delivery price": "የማድረሻ ዋጋ",
  "Delivery to {place}, ETB": "ማድረሻ ወደ {place}፣ በብር",
  "0 is free": "0 ማለት ነጻ",
  "Shirts and delivery": "ቲሸርቶች እና ማድረሻ",
  "You can leave it empty and fill it in later.": "ባዶ ትተውት በኋላ መሙላት ይችላሉ።",
  "{order} is not paid yet.": "{order} ገና አልተከፈለም።",
  "Confirm {order} for {name}?": "{order}ን ለ{name} ያረጋግጡ?",
  "Print it anyway": "ቢሆንም ያትሙት",
  "Call {name}, {phone}": "ወደ {name} ይደውሉ፣ {phone}",
  "Cancel {order}?": "{order} ይሰረዝ?",
  '{name} sees "This order was cancelled" in My orders.':
    "{name} «የእኔ ትዕዛዞች» ውስጥ «ይህ ትዕዛዝ ተሰርዟል» የሚል ያያል።",
  "Cancel the order": "ትዕዛዙን ይሰርዙ",
  "Keep it": "ያቆዩት",
  "Nothing left to pay.": "የቀረ ክፍያ የለም።",
  "To collect: {price}": "የሚሰበሰብ፦ {price}",
  ", and delivery": "፣ እና የማድረሻ ዋጋ",
  "To collect: delivery": "የሚሰበሰብ፦ የማድረሻ ዋጋ",

  // Changing an order
  "Change the order": "ትዕዛዙን ያስተካክሉ",
  "Change {order}": "{order}ን ያስተካክሉ",
  "The customer's pin on the map": "ደንበኛው በካርታው ላይ ያሳየው ቦታ",
  "A church, school, hotel or café near them":
    "በአቅራቢያቸው ያለ ቤተ ክርስቲያን፣ ትምህርት ቤት፣ ሆቴል ወይም ካፌ",
  "Keep the customer's pin": "ደንበኛው ያሳየውን ቦታ ይተዉት",
  "This changes only this order, not the customer's account.":
    "ይህ የሚቀይረው ይህን ትዕዛዝ ብቻ ነው፣ የደንበኛውን መለያ አይቀይርም።",
  "Already paid": "እስካሁን የተከፈለ",
  "New delivery price": "አዲሱ የማድረሻ ዋጋ",
  "This order is finished, so it can't change.": "ይህ ትዕዛዝ ስላለቀ ሊስተካከል አይችልም።",

  // What the last button did
  "{order} did not change.": "{order} አልተቀየረም።",
  "{order} is new again.": "{order} እንደገና አዲስ ሆኗል።",
  "{order} is ready to print.": "{order} ለመታተም ዝግጁ ነው።",
  "{order} is printed and ready to deliver.": "{order} ታትሟል፣ ለማድረስ ዝግጁ ነው።",
  "{order} is delivered.": "{order} ደርሷል።",
  "{order} is cancelled.": "{order} ተሰርዟል።",
  "{order} is paid.": "{order} ተከፍሏል።",
  "{order} is not paid.": "{order} አልተከፈለም።",
  "{order}: you have {paid}, {left} is missing.":
    "{order}፦ {paid} ደርሶዎታል፣ {left} ይቀራል።",
  "{order} is marked as money not received.": "{order}፦ ገንዘቡ አልደረሰም ተብሏል።",
  "{order} is back in payments to check.": "{order} ወደሚረጋገጡ ክፍያዎች ተመልሷል።",
  "{order} moved down the list. Try again later.":
    "{order} ወደ ዝርዝሩ ታች ወርዷል። በኋላ እንደገና ይደውሉ።",
  "{order} is back where it was.": "{order} ወደ ነበረበት ተመልሷል።",
  "{order} has no delivery price now.": "{order} አሁን የማድረሻ ዋጋ የለውም።",
  "{order} has a delivery price of {price}.": "የ{order} የማድረሻ ዋጋ {price} ሆኗል።",

  // Payments
  "Transaction number:": "የግብይት ቁጥር፦",
  "You have {paid} of {total}": "ከ{total} ውስጥ {paid} ደርሶዎታል",
  "On the receipt: {price}": "ደረሰኙ ላይ ያለው፦ {price}",
  "You checked it.": "እርስዎ አረጋግጠውታል።",
  "{price} missing": "{price} ይቀራል",
  "{price} too much": "{price} በትርፍ",
  "The customer paid {price} too much. Agree with them what to do.":
    "ደንበኛው {price} በትርፍ ከፍሏል። ምን እንደሚደረግ ከደንበኛው ጋር ይስማሙ።",
  "Another amount": "ሌላ መጠን",
  "I gave it back": "ትርፉን መልሻለሁ",
  "How much did you get for {order}?": "ለ{order} ስንት ብር ደረሰዎ?",
  "All the money for the shirts, ETB": "ለቲሸርቶቹ የደረሰዎ ገንዘብ በሙሉ፣ በብር",
  "Enter how much you got, in birr.": "የደረሰዎን ገንዘብ በብር ያስገቡ።",
  "Add up every payment for this order, without delivery.":
    "ለዚህ ትዕዛዝ የተከፈለውን ሁሉ ይደምሩ፣ ማድረሻን ሳይጨምር።",
  "Too much": "በትርፍ የተከፈለ",
  "Still missing": "የሚቀረው",
  "A payment just came in for this order. Look at it again first.":
    "ለዚህ ትዕዛዝ አሁን ክፍያ ገብቷል። መጀመሪያ እንደገና ይመልከቱት።",
  "Checked with Telebirr.": "በቴሌብር ተረጋግጧል።",
  "It could not be checked automatically.": "በራሱ ሊረጋገጥ አልቻለም።",
  "Telebirr doesn't know this number.": "ቴሌብር ይህን ቁጥር አያውቀውም።",
  "Telebirr says this payment is not finished.": "ቴሌብር ይህ ክፍያ አላለቀም ይላል።",
  "The money went to another account, not yours.":
    "ገንዘቡ ወደ እርስዎ ሳይሆን ወደ ሌላ መለያ ሄዷል።",
  "The receipt doesn't clearly show that you got the money.":
    "ደረሰኙ ገንዘቡ እንደደረሰዎ በግልጽ አያሳይም።",
  "It is less than the total.": "ከጠቅላላው ያነሰ ነው።",
  "It is more than the total.": "ከጠቅላላው የበለጠ ነው።",
  "It may have been paid before this order was made.":
    "ይህ ትዕዛዝ ከመታዘዙ በፊት የተከፈለ ሊሆን ይችላል።",
  "This receipt was already used for another order.":
    "ይህ ደረሰኝ ለሌላ ትዕዛዝ ጥቅም ላይ ውሏል።",
  "The customer sent a picture, but no transaction number.":
    "ደንበኛው ሥዕል ልኳል፣ የግብይት ቁጥር ግን አልላከም።",
  "The same number was sent for {orders}. It can only pay for one order.":
    "ይኸው ቁጥር ለ{orders} ተልኳል። መክፈል የሚችለው ለአንድ ትዕዛዝ ብቻ ነው።",
  "You said that you didn't get this money. The customer sees that on their payment page.":
    "ይህ ገንዘብ እንዳልደረሰዎ ተናግረዋል። ደንበኛው ይህን በክፍያ ገጹ ላይ ያየዋል።",
  "Look for this payment in your Telebirr app before you mark the order as paid.":
    "ትዕዛዙ ተከፍሏል ከማለትዎ በፊት ይህን ክፍያ በቴሌብር መተግበሪያዎ ውስጥ ይፈልጉ።",
  "A picture is not enough, because it can be fake.":
    "ሥዕል ብቻ በቂ አይደለም፣ የውሸት ሊሆን ይችላል።",
  "Open PDF {number}": "ፒዲኤፍ {number} ይክፈቱ",
  "Open payment picture {number}": "የክፍያ ሥዕል {number} ይክፈቱ",
  "This picture did not load. Tap to open it.": "ይህ ሥዕል አልተከፈተም። ለመክፈት ይንኩት።",

  // What to print
  "The photo of {name} in the shop": "ሱቁ ውስጥ ያለው የ«{name}» ፎቶ",
  "The front and back of the {color} shirt": "የ{color} ቲሸርቱ ፊት እና ጀርባ",
  "Shirt from the shop. Print it from your own file: the site only has this photo, not the print or its size.":
    "ይህ የሱቁ ቲሸርት ነው። ከራስዎ ፋይል ያትሙት፦ ድረ ገጹ ይህ ፎቶ ብቻ ነው ያለው፣ ህትመቱ ወይም መጠኑ የለውም።",
  "picture {number} of {count}": "ሥዕል {number} ከ{count}",
  "(at the bottom)": "(ከታች)",
  "(on top)": "(ከላይ)",
  "Width: {percent}% of {area} cm = {width} cm":
    "ስፋት፦ የ{area} ሴ.ሜ {percent}% = {width} ሴ.ሜ",
  "Middle of the picture: {left} cm from the left and {top} cm from the top of the print area ({width} × {height} cm)":
    "የሥዕሉ መሐል፦ ከህትመት ቦታው ({width} × {height} ሴ.ሜ) ግራ {left} ሴ.ሜ፣ ከላዩ {top} ሴ.ሜ",
  "Turned {degrees}° to the right": "{degrees}° ወደ ቀኝ ዞሯል",
  "Turned {degrees}° to the left": "{degrees}° ወደ ግራ ዞሯል",
  "File: {width} × {height} pixels": "ፋይል፦ {width} × {height} ፒክስል",
  "This picture is small and may print blurry.":
    "ይህ ሥዕል ትንሽ ስለሆነ ደብዛዛ ሆኖ ሊታተም ይችላል።",
  "The customer removed the background. Print the cut-out.":
    "ደንበኛው የሥዕሉን ጀርባ አስወግዷል። የተቆረጠውን ያትሙ።",
  "Download the cut-out": "የተቆረጠውን ያውርዱ",
  "Download the original": "ዋናውን ያውርዱ",

  // Today
  "just now": "አሁን",
  "{order}, ordered {age}": "{order}፣ የታዘዘው {age}",
  "We could not get new orders. Check your internet, then open this page again.":
    "አዳዲስ ትዕዛዞችን ማምጣት አልቻልንም። ኢንተርኔትዎን ያረጋግጡ፣ ከዚያ ይህን ገጽ እንደገና ይክፈቱ።",
  "Orders to work on": "የሚሠሩ ትዕዛዞች",
  "to call and confirm": "የሚደወሉ",
  "to print": "የሚታተሙ",
  "to deliver": "የሚደርሱ",
  "Call these people first": "መጀመሪያ ለእነዚህ ይደውሉ",
  "Nobody to call. New orders show here by themselves.":
    "የሚደወልለት ሰው የለም። አዳዲስ ትዕዛዞች በራሳቸው እዚህ ይታያሉ።",
  "No answer": "አያነሳም",
  "No answer. Calls: {count}, last at {time}.":
    "አላነሳም። የተደወለው፦ {count} ጊዜ፣ የመጨረሻው {time} ላይ።",
  "No answer. Calls: {count}, last on {day}.":
    "አላነሳም። የተደወለው፦ {count} ጊዜ፣ የመጨረሻው {day}።",
  "Print next": "ቀጥሎ የሚታተሙ",
  "Nothing to print.": "የሚታተም የለም።",
  "Deliver next": "ቀጥሎ የሚደርሱ",
  "Nothing to deliver.": "የሚደርስ የለም።",
  "See all {count}": "ሁሉንም {count} ይመልከቱ",
  "1 payment to check": "1 የሚረጋገጥ ክፍያ",
  "{count} payments to check": "{count} የሚረጋገጡ ክፍያዎች",
  "Still missing in your shop": "ሱቅዎ ውስጥ ገና የጎደሉ",
  "Customers can't order their own design in {sizes}.":
    "ደንበኞች የራሳቸውን ዲዛይን በእነዚህ መጠኖች ማዘዝ አይችሉም፦ {sizes}።",
  "Fill in the print sizes": "የህትመት መጠኖቹን ይሙሉ",
  "Customers don't see {facts}.": "ደንበኞች እነዚህን አያዩም፦ {facts}።",
  "your phone number": "ስልክ ቁጥርዎ",
  "how many days an order takes": "ትዕዛዝ የሚፈጀው ቀን",
  "the sizes of your shirts": "የቲሸርቶችዎ መጠን",
  "if they can exchange a shirt": "ቲሸርት መቀየር እንደሚችሉ",
  "Fill in the settings": "ቅንብሮቹን ይሙሉ",
  "Customers don't see what delivery costs.": "ደንበኞች የማድረሻውን ዋጋ አያዩም።",
  "Fill in the delivery prices": "የማድረሻ ዋጋዎቹን ይሙሉ",

  // Sales
  "No sales yet": "እስካሁን ሽያጭ የለም",
  "When a customer orders, you will see the money and the best-selling shirts here.":
    "ደንበኛ ሲያዝ ገንዘቡን እና በብዛት የሚሸጡትን ቲሸርቶች እዚህ ያያሉ።",
  "Sales now": "የአሁኑ ሽያጭ",
  "This week": "በዚህ ሳምንት",
  "This month": "በዚህ ወር",
  yesterday: "ትናንት",
  "last week": "ባለፈው ሳምንት",
  "last month": "ባለፈው ወር",
  paid: "ተከፍሏል",
  "to collect": "የሚሰበሰብ",
  "To collect": "የሚሰበሰብ",
  "All orders: {price}, without delivery": "ሁሉም ትዕዛዞች፦ {price}፣ ያለ ማድረሻ",
  "Same as {before} at this time": "{before} በዚህ ጊዜ ከነበረው ጋር እኩል ነው",
  "{price} more than {before} at this time":
    "{before} በዚህ ጊዜ ከነበረው በ{price} ይበልጣል",
  "{price} less than {before} at this time":
    "{before} በዚህ ጊዜ ከነበረው በ{price} ያንሳል",
  "{price} still to collect": "{price} ገና ያልተሰበሰበ",
  "From {orders}, old and new. See who has not paid.":
    "ከ{orders}፣ የድሮም የአዲስም። ያልከፈለውን ይመልከቱ።",
  "Every order is paid.": "ሁሉም ትዕዛዞች ተከፍለዋል።",
  day: "ቀን",
  week: "ሳምንት",
  month: "ወር",
  "last {count} days": "ባለፉት {count} ቀናት",
  "last {count} weeks": "ባለፉት {count} ሳምንታት",
  "last {count} months": "ባለፉት {count} ወራት",
  "Week of {date}": "የ{date} ሳምንት",
  "Sales, {time}": "ሽያጭ፣ {time}",
  "No sales in the {time}": "{time} ሽያጭ የለም",
  "Show sales by": "ሽያጩ የሚታየው በ",
  'The chart shows the newest {count}. The rest is under "All the numbers".':
    "ሠንጠረዡ የቅርብ ጊዜዎቹን {count} ያሳያል። ሌሎቹ «ሁሉም ቁጥሮች» ውስጥ አሉ።",
  "All the numbers": "ሁሉም ቁጥሮች",
  "Money in ETB": "ገንዘቡ በብር",
  "Best sellers, {time}": "በብዛት የተሸጡ፣ {time}",
  "Custom designs": "የደንበኞች ዲዛይኖች",
  "All together,": "በአንድ ላይ፣",
  sold: "ተሽጧል",
  "What counts as a sale?": "ሽያጭ የሚባለው የትኛው ነው?",
  "Every order counts on the day the customer placed it. Cancelled orders don't count.":
    "እያንዳንዱ ትዕዛዝ ደንበኛው ባዘዘበት ቀን ይቆጠራል። የተሰረዙ ትዕዛዞች አይቆጠሩም።",
  'The money is the price of the shirts when they were ordered, without delivery. "Paid" is what customers have paid of it. "To collect" is what is still missing.':
    "ገንዘቡ ቲሸርቶቹ ሲታዘዙ የነበራቸው ዋጋ ነው፣ ማድረሻን አይጨምርም። «ተከፍሏል» ማለት ደንበኞች ከዚህ ውስጥ የከፈሉት ነው። «የሚሰበሰብ» ማለት ገና የሚቀረው ነው።",
  "Days start at midnight in Ethiopia, and weeks start on Monday.":
    "ቀን የሚጀምረው በኢትዮጵያ እኩለ ሌሊት ነው፣ ሳምንት የሚጀምረው ሰኞ ነው።",

  // Prices
  "A new price shows everywhere on the site within a minute. Orders you already have keep their old price.":
    "አዲስ ዋጋ በአንድ ደቂቃ ውስጥ በድረ ገጹ ሁሉ ላይ ይታያል። ቀድሞ የታዘዙት በድሮው ዋጋ ይቆያሉ።",
  "Customer's own design": "የደንበኛው የራሱ ዲዛይን",
  "Price of one shirt, ETB": "የአንድ ቲሸርት ዋጋ፣ በብር",
  "Extra for printing both sides, ETB": "ሁለቱም ጎን ሲታተም የሚጨመር፣ በብር",
  "0 means both sides cost the same as one.":
    "0 ማለት ሁለቱም ጎን እንደ አንድ ጎን ያስከፍላል ማለት ነው።",
  "What customers pay": "ደንበኞች የሚከፍሉት",
  "One side {one}. Both sides {both}.": "አንድ ጎን {one}። ሁለቱም ጎን {both}።",
  "Change this price": "ይህን ዋጋ ይቀይሩ",
  "Change the price of own designs?": "የራስ ዲዛይን ዋጋ ይቀየር?",
  "One side: {old} becomes {new}.": "አንድ ጎን፦ {old} የነበረው {new} ይሆናል።",
  "Both sides: {old} becomes {new}.": "ሁለቱም ጎን፦ {old} የነበረው {new} ይሆናል።",
  "Price changed.": "ዋጋው ተቀይሯል።",
  "Put back.": "ተመልሷል።",
  "Shirts in the shop": "ሱቁ ውስጥ ያሉ ቲሸርቶች",
  "{lowest} to {highest}": "ከ{lowest} እስከ {highest}",
  "Every shirt costs {price} now.": "የእያንዳንዱ ቲሸርት ዋጋ አሁን {price} ነው።",
  "Your shirts cost {price} now.": "የቲሸርቶችዎ ዋጋ አሁን {price} ነው።",
  "To change only one, open it here:": "የአንዱን ብቻ ለመቀየር እዚህ ይክፈቱት፦",
  "Shirts page": "የቲሸርቶች ገጽ",
  "New price for all shirts, ETB": "ለሁሉም ቲሸርቶች አዲስ ዋጋ፣ በብር",
  "Change all shirts": "የሁሉንም ዋጋ ይቀይሩ",
  "Change all": "ሁሉንም ይቀይሩ",
  "Change 1 shirt?": "የ1 ቲሸርት ዋጋ ይቀየር?",
  "Change {count} shirts?": "የ{count} ቲሸርቶች ዋጋ ይቀየር?",
  "From {old} to {new}. Customers see it within a minute.":
    "የነበረው፦ {old}። አዲሱ፦ {new}። ደንበኞች በአንድ ደቂቃ ውስጥ ያዩታል።",
  "All prices changed.": "ሁሉም ዋጋዎች ተቀይረዋል።",
  "The old prices are back.": "የድሮዎቹ ዋጋዎች ተመልሰዋል።",
  "Customers see this price in the cart and pay it when the shirt arrives. Write 0 if it is free. Leave a place empty if you want to agree the price on the phone.":
    "ደንበኞች ይህን ዋጋ በቅርጫቱ ውስጥ ያያሉ፣ ቲሸርቱ ሲደርስም ይከፍላሉ። ነጻ ከሆነ 0 ይጻፉ። ዋጋውን በስልክ መስማማት ከፈለጉ ቦታውን ባዶ ይተዉት።",
  "Save delivery prices": "የማድረሻ ዋጋዎችን ያስቀምጡ",
  "Delivery prices saved.": "የማድረሻ ዋጋዎች ተቀምጠዋል።",

  // Shirts
  "Add a shirt": "ቲሸርት ይጨምሩ",
  "Edit a shirt": "ቲሸርት ያስተካክሉ",
  "Edit shirt": "ቲሸርቱን ያስተካክሉ",
  "We could not find that shirt.": "ያንን ቲሸርት ማግኘት አልቻልንም።",
  "No shirts yet": "እስካሁን ቲሸርት የለም",
  "Add your first shirt": "የመጀመሪያውን ቲሸርት ይጨምሩ",
  "Customers can only make their own shirts until you add one.":
    "አንድ እስኪጨምሩ ድረስ ደንበኞች የራሳቸውን ቲሸርት ብቻ መሥራት ይችላሉ።",
  "Search shirts": "ቲሸርቶችን ይፈልጉ",
  "Search by name or category": "በስም ወይም በምድብ ይፈልጉ",
  "Tap a size when it has run out. The shirts are in the same order as in the shop.":
    "መጠኑ ሲያልቅ ይንኩት። ቲሸርቶቹ የተቀመጡት ሱቁ ውስጥ ባሉበት ቅደም ተከተል ነው።",
  'No shirt matches "{text}"': "«{text}» የሚል ቲሸርት የለም",
  "Put {name} first": "«{name}»ን መጀመሪያ ያድርጉ",
  "Put first": "መጀመሪያ ያድርጉ",
  "Move {name} up": "«{name}»ን ወደ ላይ ያውጡ",
  "Move up": "ወደ ላይ ያውጡ",
  "Move {name} down": "«{name}»ን ወደ ታች ያውርዱ",
  "Move down": "ወደ ታች ያውርዱ",
  Hidden: "የተደበቀ",
  "All sold out": "ሁሉም አልቋል",
  "Back in stock": "እንደገና አለ",
  "Sizes of {name} that are in stock": "ያሉት የ«{name}» መጠኖች",
  "in stock": "አለ",
  Name: "ስም",
  "Name in Amharic (optional)": "ስም በአማርኛ (ግዴታ አይደለም)",
  Description: "መግለጫ",
  "Description in Amharic (optional)": "መግለጫ በአማርኛ (ግዴታ አይደለም)",
  "Price, ETB": "ዋጋ፣ በብር",
  "Category (optional)": "ምድብ (ግዴታ አይደለም)",
  "Category in Amharic (optional)": "ምድብ በአማርኛ (ግዴታ አይደለም)",
  "Such as Music or Addis": "ለምሳሌ ሙዚቃ ወይም አዲስ",
  "The shop gets a button for each category.":
    "ሱቁ ውስጥ ለእያንዳንዱ ምድብ አንድ ቁልፍ ይኖራል።",
  Colors: "ቀለሞች",
  "Sizes it comes in": "ያሉት መጠኖች",
  "In stock": "አለ",
  "Turn this off when every size has run out. For one size, use the Shirts list.":
    "ሁሉም መጠኖች ሲያልቁ ያጥፉት። ለአንድ መጠን የቲሸርቶችን ዝርዝር ይጠቀሙ።",
  "Show in the shop": "ሱቁ ውስጥ ያሳዩ",
  "Turn this off to hide the shirt from customers.": "ቲሸርቱን ከደንበኞች ለመደበቅ ያጥፉት።",
  "Save shirt": "ቲሸርቱን ያስቀምጡ",
  "An example: a shirt without a background": "ምሳሌ፦ ከጀርባው ምንም የሌለው ቲሸርት",
  "Which photo is right?": "ትክክለኛው ፎቶ የትኛው ነው?",
  "Only the shirt, seen from the front, without a background. A PNG or WebP works best.":
    "ቲሸርቱ ብቻ፣ ከፊት የተነሳ፣ ከጀርባው ምንም የሌለው። ፒኤንጂ ወይም ዌብፒ ፋይል ይመረጣል።",
  "The shop shows this one. Without it, the shirt is not in the shop.":
    "ሱቁ የሚያሳየው ይህን ነው። ያለ እሱ ቲሸርቱ ሱቁ ውስጥ አይታይም።",
  "Back (optional)": "ጀርባ (ግዴታ አይደለም)",
  "Also cut out.": "ይህም ከጀርባው ምንም የሌለው ይሁን።",
  "Close-up (optional)": "ከቅርብ (ግዴታ አይደለም)",
  "The print from very near, in good light.": "ህትመቱ በጣም ከቅርብ፣ በጥሩ ብርሃን የተነሳ።",
  "On a person (optional)": "ሰው ለብሶት (ግዴታ አይደለም)",
  "A real photo, if they said yes. The first page shows it too.":
    "እውነተኛ ፎቶ፣ ሰውየው ከፈቀደ። መነሻ ገጹም ያሳየዋል።",
  "What customers see": "ደንበኞች የሚያዩት",
  "No name yet": "ገና ስም የለውም",
  "No description yet.": "ገና መግለጫ የለውም።",
  "Delete this shirt": "ይህን ቲሸርት ይሰርዙ",
  "Delete {name}": "«{name}»ን ይሰርዙ",
  "Delete {name}?": "«{name}» ይሰረዝ?",
  "Its photos go too, and you can't undo this. To take it out of the shop for a while, use Hide instead.":
    "ፎቶዎቹም ይጠፋሉ፣ ይህንንም መመለስ አይቻልም። ለጊዜው ከሱቁ ለማውጣት «ይደብቁ» የሚለውን ይጠቀሙ።",
  "Delete it": "ይሰርዙት",
  "Deleting…": "በመሰረዝ ላይ…",

  // Print sizes
  "Enter the largest print you can make on each shirt size, in centimeters.":
    "በእያንዳንዱ የቲሸርት መጠን ላይ ማተም የሚችሉትን ትልቁን ህትመት በሴንቲሜትር ያስገቡ።",
  "Lay the shirt flat. Measure only the area you can print on, not the whole shirt. Width is from left to right. Height is from top to bottom.":
    "ቲሸርቱን ዘርግተው ያስቀምጡ። ሙሉውን ቲሸርት ሳይሆን ማተም የሚችሉበትን ቦታ ብቻ ይለኩ። ስፋት ከግራ ወደ ቀኝ ነው። ቁመት ከላይ ወደ ታች ነው።",
  "If a size is empty, customers can't order their own design in it. Shirts from the shop still work.":
    "አንድ መጠን ባዶ ከሆነ ደንበኞች በዚያ መጠን የራሳቸውን ዲዛይን ማዘዝ አይችሉም። የሱቁን ቲሸርቶች ግን ማዘዝ ይችላሉ።",
  "The back is the same as the front": "ጀርባው ከፊቱ ጋር እኩል ነው",
  "Then you only fill in the front.": "ከዚያ የፊቱን ብቻ ይሞላሉ።",
  "Width, cm": "ስፋት፣ ሴ.ሜ",
  "Height, cm": "ቁመት፣ ሴ.ሜ",
  "Customers can't order {size} yet.": "ደንበኞች {size} መጠን ማዘዝ ገና አይችሉም።",
  "Customers can't print on the {side} of {size} yet.":
    "ደንበኞች በመጠን {size} {side} ላይ ማሳተም ገና አይችሉም።",
  "Save print sizes": "የህትመት መጠኖችን ያስቀምጡ",
  "Print sizes saved.": "የህትመት መጠኖች ተቀምጠዋል።",

  // Customers
  "No customers yet": "እስካሁን ደንበኛ የለም",
  "Everyone who signs up or orders will show here.":
    "የሚመዘገቡ ወይም የሚያዙ ሁሉ እዚህ ይታያሉ።",
  "1 customer": "1 ደንበኛ",
  "{count} customers": "{count} ደንበኞች",
  "Search customers": "ደንበኞችን ይፈልጉ",
  "Name or phone": "ስም ወይም ስልክ",
  "Who paid the most is first. Tap someone to see their orders.":
    "ብዙ የከፈለው መጀመሪያ ነው። ትዕዛዞቹን ለማየት ስሙን ይንኩ።",
  'Nobody matches "{text}"': "«{text}» የሚል ደንበኛ የለም",
  "No name": "ስም የለውም",
  "no account": "መለያ የለውም",
  "Age groups": "የዕድሜ ክልል",
  "Customers can tell us their age when they sign up.":
    "ደንበኞች ሲመዘገቡ ዕድሜያቸውን ሊነግሩን ይችላሉ።",
  "Accounts that did: {answered} of {accounts}.":
    "የነገሩን፦ ከ{accounts} መለያዎች {answered}።",
  "Customer forgot a password?": "ደንበኛ የይለፍ ቃል ረሳ?",
  "First call them back on the phone number of the account, so you know it is them. Then make a new password here and read it to them.":
    "ራሳቸው መሆናቸውን ለማረጋገጥ መጀመሪያ በመለያው ስልክ ቁጥር መልሰው ይደውሉላቸው። ከዚያ እዚህ አዲስ የይለፍ ቃል አውጥተው ያንብቡላቸው።",
  "Customer's phone number": "የደንበኛው ስልክ ቁጥር",
  "Make a new password": "አዲስ የይለፍ ቃል ያውጡ",
  "Make the password": "አዎ፣ ያውጡ",
  "Making it…": "በማውጣት ላይ…",
  "Make a new password for {phone}?": "ለ{phone} አዲስ የይለፍ ቃል ይውጣ?",
  "The old password stops working. The name, address and orders stay.":
    "የድሮው የይለፍ ቃል መሥራት ያቆማል። ስሙ፣ አድራሻው እና ትዕዛዞቹ ይቆያሉ።",
  "Read it to them now, because it shows only once. They can change it in My details.":
    "የሚታየው አንድ ጊዜ ብቻ ስለሆነ አሁኑኑ ያንብቡላቸው። «የእኔ መረጃ» ውስጥ መቀየር ይችላሉ።",

  // Settings
  "Customers see all of this on the site. What you leave empty is not shown, so you can fill it in little by little.":
    "ደንበኞች ይህን ሁሉ በድረ ገጹ ላይ ያያሉ። ባዶ የተዉት አይታይም፣ ስለዚህ ቀስ በቀስ መሙላት ይችላሉ።",
  "How customers reach you": "ደንበኞች እንዴት ያገኙዎታል",
  "At the bottom of every page, in Help, and when something goes wrong.":
    "በእያንዳንዱ ገጽ ግርጌ፣ በእገዛ ውስጥ እና ችግር ሲፈጠር ይታያል።",
  "Opening hours": "የሥራ ሰዓት",
  "Monday to Saturday, 9:00 to 18:00": "ከሰኞ እስከ ቅዳሜ፣ ከጠዋቱ 3 እስከ ምሽቱ 12 ሰዓት",
  "The same in Amharic (optional)": "ይኸው በአማርኛ (ግዴታ አይደለም)",
  "Telegram link": "የቴሌግራም ሊንክ",
  "Instagram link": "የኢንስታግራም ሊንክ",
  "TikTok link": "የቲክቶክ ሊንክ",
  "How long an order takes": "ትዕዛዝ ምን ያህል ጊዜ ይወስዳል",
  "On every shirt, in the cart, after paying and in Help.":
    "በእያንዳንዱ ቲሸርት ገጽ፣ በቅርጫቱ፣ ከክፍያ በኋላ እና በእገዛ ውስጥ ይታያል።",
  "Days from the order to the customer's door": "ከትዕዛዙ እስከ ደንበኛው ደጅ ያለው ቀን",
  'Opens with "Which size?" next to the sizes. Lay each shirt flat. Measure around the chest, and from the neck down.':
    "ከመጠኖቹ አጠገብ ባለው «የትኛው መጠን?» ይከፈታል። እያንዳንዱን ቲሸርት ዘርግተው የደረቱን ዙሪያ እና ከአንገት እስከ ታች ያለውን ይለኩ።",
  "Chest, cm": "ደረት፣ ሴ.ሜ",
  "Length, cm": "ርዝመት፣ ሴ.ሜ",
  "The person in your photos": "ፎቶዎችዎ ላይ ያለው ሰው",
  "The person in the photo is 1.75 m and wears L.":
    "ፎቶው ላይ ያለው ሰው ቁመቱ 1.75 ሜትር ነው፣ የለበሰው L ነው።",
  "Your rules": "የሱቅዎ ደንቦች",
  "The answers in Help. Write only what you really do.":
    "በእገዛ ውስጥ የሚታዩ መልሶች ናቸው። በእውነት የሚያደርጉትን ብቻ ይጻፉ።",
  "Photos for How it works": "«እንዴት ይሠራል» ውስጥ የሚታዩ ፎቶዎች",
  "On the About page. Without a photo, it shows a drawing.":
    "«ስለ እኛ» ገጽ ላይ ይታያሉ። ፎቶ ከሌለ ሥዕል ያሳያል።",
  "Someone making a design, or the blank shirts.":
    "ዲዛይን የሚሠራ ሰው፣ ወይም ያልታተመባቸው ቲሸርቶች።",
  "Someone ordering on their phone.": "በስልኩ የሚያዝ ሰው።",
  "Your press at work.": "ማተሚያዎ ሲሠራ።",
  "The finished shirt on a person.": "ያለቀውን ቲሸርት የለበሰ ሰው።",
  "Save settings": "ቅንብሮቹን ያስቀምጡ",
  "Telegram alerts": "የቴሌግራም መልእክቶች",
  "You get a Telegram message for each new order and payment. Send a test to see if it works.":
    "ለእያንዳንዱ አዲስ ትዕዛዝ እና ክፍያ የቴሌግራም መልእክት ይደርስዎታል። እንደሚሠራ ለማየት የሙከራ መልእክት ይላኩ።",
  "Send a test message": "የሙከራ መልእክት ይላኩ",
  "Sent. Look in your Telegram.": "ተልኳል። ቴሌግራምዎን ይመልከቱ።",

  // When something goes wrong
  "Telegram doesn't know this bot. Copy the token from BotFather again into TELEGRAM_BOT_TOKEN in Vercel, then deploy again.":
    "ቴሌግራም ይህን ቦት አያውቀውም። ድረ ገጹን የሠራውን ሰው የቦቱን ቁልፍ እንደገና እንዲያስገባ ይጠይቁ።",
  "Telegram can't find your chat. Open your bot in Telegram and press Start. If it still fails, check TELEGRAM_CHAT_ID in Vercel.":
    "ቴሌግራም የእርስዎን ውይይት ማግኘት አልቻለም። ቦትዎን በቴሌግራም ከፍተው የመጀመሪያውን ቁልፍ ይጫኑ። አሁንም ካልሠራ ድረ ገጹን የሠራውን ሰው ይጠይቁ።",
  "The bot is not allowed to write to you. Open your bot in Telegram and press Start.":
    "ቦቱ ለእርስዎ እንዲጽፍ አልተፈቀደለትም። ቦትዎን በቴሌግራም ከፍተው የመጀመሪያውን ቁልፍ ይጫኑ።",
  "Telegram did not answer. Try again in a minute.":
    "ቴሌግራም አልመለሰም። ከአንድ ደቂቃ በኋላ እንደገና ይሞክሩ።",
  "Pick a status from the list.": "ከዝርዝሩ ሁኔታ ይምረጡ።",
  "Enter the delivery price in whole birr, or 0 for free.":
    "የማድረሻውን ዋጋ በሙሉ ብር ያስገቡ፣ ነጻ ከሆነ 0።",
  "Nothing to change.": "የሚቀየር ነገር የለም።",
  "Enter a price in whole birr.": "ዋጋውን በሙሉ ብር ያስገቡ።",
  "Enter the extra in whole birr, or 0 for no extra.":
    "የሚጨመረውን በሙሉ ብር ያስገቡ፣ ጭማሪ ከሌለ 0።",
  "Give the shirt a name.": "ለቲሸርቱ ስም ይስጡት።",
  "Pick at least one color.": "ቢያንስ አንድ ቀለም ይምረጡ።",
  "Pick at least one size.": "ቢያንስ አንድ መጠን ይምረጡ።",
  "Another shirt has used this name. Pick a different one.":
    "ይህን ስም ሌላ ቲሸርት ተጠቅሞበታል። ሌላ ይምረጡ።",
  "Shirt not found.": "ቲሸርቱ አልተገኘም።",
  "A link is not right. Copy it again, like t.me/yourshop.":
    "አንድ ሊንክ ትክክል አይደለም። እንደገና ይቅዱት።",
  "For each shirt size, enter the chest and the length in cm, or leave both empty.":
    "ለእያንዳንዱ መጠን ደረቱን እና ርዝመቱን በሴ.ሜ ያስገቡ፣ ወይም ሁለቱንም ባዶ ይተዉ።",
  "No account has this phone number.": "በዚህ ስልክ ቁጥር የተመዘገበ መለያ የለም።",
  "This account has no password. Ask them to sign up with this number.":
    "ይህ መለያ የይለፍ ቃል የለውም። በዚህ ቁጥር እንዲመዘገቡ ይጠይቋቸው።",
  "Picture not found.": "ሥዕሉ አልተገኘም።",
  "Choose a picture.": "ሥዕል ይምረጡ።",
  "This picture is too large.": "ይህ ሥዕል በጣም ትልቅ ነው።",
  "This picture can't be opened. Use a PNG, JPG or WebP.":
    "ይህ ሥዕል አይከፈትም። ፒኤንጂ፣ ጄፒጂ ወይም ዌብፒ ይጠቀሙ።",
  "This picture can't be used. Try another one.":
    "ይህን ሥዕል መጠቀም አይቻልም። ሌላ ይሞክሩ።",
};
