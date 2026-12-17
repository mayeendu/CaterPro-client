// Contact details are sample content for the assignment. Replace them with your own before going live.
export const CONTACT = {
  address: "House 12, Road 5, Dhanmondi, Dhaka 1205",
  phone: "+880 1700-000000",
  phoneHref: "tel:+8801700000000",
  email: "hello@caterpro.com",
  hours: "Saturday to Thursday, 10am to 8pm",
};

// Food and event photos from Unsplash (allowed in next.config.ts).
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=75`;
export const PHOTOS = {
  buffet: unsplash("1555244162-803834f70033"),
  sharedTable: unsplash("1547573854-74d2a71d0826"),
  eventTable: unsplash("1511795409834-ef04bbd61622"),
  outdoorMeal: unsplash("1530062845289-9109b2c9c868"),
  kitchen: unsplash("1556910103-1c02745aae4d"),
};
