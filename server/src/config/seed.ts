import { Admin, Inventory, Pizza, User } from '../models';
import { logger } from '../utils/logger';

const SEED_PIZZAS = [
  {
    name: 'Classic Margherita DOP',
    slug: 'classic-margherita-dop',
    description:
      'San Marzano crushed tomatoes, fresh fior di latte mozzarella, cold-pressed olive oil, and torn sweet basil on 72-hour sourdough.',
    category: 'CLASSIC',
    basePrice: 14.5,
    isVegetarian: true,
    isSpicy: false,
    isAvailable: true,
    rating: 4.9,
    reviewCount: 312,
    prepTimeMinutes: 16,
    calories: 780,
    tags: ['Bestseller', '72h Dough'],
    defaultIngredients: {
      base: 'Neapolitan Sourdough',
      sauce: 'San Marzano Marinara',
      cheese: 'Fior di Latte Mozzarella',
      toppings: ['Fresh Basil', 'Extra Virgin Olive Oil'],
    },
    artworkKey: 'margherita',
  },
  {
    name: 'Cup & Char Pepperoni',
    slug: 'cup-and-char-pepperoni',
    description:
      'Double layer of crispy cupped pepperoni, aged provolone-mozzarella blend, oregano, and hot honey drizzle.',
    category: 'MEAT_LOVERS',
    basePrice: 17.9,
    isVegetarian: false,
    isSpicy: true,
    isAvailable: true,
    rating: 4.8,
    reviewCount: 428,
    prepTimeMinutes: 18,
    calories: 1040,
    tags: ['Chef Favorite', 'Hot Honey'],
    defaultIngredients: {
      base: 'Crispy New York Crust',
      sauce: 'San Marzano Marinara',
      cheese: 'Aged Mozzarella & Provolone',
      toppings: ['Cup & Char Pepperoni', 'Calabrian Honey'],
    },
    artworkKey: 'pepperoni',
  },
  {
    name: 'Wild Mushroom & Truffle',
    slug: 'wild-mushroom-truffle',
    description:
      'Roasted cremini and shiitake mushrooms, garlic cream bianco sauce, smoked scamorza, thyme, and black truffle oil.',
    category: 'GOURMET',
    basePrice: 19.25,
    isVegetarian: true,
    isSpicy: false,
    isAvailable: true,
    rating: 4.9,
    reviewCount: 194,
    prepTimeMinutes: 20,
    calories: 860,
    tags: ['Truffle', 'White Pie'],
    defaultIngredients: {
      base: 'Artisan Multigrain',
      sauce: 'Roasted Garlic Cream',
      cheese: 'Smoked Scamorza Blend',
      toppings: ['Roasted Mushrooms', 'Caramelized Onions', 'Fresh Thyme'],
    },
    artworkKey: 'truffle',
  },
  {
    name: 'Diavola Inferno',
    slug: 'diavola-inferno',
    description:
      'Spicy soppressata, pickled jalapeños, crushed Calabrian chili sauce, red onions, and aged mozzarella.',
    category: 'SPICY',
    basePrice: 18.5,
    isVegetarian: false,
    isSpicy: true,
    isAvailable: true,
    rating: 4.7,
    reviewCount: 165,
    prepTimeMinutes: 18,
    calories: 990,
    tags: ['Extra Spicy', 'Calabrian Chili'],
    defaultIngredients: {
      base: 'Neapolitan Sourdough',
      sauce: 'Arrabbiata Chili Sauce',
      cheese: 'Aged Mozzarella & Provolone',
      toppings: ['Spicy Soppressata', 'Jalapeños', 'Red Onions'],
    },
    artworkKey: 'diavola',
  },
  {
    name: 'Garden Pesto & Burrata',
    slug: 'garden-pesto-burrata',
    description:
      'Genovese basil pesto base, heirloom cherry tomatoes, roasted bell peppers, kalamata olives, and creamy burrata.',
    category: 'VEGGIE',
    basePrice: 16.9,
    isVegetarian: true,
    isSpicy: false,
    isAvailable: true,
    rating: 4.8,
    reviewCount: 218,
    prepTimeMinutes: 17,
    calories: 790,
    tags: ['Fresh Harvest', 'Nutty Pesto'],
    defaultIngredients: {
      base: 'Thin Roman Crisp',
      sauce: 'Basil Pesto Genovese',
      cheese: 'Creamy Burrata',
      toppings: ['Cherry Tomatoes', 'Bell Peppers', 'Black Olives'],
    },
    artworkKey: 'pesto',
  },
  {
    name: 'Smoky BBQ Char Chicken',
    slug: 'smoky-bbq-char-chicken',
    description:
      'Wood-roasted pulled chicken, hickory bourbon BBQ glaze, sweet red onions, smoked gouda, and fresh cilantro.',
    category: 'MEAT_LOVERS',
    basePrice: 18.2,
    isVegetarian: false,
    isSpicy: false,
    isAvailable: true,
    rating: 4.7,
    reviewCount: 249,
    prepTimeMinutes: 19,
    calories: 960,
    tags: ['Smokehouse'],
    defaultIngredients: {
      base: 'Crispy New York Crust',
      sauce: 'Smoky Hickory BBQ',
      cheese: 'Aged Mozzarella & Provolone',
      toppings: ['Herb Roast Chicken', 'Red Onions', 'Sweet Corn'],
    },
    artworkKey: 'bbq',
  },
];

const SEED_INVENTORY = [
  { name: 'Neapolitan Sourdough', sku: 'BASE-NEO-01', category: 'BASE', stock: 48, unit: 'dough balls', threshold: 20, unitCost: 1.3, retailPrice: 4.5, calories: 320, isVegetarian: true, colorHex: '#D97706', description: '72-hour cold-fermented airy crust with blistered char.' },
  { name: 'Crispy New York Crust', sku: 'BASE-NYC-02', category: 'BASE', stock: 42, unit: 'dough balls', threshold: 20, unitCost: 1.2, retailPrice: 4.2, calories: 350, isVegetarian: true, colorHex: '#B45309', description: 'Foldable hand-tossed crust with golden crunch.' },
  { name: 'Thin Roman Crisp', sku: 'BASE-ROM-03', category: 'BASE', stock: 30, unit: 'dough balls', threshold: 20, unitCost: 1.15, retailPrice: 4.0, calories: 260, isVegetarian: true, colorHex: '#F59E0B', description: 'Ultra-thin cracker-crisp base baked at 850°F.' },
  { name: 'Artisan Multigrain', sku: 'BASE-MLT-04', category: 'BASE', stock: 16, unit: 'dough balls', threshold: 20, unitCost: 1.5, retailPrice: 5.0, calories: 300, isVegetarian: true, colorHex: '#92400E', description: 'Stone-ground flax, oat, and whole-wheat blend.' },
  { name: 'Cauliflower Gluten-Free', sku: 'BASE-CGF-05', category: 'BASE', stock: 14, unit: 'crusts', threshold: 20, unitCost: 2.1, retailPrice: 6.0, calories: 220, isVegetarian: true, colorHex: '#EAB308', description: 'Light, crisp cauliflower & rice flour crust.' },
  { name: 'San Marzano Marinara', sku: 'SAU-MAR-01', category: 'SAUCE', stock: 56, unit: 'portions', threshold: 20, unitCost: 0.7, retailPrice: 2.0, calories: 65, isVegetarian: true, colorHex: '#DC2626', description: 'Crushed DOP plum tomatoes, sea salt, garlic, and basil.' },
  { name: 'Basil Pesto Genovese', sku: 'SAU-PES-02', category: 'SAUCE', stock: 28, unit: 'portions', threshold: 20, unitCost: 1.1, retailPrice: 2.75, calories: 140, isVegetarian: true, colorHex: '#16A34A', description: 'Fresh sweet basil, toasted pine nuts, parmesan, olive oil.' },
  { name: 'Roasted Garlic Cream', sku: 'SAU-GAR-03', category: 'SAUCE', stock: 34, unit: 'portions', threshold: 20, unitCost: 0.9, retailPrice: 2.5, calories: 160, isVegetarian: true, colorHex: '#F5F5F4', description: 'Velvety parmesan alfredo infused with confit garlic.' },
  { name: 'Arrabbiata Chili Sauce', sku: 'SAU-ARR-04', category: 'SAUCE', stock: 24, unit: 'portions', threshold: 20, unitCost: 0.85, retailPrice: 2.25, calories: 75, isVegetarian: true, colorHex: '#991B1B', description: 'Fiery Calabrian chili tomato reduction with smoked paprika.' },
  { name: 'Smoky Hickory BBQ', sku: 'SAU-BBQ-05', category: 'SAUCE', stock: 32, unit: 'portions', threshold: 20, unitCost: 0.8, retailPrice: 2.25, calories: 110, isVegetarian: true, colorHex: '#7C2D12', description: 'Rich molasses, apple cider, and hickory smoke glaze.' },
  { name: 'Fior di Latte Mozzarella', sku: 'CHS-FIO-01', category: 'CHEESE', stock: 64, unit: 'portions', threshold: 20, unitCost: 1.4, retailPrice: 3.0, calories: 210, isVegetarian: true, colorHex: '#FEF3C7', description: 'Fresh cow’s milk mozzarella with delicate milky melt.' },
  { name: 'Aged Mozzarella & Provolone', sku: 'CHS-AGD-02', category: 'CHEESE', stock: 50, unit: 'portions', threshold: 20, unitCost: 1.35, retailPrice: 3.0, calories: 240, isVegetarian: true, colorHex: '#FDE68A', description: 'Sharp provolone folded into low-moisture mozzarella.' },
  { name: 'Creamy Burrata Stracciatella', sku: 'CHS-BUR-03', category: 'CHEESE', stock: 15, unit: 'portions', threshold: 20, unitCost: 2.2, retailPrice: 4.5, calories: 260, isVegetarian: true, colorHex: '#FFFBEB', description: 'Hand-pulled cream-filled burrata finished post-bake.' },
  { name: 'Plant-Based Cashew Mozz', sku: 'CHS-VEG-04', category: 'CHEESE', stock: 25, unit: 'portions', threshold: 20, unitCost: 1.8, retailPrice: 3.75, calories: 185, isVegetarian: true, colorHex: '#FEF9C3', description: 'Dairy-free cultured cashew mozzarella that melts smoothly.' },
  { name: 'Roasted Cremini Mushrooms', sku: 'VEG-MSH-01', category: 'VEGGIE', stock: 44, unit: 'portions', threshold: 20, unitCost: 0.65, retailPrice: 1.75, calories: 28, isVegetarian: true, colorHex: '#78716C', description: 'Thyme-roasted sliced cremini mushrooms.' },
  { name: 'Kalamata Black Olives', sku: 'VEG-OLV-02', category: 'VEGGIE', stock: 38, unit: 'portions', threshold: 20, unitCost: 0.6, retailPrice: 1.5, calories: 45, isVegetarian: true, colorHex: '#292524', description: 'Briny pitted Greek olives.' },
  { name: 'Charred Bell Peppers', sku: 'VEG-PEP-03', category: 'VEGGIE', stock: 36, unit: 'portions', threshold: 20, unitCost: 0.5, retailPrice: 1.5, calories: 22, isVegetarian: true, colorHex: '#EF4444', description: 'Sweet red & yellow roasted pepper strips.' },
  { name: 'Caramelized Red Onions', sku: 'VEG-ONI-04', category: 'VEGGIE', stock: 42, unit: 'portions', threshold: 20, unitCost: 0.4, retailPrice: 1.25, calories: 32, isVegetarian: true, colorHex: '#9333EA', description: 'Sweet balsamic-glazed red onion rings.' },
  { name: 'Pickled Jalapeños', sku: 'VEG-JAL-05', category: 'VEGGIE', stock: 31, unit: 'portions', threshold: 20, unitCost: 0.45, retailPrice: 1.25, calories: 14, isVegetarian: true, colorHex: '#22C55E', description: 'Tangy crisp jalapeño slices.' },
  { name: 'Fresh Sweet Basil', sku: 'VEG-BAS-06', category: 'VEGGIE', stock: 18, unit: 'bunches', threshold: 20, unitCost: 0.55, retailPrice: 1.25, calories: 8, isVegetarian: true, colorHex: '#15803D', description: 'Hand-torn aromatic Genovese basil leaves.' },
  { name: 'Cup & Char Pepperoni', sku: 'MET-PEP-01', category: 'MEAT', stock: 52, unit: 'portions', threshold: 20, unitCost: 1.15, retailPrice: 2.75, calories: 165, isVegetarian: false, colorHex: '#B91C1C', description: 'Natural-casing pepperoni that curls and crisps.' },
  { name: 'Herb Roast Chicken', sku: 'MET-CHK-02', category: 'MEAT', stock: 39, unit: 'portions', threshold: 20, unitCost: 1.2, retailPrice: 2.75, calories: 130, isVegetarian: false, colorHex: '#D97706', description: 'Wood-roasted free-range chicken breast.' },
  { name: 'Fennel Italian Sausage', sku: 'MET-SAU-03', category: 'MEAT', stock: 29, unit: 'portions', threshold: 20, unitCost: 1.25, retailPrice: 2.95, calories: 180, isVegetarian: false, colorHex: '#92400E', description: 'Crumbled sweet pork sausage seasoned with toasted fennel.' },
  { name: 'Applewood Smoked Bacon', sku: 'MET-BAC-04', category: 'MEAT', stock: 26, unit: 'portions', threshold: 20, unitCost: 1.3, retailPrice: 2.95, calories: 175, isVegetarian: false, colorHex: '#9A3412', description: 'Thick-cut smoky bacon lardons.' },
];

export async function seedDatabaseIfEmpty(): Promise<void> {
  const [pizzaCount, invCount, adminCount, userCount] = await Promise.all([
    Pizza.countDocuments(),
    Inventory.countDocuments(),
    Admin.countDocuments(),
    User.countDocuments(),
  ]);

  if (pizzaCount === 0) {
    await Pizza.insertMany(SEED_PIZZAS);
    logger.info(`Seeded ${SEED_PIZZAS.length} signature pizzas`);
  }

  if (invCount === 0) {
    await Inventory.insertMany(SEED_INVENTORY);
    logger.info(`Seeded ${SEED_INVENTORY.length} inventory ingredients`);
  }

  if (adminCount === 0) {
    await Admin.create({
      name: 'Chef Marco Bellini',
      email: 'admin@fornoslice.com',
      password: 'AdminPassword123!',
    });
    logger.info('Seeded default admin account: admin@fornoslice.com');
  }

  if (userCount === 0) {
    await User.create({
      name: 'Elena Rostova',
      email: 'elena@fornoslice.com',
      phone: '+1 (555) 234-8910',
      password: 'Password123!',
      isVerified: true,
      addresses: [
        {
          id: 'addr-1',
          label: 'Home Loft',
          street: '742 Evergreen Terrace',
          apartment: 'Apt 4B',
          city: 'Brooklyn',
          state: 'NY',
          zipCode: '11201',
          isDefault: true,
        },
      ],
    });
    logger.info('Seeded demo customer account: elena@fornoslice.com');
  }
}
