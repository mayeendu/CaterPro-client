// Seeds the CaterPro database. Safe to run more than once: existing accounts and packages are left as they are.
//
//   npm run seed:admin   Creates the admin account from ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME (optional),
//                        or makes an existing account with that email an admin.
//   npm run seed:demo    Adds demo catering managers with business profiles and packages, and a demo customer,
//                        all with the password in DEMO_PASSWORD. Run the server's seed:categories first.
//
// Both read .env.local (MONGODB_URI, DB_NAME). Passwords are hashed with BetterAuth's own hashPassword, so the
// accounts sign in like any other. The admin's email is marked verified (you chose it), so signing in with Google on
// the same address links to the admin account; other accounts stay unverified, as BetterAuth sign-up leaves them.
// Reviews and bookings are not seeded: those come from real use.
import { hashPassword } from "better-auth/crypto";
import { MongoClient, ObjectId, type Db } from "mongodb";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/;
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

function need(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Set ${name} in .env.local (or the environment) first.`);
  return value;
}

function checkPassword(name: string, value: string) {
  if (!PASSWORD_RULE.test(value)) {
    throw new Error(`${name} needs 8 to 64 characters with an uppercase letter, a lowercase letter and a number.`);
  }
}

type Role = "customer" | "manager" | "admin";

// Creates an email and password account the same way BetterAuth sign-up does, or returns the existing one.
async function ensureAccount(db: Db, input: { name: string; email: string; password: string; role: Role; phone?: string; emailVerified?: boolean }) {
  const email = input.email.toLowerCase();
  const users = db.collection("user");
  const existing = await users.findOne({ email });
  if (existing) return { id: existing._id as ObjectId, created: false, role: existing.role as Role };

  const now = new Date();
  const _id = new ObjectId();
  await users.insertOne({
    _id,
    name: input.name,
    email,
    emailVerified: input.emailVerified ?? false,
    createdAt: now,
    updatedAt: now,
    role: input.role,
    status: "active",
    ...(input.phone && { phone: input.phone }),
  });
  await db.collection("account").insertOne({
    accountId: _id.toHexString(),
    providerId: "credential",
    userId: _id,
    password: await hashPassword(input.password),
    createdAt: now,
    updatedAt: now,
  });
  return { id: _id, created: true, role: input.role };
}

async function seedAdmin(db: Db) {
  const email = need("ADMIN_EMAIL");
  const password = need("ADMIN_PASSWORD");
  checkPassword("ADMIN_PASSWORD", password);
  const account = await ensureAccount(db, { name: process.env.ADMIN_NAME?.trim() || "CaterPro Admin", email, password, role: "admin", emailVerified: true });
  if (!account.created) {
    await db.collection("user").updateOne({ _id: account.id }, { $set: { role: "admin", status: "active", emailVerified: true, updatedAt: new Date() } });
    console.log(`${email} already existed: it is now an active admin. Its password was not changed.`);
  } else {
    console.log(`Admin account created: ${email.toLowerCase()}`);
  }
}

interface DemoPackage {
  name: string;
  category: string;
  description: string;
  images: string[];
  pricePerPerson: number;
  minGuests: number;
  additionalInfo: string;
  menu: [name: string, description: string, course: string][];
}

interface DemoCaterer {
  name: string;
  email: string;
  phone: string;
  business: { businessName: string; description: string; address: string; image: string };
  packages: DemoPackage[];
}

const CATERERS: DemoCaterer[] = [
  {
    name: "Karim Hossain",
    email: "karim.kitchen@example.com",
    phone: "+8801711000101",
    business: {
      businessName: "Karim's Kitchen",
      description: "Old Dhaka recipes cooked in our Dhanmondi kitchen since 2009, for weddings and family dawats.",
      address: "House 22, Road 7, Dhanmondi, Dhaka",
      image: photo("1600565193348-f74bd3c7ccdf"),
    },
    packages: [
      {
        name: "Shahi Wedding Feast",
        category: "Wedding Catering",
        description:
          "A full wedding or walima menu: mutton kacchi biryani cooked in the traditional dum style, roast, rezala and kabab, with borhani and two desserts. Served by our own uniformed team.",
        images: [photo("1589302168068-964664d93dc0"), photo("1519225421980-715cb0215aed"), photo("1555244162-803834f70033")],
        pricePerPerson: 950,
        minGuests: 150,
        additionalInfo: "Includes serving staff, chafing dishes and plates. Venue within Dhaka city.",
        menu: [
          ["Mutton kacchi biryani", "Basmati rice and mutton slow-cooked together with potatoes", "Main Course"],
          ["Chicken roast", "Whole leg pieces in a rich, mildly sweet gravy", "Main Course"],
          ["Beef rezala", "Tender beef in a yoghurt and white pepper sauce", "Main Course"],
          ["Shami kabab", "Minced beef and lentil patties", "Side Dish"],
          ["Green salad", "Cucumber, tomato, onion and lemon", "Salad"],
          ["Borhani", "Spiced yoghurt drink with mint", "Beverage"],
          ["Shahi firni", "Rice pudding with cardamom and pistachio", "Dessert"],
          ["Jorda", "Sweet saffron rice with dried fruit", "Dessert"],
        ],
      },
      {
        name: "Holud Night Platter",
        category: "Wedding Catering",
        description:
          "A lighter, colourful menu for gaye holud evenings: chicken polao, kabab and fresh salads, with sweets and soft drinks for a long night of music.",
        images: [photo("1511795409834-ef04bbd61622"), photo("1504674900247-0877df9cc836")],
        pricePerPerson: 650,
        minGuests: 80,
        additionalInfo: "We can match serving bowls to your holud colours on request.",
        menu: [
          ["Chicken polao", "Fragrant rice with chicken pieces and ghee", "Main Course"],
          ["Chicken reshmi kabab", "Creamy grilled chicken skewers", "Appetizer"],
          ["Vegetable pakora", "Crisp gram flour fritters", "Appetizer"],
          ["Fruit salad", "Seasonal fruit with a light honey dressing", "Salad"],
          ["Mishti platter", "Roshogolla, kalojam and sandesh", "Dessert"],
          ["Soft drinks", "Assorted chilled bottles", "Beverage"],
        ],
      },
      {
        name: "Family Eid Dawat",
        category: "Family Gathering Catering",
        description:
          "Home-style dishes for Eid get-togethers and family reunions: polao, rezala, roast and a vegetable dish, with firni to finish. Generous portions, as at home.",
        images: [photo("1547573854-74d2a71d0826"), photo("1631515243349-e0cb75fb8d3a")],
        pricePerPerson: 550,
        minGuests: 30,
        additionalInfo: "Delivered hot in insulated containers. Serving staff available for 50 guests or more.",
        menu: [
          ["Plain polao", "Aromatic rice cooked with ghee and whole spices", "Main Course"],
          ["Mutton rezala", "Mutton in a creamy yoghurt gravy", "Main Course"],
          ["Chicken roast", "Bengali-style roast with fried onions", "Main Course"],
          ["Mixed vegetables", "Seasonal vegetables lightly spiced", "Side Dish"],
          ["Firni", "Chilled rice pudding in clay bowls", "Dessert"],
        ],
      },
    ],
  },
  {
    name: "Nadia Rahman",
    email: "nadia.table@example.com",
    phone: "+8801711000202",
    business: {
      businessName: "Nadia's Table",
      description: "Fresh, balanced menus for offices, conferences and launches in Gulshan, Banani and Baridhara.",
      address: "Road 11, Gulshan 2, Dhaka",
      image: photo("1556910103-1c02745aae4d"),
    },
    packages: [
      {
        name: "Office Lunch Box",
        category: "Corporate Catering",
        description:
          "Individually packed lunches for teams and meetings: a rice or noodle main with salad and dessert, delivered on time and labelled for vegetarian guests.",
        images: [photo("1512621776951-a57141f2eefd"), photo("1540189549336-e6e99c3679fe")],
        pricePerPerson: 380,
        minGuests: 25,
        additionalInfo: "Delivered by 12:30pm. Vegetarian boxes on request at the same price.",
        menu: [
          ["Chicken fried rice", "Wok-fried rice with chicken and vegetables", "Main Course"],
          ["Thai chicken curry", "Green curry with coconut milk", "Main Course"],
          ["Garden salad", "Leaves, cucumber and cherry tomatoes", "Salad"],
          ["Chocolate brownie", "Fudgy brownie square", "Dessert"],
          ["Mineral water", "500ml bottle", "Beverage"],
        ],
      },
      {
        name: "Conference Day Package",
        category: "Corporate Catering",
        description:
          "Everything a full-day event needs: morning tea, a buffet lunch and an afternoon snack break, set up and cleared by our staff around your schedule.",
        images: [photo("1464366400600-7168b8af9bc3"), photo("1414235077428-338989a2e8c0")],
        pricePerPerson: 720,
        minGuests: 50,
        additionalInfo: "Tea and coffee stations stay open all day. Tell us your session times when booking.",
        menu: [
          ["Morning tea", "Tea, coffee, cookies and sandwiches", "Appetizer"],
          ["Cream of mushroom soup", "Served with garlic bread", "Soup"],
          ["Grilled chicken", "Herb-marinated breast with pepper sauce", "Main Course"],
          ["Vegetable lasagne", "Layers of pasta, vegetables and cheese", "Main Course"],
          ["Caesar salad", "Romaine, croutons and parmesan", "Salad"],
          ["Afternoon snacks", "Samosa, cake slices and tea", "Side Dish"],
        ],
      },
    ],
  },
  {
    name: "Tanvir Ahmed",
    email: "grill.gather@example.com",
    phone: "+8801711000303",
    business: {
      businessName: "Grill & Gather",
      description: "Live grills, barbecue nights and party menus across Uttara and Bashundhara.",
      address: "Sector 7, Uttara, Dhaka",
      image: photo("1529193591184-b1d58069ecdd"),
    },
    packages: [
      {
        name: "Rooftop BBQ Night",
        category: "Outdoor Event Catering",
        description:
          "A live barbecue for rooftops and gardens: chicken, beef and fish grilled in front of your guests, with naan, salads and chutneys.",
        images: [photo("1555939594-58d7cb561ad1"), photo("1530062845289-9109b2c9c868"), photo("1529193591184-b1d58069ecdd")],
        pricePerPerson: 850,
        minGuests: 40,
        additionalInfo: "We bring the grills, charcoal and two chefs. Needs an open space and a power point.",
        menu: [
          ["BBQ chicken", "Marinated overnight and grilled on charcoal", "Main Course"],
          ["Beef seekh kabab", "Spiced minced beef on skewers", "Main Course"],
          ["Grilled fish", "Rupchanda with lemon and chilli", "Main Course"],
          ["Butter naan", "Baked fresh on site", "Side Dish"],
          ["Mixed salad", "With a yoghurt dressing", "Salad"],
          ["Lemonade", "Fresh lime with mint", "Beverage"],
        ],
      },
      {
        name: "Kids' Birthday Bash",
        category: "Birthday Party Catering",
        description:
          "Party food children actually eat: mini burgers, chicken nuggets and pasta, with a decorated chocolate cake and juice for everyone.",
        images: [photo("1530103862676-de8c9debad1d"), photo("1578985545062-69928b1d9587")],
        pricePerPerson: 450,
        minGuests: 20,
        additionalInfo: "The cake serves all guests and can carry the child's name. Tell us any allergies when booking.",
        menu: [
          ["Mini chicken burgers", "Soft buns with chicken patties", "Main Course"],
          ["Chicken nuggets", "With ketchup", "Appetizer"],
          ["Pasta in white sauce", "With chicken and corn", "Main Course"],
          ["Birthday chocolate cake", "Decorated with the child's name", "Dessert"],
          ["Fruit juice", "Mango and orange", "Beverage"],
        ],
      },
      {
        name: "Grand Birthday Dinner",
        category: "Birthday Party Catering",
        description:
          "A sit-down dinner for milestone birthdays: soup to start, a choice of mains, and a celebration cake to cut together.",
        images: [photo("1578985545062-69928b1d9587"), photo("1504674900247-0877df9cc836")],
        pricePerPerson: 700,
        minGuests: 30,
        additionalInfo: "Includes table service. Cake flavour of your choice.",
        menu: [
          ["Thai soup", "Hot and sour with prawns", "Soup"],
          ["Chicken steak", "With mushroom sauce and vegetables", "Main Course"],
          ["Beef bhuna", "Slow-cooked dry beef curry", "Main Course"],
          ["Fried rice", "With egg and vegetables", "Side Dish"],
          ["Celebration cake", "Flavour of your choice", "Dessert"],
          ["Soft drinks", "Assorted chilled bottles", "Beverage"],
        ],
      },
    ],
  },
];

async function seedDemo(db: Db) {
  const password = need("DEMO_PASSWORD");
  checkPassword("DEMO_PASSWORD", password);

  const categories = new Map<string, ObjectId>();
  for (const c of await db.collection("categories").find().toArray()) categories.set(String(c.name).toLowerCase(), c._id as ObjectId);
  const missing = [...new Set(CATERERS.flatMap((c) => c.packages.map((p) => p.category)))].filter((n) => !categories.has(n.toLowerCase()));
  if (missing.length) throw new Error(`Missing categories: ${missing.join(", ")}. Run "npm run seed:categories" in CaterPro-server first.`);

  let packagesAdded = 0;
  for (const c of CATERERS) {
    const account = await ensureAccount(db, { name: c.name, email: c.email, password, role: "manager", phone: c.phone });
    if (!account.created && account.role !== "manager") {
      console.log(`Skipped ${c.email}: it exists with the ${account.role} role.`);
      continue;
    }
    const now = new Date();
    await db.collection("managerProfiles").updateOne(
      { userId: account.id },
      { $setOnInsert: { userId: account.id, ...c.business, phone: c.phone, createdAt: now, updatedAt: now } },
      { upsert: true }
    );
    for (const p of c.packages) {
      const exists = await db.collection("packages").countDocuments({ managerId: account.id, name: p.name, isDeleted: false }, { limit: 1 });
      if (exists) continue;
      await db.collection("packages").insertOne({
        managerId: account.id,
        name: p.name,
        description: p.description,
        categoryId: categories.get(p.category.toLowerCase()),
        images: p.images,
        pricePerPerson: p.pricePerPerson,
        minGuests: p.minGuests,
        additionalInfo: p.additionalInfo,
        menuItems: p.menu.map(([name, description, foodCategory]) => ({ id: new ObjectId().toHexString(), name, description, foodCategory, image: null })),
        isAvailable: true,
        hiddenByAdmin: false,
        isDeleted: false,
        createdAt: now,
        updatedAt: now,
      });
      packagesAdded++;
    }
    console.log(`${account.created ? "Created" : "Kept"} caterer ${c.business.businessName} (${c.email})`);
  }
  const customer = await ensureAccount(db, { name: "Demo Customer", email: "customer.demo@example.com", password, role: "customer", phone: "+8801711000404" });
  console.log(`${customer.created ? "Created" : "Kept"} demo customer (customer.demo@example.com)`);
  console.log(`Packages: ${packagesAdded} added.`);
}

const mode = process.argv[2];
if (mode !== "admin" && mode !== "demo") {
  console.error("Usage: node --env-file=.env.local scripts/seed.mts admin|demo");
  process.exit(1);
}
const client = new MongoClient(need("MONGODB_URI"));
try {
  await client.connect();
  const db = client.db(process.env.DB_NAME ?? "caterpro");
  if (mode === "admin") await seedAdmin(db);
  else await seedDemo(db);
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
} finally {
  await client.close();
}
