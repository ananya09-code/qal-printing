import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const shirtSide = pgEnum("shirt_side", ["front", "back"]);

export const orderStatus = pgEnum("order_status", [
  "placed",
  "confirmed",
  "printing",
  "ready",
  "on_the_way",
  "delivered",
  "cancelled",
]);

export const ageGroup = pgEnum("age_group", [
  "under_18",
  "18_to_24",
  "25_to_34",
  "35_to_44",
  "45_and_over",
]);

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .defaultNow();

// Facts about each picture. The file itself lives in file storage.
// To change a picture, add a new row, so old orders keep the one they used.
export const pictures = pgTable("pictures", {
  id: uuid().primaryKey().defaultRandom(),
  // The file's name in storage, not a web address
  fileKey: text("file_key").notNull().unique(),
  // Such as "image/png"
  fileType: text("file_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  widthPx: integer("width_px").notNull(),
  heightPx: integer("height_px").notNull(),
  createdAt,
});

// Shirts the owner sells. One with no shirt_prints is blank, for custom designs.
export const shirts = pgTable("shirts", {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  description: text().notNull(),
  // The same in Amharic. When one is empty, the site uses the translation it
  // knows, or what is above.
  nameAm: text("name_am").notNull().default(""),
  descriptionAm: text("description_am").notNull().default(""),
  categoryAm: text("category_am").notNull().default(""),
  // Whole Ethiopian birr
  priceEtb: integer("price_etb").notNull(),
  colors: text().array().notNull(),
  sizes: text().array().notNull(),
  // The photo customers see in the shop
  photoId: uuid("photo_id").references(() => pictures.id),
  // More photos for the shirt's own page. Each one can be empty.
  backPhotoId: uuid("back_photo_id").references(() => pictures.id),
  closePhotoId: uuid("close_photo_id").references(() => pictures.id),
  wornPhotoId: uuid("worn_photo_id").references(() => pictures.id),
  // Such as "Music". The shop has a filter for each one. Empty for none.
  category: text().notNull().default(""),
  // Sizes the shirt comes in, but that have run out
  soldOutSizes: text("sold_out_sizes")
    .array()
    .notNull()
    .default(sql`'{}'`),
  // The shop shows the lowest number first.
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  isInStock: boolean("is_in_stock").notNull().default(true),
  createdAt,
});

// What a shirt with the customer's own pictures costs, in whole Ethiopian birr.
// Always one row, added by its migration. The owner changes it on /admin/prices.
export const prices = pgTable(
  "prices",
  {
    id: integer().primaryKey().default(1),
    // With pictures on one side
    designPriceEtb: integer("design_price_etb").notNull(),
    // Added when there are pictures on both sides. 0 means no extra.
    secondSideEtb: integer("second_side_etb").notNull(),
  },
  (table) => [
    check("prices_has_one_row", sql`${table.id} = 1`),
    check("design_price_is_positive", sql`${table.designPriceEtb} > 0`),
    check("second_side_is_not_negative", sql`${table.secondSideEtb} >= 0`),
  ],
);

export type ShirtMeasures = { chestCm: number; lengthCm: number };
export const howItWorksSteps = ["make", "order", "print", "wear"] as const;
export type HowItWorksStep = (typeof howItWorksSteps)[number];

// Facts about the shop that only the owner knows. Always one row, added by its
// migration. The owner fills them in on /admin/settings. The site leaves out
// what is still empty, so it never says something that isn't true.
export const shopSettings = pgTable(
  "shop_settings",
  {
    id: integer().primaryKey().default(1),
    phone: text(),
    openingHours: text("opening_hours"),
    telegramUrl: text("telegram_url"),
    instagramUrl: text("instagram_url"),
    tiktokUrl: text("tiktok_url"),
    // How many days an order takes, from the order to the door
    readyDays: integer("ready_days"),
    // Such as "The person in the photos is 1.75 m and wears L."
    modelNote: text("model_note"),
    // The answers in Help
    exchangeRule: text("exchange_rule"),
    badPrintRule: text("bad_print_rule"),
    refundRule: text("refund_rule"),
    // The same in Amharic. When one is empty, the site shows the one above.
    openingHoursAm: text("opening_hours_am"),
    modelNoteAm: text("model_note_am"),
    exchangeRuleAm: text("exchange_rule_am"),
    badPrintRuleAm: text("bad_print_rule_am"),
    refundRuleAm: text("refund_rule_am"),
    // The size of the shirt itself, for the sizes that are measured
    sizeChart: jsonb("size_chart")
      .$type<Partial<Record<string, ShirtMeasures>>>()
      .notNull()
      .default({}),
    // Real photos for How it works. Each one is the id of a picture.
    stepPhotos: jsonb("step_photos")
      .$type<Partial<Record<HowItWorksStep, string>>>()
      .notNull()
      .default({}),
  },
  (table) => [check("shop_settings_has_one_row", sql`${table.id} = 1`)],
);

// What delivery costs in each sub-city. One that is missing has no price yet.
export const deliveryPrices = pgTable(
  "delivery_prices",
  {
    subCity: text("sub_city").primaryKey(),
    // Whole Ethiopian birr. 0 means free.
    priceEtb: integer("price_etb").notNull(),
  },
  (table) => [
    check("delivery_price_is_not_negative", sql`${table.priceEtb} >= 0`),
  ],
);

// Where a picture sits on a shirt, as percentages of the printable area
const placement = {
  pictureId: uuid("picture_id")
    .notNull()
    .references(() => pictures.id),
  side: shirtSide().notNull(),
  // The middle of the picture, measured from the area's top left corner
  centerXPercent: real("center_x_percent").notNull(),
  centerYPercent: real("center_y_percent").notNull(),
  // The height follows from the picture's own shape
  widthPercent: real("width_percent").notNull(),
  rotationDegrees: real("rotation_degrees").notNull().default(0),
  // When pictures overlap, the higher layer is on top
  layer: integer().notNull().default(0),
};

// The pictures on a ready-made shirt
export const shirtPrints = pgTable(
  "shirt_prints",
  {
    id: uuid().primaryKey().defaultRandom(),
    shirtId: uuid("shirt_id")
      .notNull()
      .references(() => shirts.id, { onDelete: "cascade" }),
    ...placement,
  },
  (table) => [unique().on(table.shirtId, table.side, table.layer)],
);

// The largest area the owner can print on each side of each shirt size
export const printAreas = pgTable(
  "print_areas",
  {
    side: shirtSide().notNull(),
    shirtSize: text("shirt_size").notNull(),
    widthCm: real("width_cm").notNull(),
    heightCm: real("height_cm").notNull(),
  },
  (table) => [primaryKey({ columns: [table.side, table.shirtSize] })],
);

// Where to deliver, picked on the map. Both or neither. It can show where
// somebody lives, so only that customer and the owner may see it.
const pin = {
  latitude: doublePrecision(),
  longitude: doublePrecision(),
};

export const orders = pgTable("orders", {
  id: uuid().primaryKey().defaultRandom(),
  // Counts up by itself. The site shows it as QAL-1001.
  orderNumber: integer("order_number")
    .notNull()
    .unique()
    .generatedAlwaysAsIdentity({ startWith: 1001 }),
  status: orderStatus().notNull().default("placed"),
  // Customers pay the owner directly, before or after delivery
  // True when paidEtb covers every shirt. payments/orderMoney.ts sets both.
  isPaid: boolean("is_paid").notNull().default(false),
  // The money the owner has for the shirts, without delivery. Empty for orders
  // from before this was counted: then isPaid says all or nothing.
  paidEtb: doublePrecision("paid_etb"),
  // The account that sent the order. Only that one gets "Pay now" on every phone.
  // Empty for orders from before accounts.
  customerId: uuid("customer_id").references(() => customers.id, {
    onDelete: "set null",
  }),
  customerName: text("customer_name").notNull(),
  // Always saved as +251…, so order tracking can match it
  phone: text().notNull(),
  subCity: text("sub_city").notNull(),
  // Typed by the customer. Empty when they put a pin on the map instead.
  landmark: text(),
  ...pin,
  note: text(),
  // The price for the sub-city when the order was placed. The owner can change
  // it on the phone. Empty when there was no price for that place.
  deliveryFeeEtb: integer("delivery_fee_etb"),
  // How many times the customer sent a transaction number. We only ask links.et
  // about the first ones, because each check may cost money.
  paymentChecks: integer("payment_checks").notNull().default(0),
  // How often the owner called and nobody answered
  missedCalls: integer("missed_calls").notNull().default(0),
  lastCalledAt: timestamp("last_called_at", { withTimezone: true }),
  // When the order reached each step. Empty for older orders.
  printingAt: timestamp("printing_at", { withTimezone: true }),
  readyAt: timestamp("ready_at", { withTimezone: true }),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  createdAt,
});

// Why the owner must look at a payment
export type PaymentProblem =
  // links.et could not be asked, or did not answer
  | "not_checked"
  | "not_found"
  | "not_completed"
  | "wrong_receiver"
  | "unclear_receiver"
  // Only on older payments. Now they count for what they are.
  | "too_little"
  | "too_much"
  // Paid before the order was made, or the date can't be read
  | "wrong_date"
  | "already_used"
  // The customer only sent a picture, and no transaction number
  | "only_picture";

// The Telebirr payments a customer says they made for an order, one for each
// transaction number. Together they can pay for it.
export const payments = pgTable(
  "order_payments",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    // Such as "ABV1CD2EF3". Empty text when they only sent a picture.
    receiptNo: text("receipt_no").notNull(),
    // links.et confirmed it, and its money is in the order's paidEtb
    isConfirmed: boolean("is_confirmed").notNull(),
    // The owner looked, and wrote down the money by hand
    isCounted: boolean("is_counted").notNull().default(false),
    // The owner looked, and did not get this money
    isRefused: boolean("is_refused").notNull().default(false),
    // Empty when it is confirmed
    problem: text().$type<PaymentProblem>(),
    // What the owner received, if links.et knows it
    paidEtb: doublePrecision("paid_etb"),
    createdAt,
  },
  (table) => [
    unique().on(table.orderId, table.receiptNo),
    // One receipt never pays for two orders.
    uniqueIndex("order_payments_confirmed_receipt")
      .on(table.receiptNo)
      .where(sql`${table.isConfirmed}`),
  ],
);

// Not used any more: it had room for only one payment for each order. Its rows
// were copied to order_payments. It is still here because the old site uses it
// until the new one is live. Delete it in a later change.
export const oldPayments = pgTable(
  "payments",
  {
    orderId: uuid("order_id")
      .primaryKey()
      .references(() => orders.id, { onDelete: "cascade" }),
    receiptNo: text("receipt_no").notNull(),
    isConfirmed: boolean("is_confirmed").notNull(),
    problem: text().$type<PaymentProblem>(),
    paidEtb: doublePrecision("paid_etb"),
    isRefused: boolean("is_refused").notNull().default(false),
    createdAt,
  },
  (table) => [
    uniqueIndex("payments_confirmed_receipt")
      .on(table.receiptNo)
      .where(sql`${table.isConfirmed}`),
  ],
);

// Screenshots and receipts that customers send when a payment isn't confirmed by
// itself. They show names and accounts, so only the owner may ever see them.
export const paymentPictures = pgTable("payment_pictures", {
  id: uuid().primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  // The file's name in storage, not a web address
  fileKey: text("file_key").notNull().unique(),
  // Such as "image/png". Empty until the file is in storage and checked.
  fileType: text("file_type"),
  createdAt,
});

// One line of an order. The shirt's details are copied here, so editing or
// deleting the shirt later never changes an old order.
export const orderItems = pgTable(
  "order_items",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    shirtId: uuid("shirt_id").references(() => shirts.id, {
      onDelete: "set null",
    }),
    shirtName: text("shirt_name").notNull(),
    color: text().notNull(),
    size: text().notNull(),
    quantity: integer().notNull(),
    // The price of one shirt when the order was placed
    unitPriceEtb: integer("unit_price_etb").notNull(),
    // The finished shirt, as the customer saw it
    previewId: uuid("preview_id")
      .notNull()
      .references(() => pictures.id),
  },
  (table) => [check("quantity_is_positive", sql`${table.quantity} > 0`)],
);

// The pictures to print for one order line, ready-made or custom
export const orderItemPrints = pgTable(
  "order_item_prints",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderItemId: uuid("order_item_id")
      .notNull()
      .references(() => orderItems.id, { onDelete: "cascade" }),
    // The picture_id here is the file to print.
    ...placement,
    // The customer's own file, if they removed its background. Empty otherwise.
    originalId: uuid("original_id").references(() => pictures.id),
    // Copied from print_areas, so the size in cm never changes later
    areaWidthCm: real("area_width_cm").notNull(),
    areaHeightCm: real("area_height_cm").notNull(),
  },
  (table) => [unique().on(table.orderItemId, table.side, table.layer)],
);

export const admins = pgTable("admins", {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  // Never the password itself
  passwordHash: text("password_hash").notNull(),
  createdAt,
});

// Each signed-in browser. Deleting a row signs that browser out.
export const adminSessions = pgTable("admin_sessions", {
  // The browser holds the token. Only its hash is saved here.
  tokenHash: text("token_hash").primaryKey(),
  adminId: uuid("admin_id")
    .notNull()
    .references(() => admins.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

// Customers sign up once, so they don't type their address for every order.
// Nobody proves that the phone number is theirs. Their orders are the ones with
// the same phone, also older ones, so never show private details of an order.
export const customers = pgTable("customers", {
  id: uuid().primaryKey().defaultRandom(),
  // Saved as +251…, the same as on orders
  phone: text().notNull().unique(),
  // Never the password itself. Without one, nobody can sign in, and signing up
  // with this phone fills in the account again.
  passwordHash: text("password_hash"),
  // Empty until they sign up
  name: text(),
  subCity: text("sub_city"),
  // Only filled in when there is no pin, because the map didn't load or they
  // signed up before there was a map.
  landmark: text(),
  ...pin,
  // So the owner knows the age range. Empty if they'd rather not say.
  ageGroup: ageGroup("age_group"),
  // When they answered. Empty until then.
  ageAskedAt: timestamp("age_asked_at", { withTimezone: true }),
  createdAt,
});

// Each browser a customer is signed in on. Separate from the owner's sessions.
export const customerSessions = pgTable("customer_sessions", {
  // The browser holds the token. Only its hash is saved here.
  tokenHash: text("token_hash").primaryKey(),
  customerId: uuid("customer_id")
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

// Counts recent tries to sign in or sign up, for each internet address and each
// phone, so nobody can guess passwords or go through many numbers. Rows are
// deleted after a few minutes.
export const signInCounts = pgTable("sign_in_counts", {
  // A hash of the address or the phone
  keyHash: text("address_hash").primaryKey(),
  count: integer().notNull().default(1),
  startedAt: timestamp("started_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
