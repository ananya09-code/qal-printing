type ShopContact = {
  phone: string | null;
  openingHours: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
};

// The shop's public contact details, shown in Help and in the footer.
// Anything that is null is left out of the site.
export const shopContact: ShopContact = {
  phone: null, // Like "0911 23 45 67"
  openingHours: null, // Like "Monday to Saturday, 9:00 to 18:00"
  instagramUrl: null,
  tiktokUrl: null,
};
