import {
  LOW_STOCK_DEFAULT_THRESHOLD,
  STORAGE_KEYS,
} from '@/utils/constants';
import { calculateCartTotals } from '@/utils/currency';
import { storage } from '@/utils/storage';
import type {
  Admin,
  AuthResponse,
  BuilderIngredient,
  CreateInventoryPayload,
  CreateOrderPayload,
  CreatePaymentPayload,
  InventoryItem,
  LoginPayload,
  Order,
  OrderStatus,
  PaymentIntent,
  PaymentRecord,
  Pizza,
  PizzaFormPayload,
  RegisterPayload,
  StockAlert,
  UpdateInventoryPayload,
  User,
  VerifyPaymentPayload,
} from '@/types';

interface MockDatabase {
  users: (User & { password: string })[];
  admins: (Admin & { password: string })[];
  pizzas: Pizza[];
  inventory: InventoryItem[];
  orders: Order[];
  payments: PaymentRecord[];
}

const nowIso = () => new Date().toISOString();
const minutesAgoIso = (m: number) => new Date(Date.now() - m * 60000).toISOString();

const SEED_PIZZAS: Pizza[] = [
  {
    id: 'piz-margherita',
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
    createdAt: minutesAgoIso(10000),
  },
  {
    id: 'piz-pepperoni',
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
    createdAt: minutesAgoIso(9500),
  },
  {
    id: 'piz-truffle',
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
    createdAt: minutesAgoIso(9000),
  },
  {
    id: 'piz-diavola',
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
    createdAt: minutesAgoIso(8500),
  },
  {
    id: 'piz-pesto',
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
    createdAt: minutesAgoIso(8000),
  },
  {
    id: 'piz-bbq',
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
    createdAt: minutesAgoIso(7500),
  },
];

const SEED_INVENTORY: InventoryItem[] = [
  // 5 Pizza Bases
  {
    id: 'ing-base-neapolitan',
    name: 'Neapolitan Sourdough',
    sku: 'BASE-NEO-01',
    category: 'BASE',
    stock: 48,
    unit: 'dough balls',
    threshold: 20,
    unitCost: 1.3,
    retailPrice: 4.5,
    calories: 320,
    isVegetarian: true,
    colorHex: '#D97706',
    description: '72-hour cold-fermented airy crust with blistered char.',
    lastRestockedAt: minutesAgoIso(1440),
    updatedAt: minutesAgoIso(120),
  },
  {
    id: 'ing-base-ny',
    name: 'Crispy New York Crust',
    sku: 'BASE-NYC-02',
    category: 'BASE',
    stock: 42,
    unit: 'dough balls',
    threshold: 20,
    unitCost: 1.2,
    retailPrice: 4.2,
    calories: 350,
    isVegetarian: true,
    colorHex: '#B45309',
    description: 'Foldable hand-tossed crust with golden crunch.',
    lastRestockedAt: minutesAgoIso(1440),
    updatedAt: minutesAgoIso(120),
  },
  {
    id: 'ing-base-roman',
    name: 'Thin Roman Crisp',
    sku: 'BASE-ROM-03',
    category: 'BASE',
    stock: 30,
    unit: 'dough balls',
    threshold: 20,
    unitCost: 1.15,
    retailPrice: 4.0,
    calories: 260,
    isVegetarian: true,
    colorHex: '#F59E0B',
    description: 'Ultra-thin cracker-crisp base baked at 850°F.',
    lastRestockedAt: minutesAgoIso(1440),
    updatedAt: minutesAgoIso(120),
  },
  {
    id: 'ing-base-multigrain',
    name: 'Artisan Multigrain',
    sku: 'BASE-MLT-04',
    category: 'BASE',
    stock: 16,
    unit: 'dough balls',
    threshold: 20,
    unitCost: 1.5,
    retailPrice: 5.0,
    calories: 300,
    isVegetarian: true,
    colorHex: '#92400E',
    description: 'Stone-ground flax, oat, and whole-wheat blend.',
    lastRestockedAt: minutesAgoIso(2880),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-base-glutenfree',
    name: 'Cauliflower Gluten-Free',
    sku: 'BASE-CGF-05',
    category: 'BASE',
    stock: 14,
    unit: 'crusts',
    threshold: 20,
    unitCost: 2.1,
    retailPrice: 6.0,
    calories: 220,
    isVegetarian: true,
    colorHex: '#EAB308',
    description: 'Light, crisp cauliflower & rice flour crust.',
    lastRestockedAt: minutesAgoIso(2880),
    updatedAt: minutesAgoIso(90),
  },

  // 5 Sauces
  {
    id: 'ing-sauce-marinara',
    name: 'San Marzano Marinara',
    sku: 'SAU-MAR-01',
    category: 'SAUCE',
    stock: 56,
    unit: 'portions',
    threshold: 20,
    unitCost: 0.7,
    retailPrice: 2.0,
    calories: 65,
    isVegetarian: true,
    colorHex: '#DC2626',
    description: 'Crushed DOP plum tomatoes, sea salt, garlic, and basil.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(90),
  },
  {
    id: 'ing-sauce-pesto',
    name: 'Basil Pesto Genovese',
    sku: 'SAU-PES-02',
    category: 'SAUCE',
    stock: 28,
    unit: 'portions',
    threshold: 20,
    unitCost: 1.1,
    retailPrice: 2.75,
    calories: 140,
    isVegetarian: true,
    colorHex: '#16A34A',
    description: 'Fresh sweet basil, toasted pine nuts, parmesan, olive oil.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(90),
  },
  {
    id: 'ing-sauce-garlic',
    name: 'Roasted Garlic Cream',
    sku: 'SAU-GAR-03',
    category: 'SAUCE',
    stock: 34,
    unit: 'portions',
    threshold: 20,
    unitCost: 0.9,
    retailPrice: 2.5,
    calories: 160,
    isVegetarian: true,
    colorHex: '#F5F5F4',
    description: 'Velvety parmesan alfredo infused with confit garlic.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(90),
  },
  {
    id: 'ing-sauce-arrabbiata',
    name: 'Arrabbiata Chili Sauce',
    sku: 'SAU-ARR-04',
    category: 'SAUCE',
    stock: 24,
    unit: 'portions',
    threshold: 20,
    unitCost: 0.85,
    retailPrice: 2.25,
    calories: 75,
    isVegetarian: true,
    colorHex: '#991B1B',
    description: 'Fiery Calabrian chili tomato reduction with smoked paprika.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(90),
  },
  {
    id: 'ing-sauce-bbq',
    name: 'Smoky Hickory BBQ',
    sku: 'SAU-BBQ-05',
    category: 'SAUCE',
    stock: 32,
    unit: 'portions',
    threshold: 20,
    unitCost: 0.8,
    retailPrice: 2.25,
    calories: 110,
    isVegetarian: true,
    colorHex: '#7C2D12',
    description: 'Rich molasses, apple cider, and hickory smoke glaze.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(90),
  },

  // 4 Cheeses
  {
    id: 'ing-cheese-fior',
    name: 'Fior di Latte Mozzarella',
    sku: 'CHS-FIO-01',
    category: 'CHEESE',
    stock: 64,
    unit: 'portions',
    threshold: 20,
    unitCost: 1.4,
    retailPrice: 3.0,
    calories: 210,
    isVegetarian: true,
    colorHex: '#FEF3C7',
    description: 'Fresh cow’s milk mozzarella with delicate milky melt.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-cheese-aged',
    name: 'Aged Mozzarella & Provolone',
    sku: 'CHS-AGD-02',
    category: 'CHEESE',
    stock: 50,
    unit: 'portions',
    threshold: 20,
    unitCost: 1.35,
    retailPrice: 3.0,
    calories: 240,
    isVegetarian: true,
    colorHex: '#FDE68A',
    description: 'Sharp provolone folded into low-moisture mozzarella.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-cheese-burrata',
    name: 'Creamy Burrata Stracciatella',
    sku: 'CHS-BUR-03',
    category: 'CHEESE',
    stock: 15,
    unit: 'portions',
    threshold: 20,
    unitCost: 2.2,
    retailPrice: 4.5,
    calories: 260,
    isVegetarian: true,
    colorHex: '#FFFBEB',
    description: 'Hand-pulled cream-filled burrata finished post-bake.',
    lastRestockedAt: minutesAgoIso(1440),
    updatedAt: minutesAgoIso(45),
  },
  {
    id: 'ing-cheese-vegan',
    name: 'Plant-Based Cashew Mozz',
    sku: 'CHS-VEG-04',
    category: 'CHEESE',
    stock: 25,
    unit: 'portions',
    threshold: 20,
    unitCost: 1.8,
    retailPrice: 3.75,
    calories: 185,
    isVegetarian: true,
    colorHex: '#FEF9C3',
    description: 'Dairy-free cultured cashew mozzarella that melts smoothly.',
    lastRestockedAt: minutesAgoIso(1440),
    updatedAt: minutesAgoIso(60),
  },

  // Veggies
  {
    id: 'ing-veg-mushrooms',
    name: 'Roasted Cremini Mushrooms',
    sku: 'VEG-MSH-01',
    category: 'VEGGIE',
    stock: 44,
    unit: 'portions',
    threshold: 20,
    unitCost: 0.65,
    retailPrice: 1.75,
    calories: 28,
    isVegetarian: true,
    colorHex: '#78716C',
    description: 'Thyme-roasted sliced cremini mushrooms.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-veg-olives',
    name: 'Kalamata Black Olives',
    sku: 'VEG-OLV-02',
    category: 'VEGGIE',
    stock: 38,
    unit: 'portions',
    threshold: 20,
    unitCost: 0.6,
    retailPrice: 1.5,
    calories: 45,
    isVegetarian: true,
    colorHex: '#292524',
    description: 'Briny pitted Greek olives.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-veg-peppers',
    name: 'Charred Bell Peppers',
    sku: 'VEG-PEP-03',
    category: 'VEGGIE',
    stock: 36,
    unit: 'portions',
    threshold: 20,
    unitCost: 0.5,
    retailPrice: 1.5,
    calories: 22,
    isVegetarian: true,
    colorHex: '#EF4444',
    description: 'Sweet red & yellow roasted pepper strips.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-veg-onions',
    name: 'Caramelized Red Onions',
    sku: 'VEG-ONI-04',
    category: 'VEGGIE',
    stock: 42,
    unit: 'portions',
    threshold: 20,
    unitCost: 0.4,
    retailPrice: 1.25,
    calories: 32,
    isVegetarian: true,
    colorHex: '#9333EA',
    description: 'Sweet balsamic-glazed red onion rings.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-veg-jalapeno',
    name: 'Pickled Jalapeños',
    sku: 'VEG-JAL-05',
    category: 'VEGGIE',
    stock: 31,
    unit: 'portions',
    threshold: 20,
    unitCost: 0.45,
    retailPrice: 1.25,
    calories: 14,
    isVegetarian: true,
    colorHex: '#22C55E',
    description: 'Tangy crisp jalapeño slices.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-veg-basil',
    name: 'Fresh Sweet Basil',
    sku: 'VEG-BAS-06',
    category: 'VEGGIE',
    stock: 18,
    unit: 'bunches',
    threshold: 20,
    unitCost: 0.55,
    retailPrice: 1.25,
    calories: 8,
    isVegetarian: true,
    colorHex: '#15803D',
    description: 'Hand-torn aromatic Genovese basil leaves.',
    lastRestockedAt: minutesAgoIso(1440),
    updatedAt: minutesAgoIso(30),
  },

  // Meats
  {
    id: 'ing-meat-pepperoni',
    name: 'Cup & Char Pepperoni',
    sku: 'MET-PEP-01',
    category: 'MEAT',
    stock: 52,
    unit: 'portions',
    threshold: 20,
    unitCost: 1.15,
    retailPrice: 2.75,
    calories: 165,
    isVegetarian: false,
    colorHex: '#B91C1C',
    description: 'Natural-casing pepperoni that curls and crisps.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-meat-chicken',
    name: 'Herb Roast Chicken',
    sku: 'MET-CHK-02',
    category: 'MEAT',
    stock: 39,
    unit: 'portions',
    threshold: 20,
    unitCost: 1.2,
    retailPrice: 2.75,
    calories: 130,
    isVegetarian: false,
    colorHex: '#D97706',
    description: 'Wood-roasted free-range chicken breast.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-meat-sausage',
    name: 'Fennel Italian Sausage',
    sku: 'MET-SAU-03',
    category: 'MEAT',
    stock: 29,
    unit: 'portions',
    threshold: 20,
    unitCost: 1.25,
    retailPrice: 2.95,
    calories: 180,
    isVegetarian: false,
    colorHex: '#92400E',
    description: 'Crumbled sweet pork sausage seasoned with toasted fennel.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
  {
    id: 'ing-meat-bacon',
    name: 'Applewood Smoked Bacon',
    sku: 'MET-BAC-04',
    category: 'MEAT',
    stock: 26,
    unit: 'portions',
    threshold: 20,
    unitCost: 1.3,
    retailPrice: 2.95,
    calories: 175,
    isVegetarian: false,
    colorHex: '#9A3412',
    description: 'Thick-cut smoky bacon lardons.',
    lastRestockedAt: minutesAgoIso(720),
    updatedAt: minutesAgoIso(60),
  },
];

const SEED_USER: User & { password: string } = {
  id: 'usr-demo-1',
  name: 'Elena Rostova',
  email: 'elena@fornoslice.com',
  phone: '+1 (555) 234-8910',
  password: 'Password123!',
  role: 'user',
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
    {
      id: 'addr-2',
      label: 'Design Studio',
      street: '215 Mercer Street',
      apartment: 'Floor 3',
      city: 'New York',
      state: 'NY',
      zipCode: '10012',
      isDefault: false,
    },
  ],
  createdAt: minutesAgoIso(12000),
};

const SEED_ADMIN: Admin & { password: string } = {
  id: 'adm-demo-1',
  name: 'Chef Marco Bellini',
  email: 'admin@fornoslice.com',
  password: 'AdminPassword123!',
  role: 'admin',
  permissions: ['orders:manage', 'inventory:manage', 'pizzas:manage'],
  createdAt: minutesAgoIso(20000),
};

const SEED_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'FS-1042',
    userId: 'usr-demo-1',
    customerName: 'Elena Rostova',
    customerEmail: 'elena@fornoslice.com',
    items: [
      {
        id: 'oi-1',
        type: 'SIGNATURE',
        pizzaId: 'piz-margherita',
        name: 'Classic Margherita DOP',
        size: 'LARGE',
        quantity: 1,
        unitPrice: 18.13,
        totalPrice: 18.13,
      },
      {
        id: 'oi-2',
        type: 'CUSTOM',
        name: 'Custom Artisan Pizza',
        size: 'MEDIUM',
        quantity: 1,
        unitPrice: 14.5,
        totalPrice: 14.5,
        customSummary: {
          baseName: 'Neapolitan Sourdough',
          sauceName: 'Basil Pesto Genovese',
          cheeseName: 'Fior di Latte Mozzarella',
          toppingNames: ['Roasted Cremini Mushrooms', 'Fresh Sweet Basil', 'Cup & Char Pepperoni'],
        },
      },
    ],
    deliveryAddress: {
      fullName: 'Elena Rostova',
      phone: '+1 (555) 234-8910',
      street: '742 Evergreen Terrace',
      apartment: 'Apt 4B',
      city: 'Brooklyn',
      state: 'NY',
      zipCode: '11201',
      deliveryInstructions: 'Ring bell #4B at gate',
    },
    subtotal: 32.63,
    tax: 2.61,
    deliveryFee: 0,
    discount: 0,
    totalAmount: 35.24,
    status: 'IN_KITCHEN',
    paymentId: 'pay-1001',
    paymentStatus: 'PAID',
    estimatedDeliveryMinutes: 22,
    timeline: [
      {
        status: 'ORDER_RECEIVED',
        timestamp: minutesAgoIso(14),
        note: 'Order confirmed & payment captured',
      },
      {
        status: 'IN_KITCHEN',
        timestamp: minutesAgoIso(8),
        note: 'Chef Marco fired the pies in oven #2',
      },
    ],
    createdAt: minutesAgoIso(14),
    updatedAt: minutesAgoIso(8),
  },
  {
    id: 'ord-1002',
    orderNumber: 'FS-1041',
    userId: 'usr-demo-1',
    customerName: 'Elena Rostova',
    customerEmail: 'elena@fornoslice.com',
    items: [
      {
        id: 'oi-3',
        type: 'SIGNATURE',
        pizzaId: 'piz-pepperoni',
        name: 'Cup & Char Pepperoni',
        size: 'MEDIUM',
        quantity: 1,
        unitPrice: 17.9,
        totalPrice: 17.9,
      },
    ],
    deliveryAddress: {
      fullName: 'Elena Rostova',
      phone: '+1 (555) 234-8910',
      street: '742 Evergreen Terrace',
      apartment: 'Apt 4B',
      city: 'Brooklyn',
      state: 'NY',
      zipCode: '11201',
    },
    subtotal: 17.9,
    tax: 1.43,
    deliveryFee: 3.99,
    discount: 0,
    totalAmount: 23.32,
    status: 'DELIVERED',
    paymentId: 'pay-1002',
    paymentStatus: 'PAID',
    estimatedDeliveryMinutes: 0,
    timeline: [
      { status: 'ORDER_RECEIVED', timestamp: minutesAgoIso(185) },
      { status: 'IN_KITCHEN', timestamp: minutesAgoIso(177) },
      { status: 'SENT_TO_DELIVERY', timestamp: minutesAgoIso(162) },
      { status: 'DELIVERED', timestamp: minutesAgoIso(146), note: 'Left at front concierge' },
    ],
    createdAt: minutesAgoIso(185),
    updatedAt: minutesAgoIso(146),
  },
  {
    id: 'ord-1003',
    orderNumber: 'FS-1043',
    userId: 'usr-guest-99',
    customerName: 'Liam Vance',
    customerEmail: 'liam.vance@example.com',
    items: [
      {
        id: 'oi-4',
        type: 'SIGNATURE',
        pizzaId: 'piz-diavola',
        name: 'Diavola Inferno',
        size: 'LARGE',
        quantity: 2,
        unitPrice: 23.13,
        totalPrice: 46.26,
      },
    ],
    deliveryAddress: {
      fullName: 'Liam Vance',
      phone: '+1 (555) 890-1122',
      street: '88 Wythe Avenue',
      city: 'Brooklyn',
      state: 'NY',
      zipCode: '11249',
    },
    subtotal: 46.26,
    tax: 3.7,
    deliveryFee: 0,
    discount: 0,
    totalAmount: 49.96,
    status: 'ORDER_RECEIVED',
    paymentId: 'pay-1003',
    paymentStatus: 'PAID',
    estimatedDeliveryMinutes: 30,
    timeline: [{ status: 'ORDER_RECEIVED', timestamp: minutesAgoIso(3) }],
    createdAt: minutesAgoIso(3),
    updatedAt: minutesAgoIso(3),
  },
];

function createSeedDb(): MockDatabase {
  return {
    users: [SEED_USER],
    admins: [SEED_ADMIN],
    pizzas: SEED_PIZZAS,
    inventory: SEED_INVENTORY,
    orders: SEED_ORDERS,
    payments: [],
  };
}

function loadDb(): MockDatabase {
  const existing = storage.get<MockDatabase | null>(STORAGE_KEYS.MOCK_DB, null);
  if (existing && existing.pizzas?.length && existing.inventory?.length) {
    return existing;
  }
  const fresh = createSeedDb();
  storage.set(STORAGE_KEYS.MOCK_DB, fresh);
  return fresh;
}

function saveDb(db: MockDatabase): void {
  storage.set(STORAGE_KEYS.MOCK_DB, db);
}

const delay = (ms = 240) => new Promise((resolve) => setTimeout(resolve, ms));

function computeAlerts(inventory: InventoryItem[]): StockAlert[] {
  return inventory
    .filter((item) => item.stock < (item.threshold ?? LOW_STOCK_DEFAULT_THRESHOLD))
    .map((item) => ({
      itemId: item.id,
      name: item.name,
      category: item.category,
      currentStock: item.stock,
      threshold: item.threshold,
      severity: item.stock <= Math.floor(item.threshold / 2) ? 'CRITICAL' : 'WARNING',
    }));
}

function toBuilderIngredient(item: InventoryItem): BuilderIngredient {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    price: item.retailPrice,
    calories: item.calories,
    description: item.description,
    isVegetarian: item.isVegetarian,
    colorHex: item.colorHex,
    accentHex: item.accentHex,
    stock: item.stock,
    isAvailable: item.stock > 0,
  };
}

export const mockBackend = {
  // ---- Auth (User) ----
  async loginUser(payload: LoginPayload): Promise<AuthResponse<User>> {
    await delay();
    const db = loadDb();
    const found = db.users.find(
      (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (!found || found.password !== payload.password) {
      throw new Error('Invalid email or password. Try elena@fornoslice.com / Password123!');
    }
    const { password: _pwd, ...safeUser } = found;
    return {
      user: safeUser,
      token: `mock-user-jwt-${found.id}-${Date.now()}`,
    };
  },

  async registerUser(payload: RegisterPayload): Promise<{ message: string; user: User; verificationToken: string }> {
    await delay();
    const db = loadDb();
    const exists = db.users.some(
      (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (exists) {
      throw new Error('An account with this email already exists.');
    }
    const newUser: User & { password: string } = {
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      password: payload.password,
      role: 'user',
      isVerified: false,
      addresses: [],
      createdAt: nowIso(),
    };
    db.users.push(newUser);
    saveDb(db);
    const { password: _pwd, ...safeUser } = newUser;
    return {
      message: 'Account created! Please verify your email using the confirmation link.',
      user: safeUser,
      verificationToken: `verify-${newUser.id}`,
    };
  },

  async verifyEmail(token: string): Promise<{ message: string }> {
    await delay();
    const db = loadDb();
    if (token.startsWith('verify-')) {
      const userId = token.replace('verify-', '');
      const user = db.users.find((u) => u.id === userId);
      if (user) {
        user.isVerified = true;
        saveDb(db);
      }
    }
    return { message: 'Your email has been verified successfully.' };
  },

  async forgotPassword(email: string): Promise<{ message: string; resetToken: string }> {
    await delay();
    const db = loadDb();
    const exists = db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!exists) {
      // Do not reveal account non-existence in production, but return clean confirmation
      return {
        message: 'If that email is registered, a password reset link has been dispatched.',
        resetToken: 'demo-reset-token',
      };
    }
    return {
      message: 'Password reset instructions sent to your inbox.',
      resetToken: `reset-${encodeURIComponent(email.trim().toLowerCase())}`,
    };
  },

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    await delay();
    const db = loadDb();
    if (token.startsWith('reset-')) {
      const email = decodeURIComponent(token.replace('reset-', ''));
      const user = db.users.find((u) => u.email === email);
      if (user) {
        user.password = newPassword;
        saveDb(db);
      }
    }
    return { message: 'Password updated successfully. You can now sign in.' };
  },

  async updateUserProfile(
    userId: string,
    updates: {
      name?: string;
      phone?: string;
      avatarUrl?: string;
      addresses?: User['addresses'];
    }
  ): Promise<User> {
    await delay(150);
    const db = loadDb();
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new Error('User not found');
    if (updates.name) user.name = updates.name.trim();
    if (updates.phone) user.phone = updates.phone.trim();
    if (typeof updates.avatarUrl === 'string') {
      user.avatarUrl = updates.avatarUrl.trim() || undefined;
    }
    if (Array.isArray(updates.addresses)) {
      user.addresses = updates.addresses;
    }
    saveDb(db);
    const { password: _pwd, ...safeUser } = user;
    return safeUser;
  },

  async googleLoginUser(payload: {
    email?: string;
    name?: string;
    avatarUrl?: string;
  }): Promise<AuthResponse<User>> {
    await delay();
    const db = loadDb();
    const email = (payload.email ?? 'ashikurr255@gmail.com').trim().toLowerCase();
    let user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      user = {
        id: `usr-${Date.now()}`,
        name: payload.name?.trim() || email.split('@')[0],
        email,
        phone: '+1 (555) 000-0000',
        password: 'GoogleOAuthUser!',
        role: 'user',
        isVerified: true,
        avatarUrl: payload.avatarUrl,
        addresses: [],
        createdAt: nowIso(),
      };
      db.users.push(user);
      saveDb(db);
    }
    const { password: _pwd, ...safeUser } = user;
    return {
      user: safeUser,
      token: `mock-google-user-jwt-${user.id}-${Date.now()}`,
    };
  },

  // ---- Auth (Admin) ----
  async loginAdmin(payload: LoginPayload): Promise<AuthResponse<Admin>> {
    await delay();
    const db = loadDb();
    const found = db.admins.find(
      (a) => a.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (!found || found.password !== payload.password) {
      throw new Error('Invalid admin credentials. Try admin@fornoslice.com / AdminPassword123!');
    }
    const { password: _pwd, ...safeAdmin } = found;
    return {
      user: safeAdmin,
      token: `mock-admin-jwt-${found.id}-${Date.now()}`,
    };
  },

  async googleLoginAdmin(payload: { email?: string }): Promise<AuthResponse<Admin>> {
    await delay();
    const db = loadDb();
    const email = (payload.email ?? '').trim().toLowerCase();
    const found = db.admins.find((a) => a.email.toLowerCase() === email);
    if (!found) {
      throw new Error(`Google account "${email}" is not authorized as a Kitchen Admin.`);
    }
    const { password: _pwd, ...safeAdmin } = found;
    return {
      user: safeAdmin,
      token: `mock-google-admin-jwt-${found.id}-${Date.now()}`,
    };
  },

  // ---- Pizzas & Builder ----
  async getPizzas(): Promise<Pizza[]> {
    await delay(160);
    return loadDb().pizzas;
  },

  async getBuilderIngredients(): Promise<BuilderIngredient[]> {
    await delay(140);
    return loadDb().inventory.map(toBuilderIngredient);
  },

  async createPizza(payload: PizzaFormPayload): Promise<Pizza> {
    await delay();
    const db = loadDb();
    const slug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const created: Pizza = {
      id: `piz-${Date.now()}`,
      slug,
      rating: 4.9,
      reviewCount: 1,
      createdAt: nowIso(),
      ...payload,
    };
    db.pizzas.unshift(created);
    saveDb(db);
    return created;
  },

  async updatePizza(id: string, payload: Partial<PizzaFormPayload>): Promise<Pizza> {
    await delay();
    const db = loadDb();
    const idx = db.pizzas.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Pizza not found');
    db.pizzas[idx] = { ...db.pizzas[idx], ...payload };
    saveDb(db);
    return db.pizzas[idx];
  },

  async deletePizza(id: string): Promise<void> {
    await delay();
    const db = loadDb();
    db.pizzas = db.pizzas.filter((p) => p.id !== id);
    saveDb(db);
  },

  // ---- Payments ----
  async createPaymentIntent(payload: CreatePaymentPayload, userId: string): Promise<PaymentIntent> {
    await delay(220);
    const db = loadDb();
    const record: PaymentRecord = {
      id: `pay-${Date.now()}`,
      userId,
      amount: payload.amount,
      currency: payload.currency ?? 'USD',
      method: payload.method,
      status: 'CREATED',
      gatewayOrderId: `gw_ord_${Math.random().toString(36).slice(2, 10)}`,
      createdAt: nowIso(),
    };
    db.payments.push(record);
    saveDb(db);
    return {
      id: record.id,
      gatewayOrderId: record.gatewayOrderId,
      amount: record.amount,
      currency: record.currency,
      method: record.method,
      status: record.status,
      createdAt: record.createdAt,
    };
  },

  async verifyPayment(payload: VerifyPaymentPayload): Promise<PaymentRecord> {
    await delay(420);
    const db = loadDb();
    const payment = db.payments.find((p) => p.id === payload.paymentId);
    if (!payment) throw new Error('Payment intent not found');

    if (payload.simulateFailure) {
      payment.status = 'FAILED';
      saveDb(db);
      throw new Error('Payment declined by test gateway. Please retry or switch method.');
    }

    payment.status = 'CAPTURED';
    payment.gatewayPaymentId = payload.gatewayPaymentId;
    saveDb(db);
    return payment;
  },

  // ---- Orders & Inventory Deduction ----
  async createOrder(
    payload: CreateOrderPayload,
    actor: { id: string; name: string; email: string }
  ): Promise<{ order: Order; alerts: StockAlert[] }> {
    await delay(280);
    const db = loadDb();
    const totals = calculateCartTotals(payload.items, payload.promoCode);
    const timestamp = nowIso();

    // Deduct stock for custom pizzas (and first available base/cheese for signature pizzas)
    for (const item of payload.items) {
      if (item.type === 'CUSTOM' && item.customConfig) {
        const idsToDeduct = [
          item.customConfig.baseId,
          item.customConfig.sauceId,
          item.customConfig.cheeseId,
          ...item.customConfig.veggieIds,
          ...item.customConfig.meatIds,
        ];
        for (const ingId of idsToDeduct) {
          const inv = db.inventory.find((i) => i.id === ingId);
          if (inv) {
            inv.stock = Math.max(0, inv.stock - item.quantity);
            inv.updatedAt = timestamp;
          }
        }
      } else {
        // Deduct default base & mozzarella gently
        const base = db.inventory.find((i) => i.category === 'BASE' && i.stock > 0);
        const sauce = db.inventory.find((i) => i.category === 'SAUCE' && i.stock > 0);
        const cheese = db.inventory.find((i) => i.category === 'CHEESE' && i.stock > 0);
        [base, sauce, cheese].forEach((inv) => {
          if (inv) {
            inv.stock = Math.max(0, inv.stock - item.quantity);
            inv.updatedAt = timestamp;
          }
        });
      }
    }

    const orderNumber = `FS-${1044 + db.orders.length}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: actor.id,
      customerName: payload.deliveryAddress.fullName || actor.name,
      customerEmail: actor.email,
      items: payload.items.map((item) => ({
        id: item.id,
        type: item.type,
        pizzaId: item.pizzaId,
        name: item.name,
        size: item.size,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: Number((item.unitPrice * item.quantity).toFixed(2)),
        customConfig: item.customConfig,
        customSummary: item.customSummary,
      })),
      deliveryAddress: payload.deliveryAddress,
      subtotal: totals.subtotal,
      tax: totals.tax,
      deliveryFee: totals.deliveryFee,
      discount: totals.discount,
      totalAmount: totals.total,
      promoCode: payload.promoCode,
      status: 'ORDER_RECEIVED',
      paymentId: payload.paymentId,
      paymentStatus: 'PAID',
      estimatedDeliveryMinutes: 28,
      timeline: [
        {
          status: 'ORDER_RECEIVED',
          timestamp,
          note: 'Order received and confirmed by Paradise of Pizza kitchen',
        },
      ],
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const pay = db.payments.find((p) => p.id === payload.paymentId);
    if (pay) {
      pay.orderId = newOrder.id;
    }

    db.orders.unshift(newOrder);
    saveDb(db);

    return {
      order: newOrder,
      alerts: computeAlerts(db.inventory),
    };
  },

  async getMyOrders(userId: string): Promise<Order[]> {
    await delay(160);
    return loadDb().orders.filter((o) => o.userId === userId);
  },

  async getOrderById(orderId: string): Promise<Order> {
    await delay(120);
    const order = loadDb().orders.find((o) => o.id === orderId);
    if (!order) throw new Error('Order not found');
    return order;
  },

  async getAllOrders(): Promise<Order[]> {
    await delay(160);
    return loadDb().orders;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus, note?: string): Promise<Order> {
    await delay(180);
    const db = loadDb();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) throw new Error('Order not found');
    const timestamp = nowIso();
    order.status = status;
    order.updatedAt = timestamp;
    if (status === 'DELIVERED') {
      order.estimatedDeliveryMinutes = 0;
    } else if (status === 'SENT_TO_DELIVERY') {
      order.estimatedDeliveryMinutes = 12;
    } else if (status === 'IN_KITCHEN') {
      order.estimatedDeliveryMinutes = 22;
    }
    if (!order.timeline.some((t) => t.status === status)) {
      order.timeline.push({ status, timestamp, note });
    }
    saveDb(db);
    return order;
  },

  async cancelOrder(orderId: string, reason?: string): Promise<Order> {
    await delay(180);
    const db = loadDb();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) throw new Error('Order not found');
    if (
      order.status === 'SENT_TO_DELIVERY' ||
      order.status === 'DELIVERED' ||
      order.status === 'CANCELLED'
    ) {
      throw new Error('Orders cannot be cancelled once sent to delivery or delivered.');
    }

    const timestamp = nowIso();
    // Restore stock for custom pizzas
    for (const item of order.items) {
      if (item.type === 'CUSTOM' && item.customConfig) {
        const idsToRestore = [
          item.customConfig.baseId,
          item.customConfig.sauceId,
          item.customConfig.cheeseId,
          ...item.customConfig.veggieIds,
          ...item.customConfig.meatIds,
        ];
        for (const ingId of idsToRestore) {
          const inv = db.inventory.find((i) => i.id === ingId);
          if (inv) {
            inv.stock += item.quantity;
            inv.updatedAt = timestamp;
          }
        }
      }
    }

    order.status = 'CANCELLED';
    order.estimatedDeliveryMinutes = 0;
    if (order.paymentStatus === 'PAID') order.paymentStatus = 'REFUNDED';
    order.updatedAt = timestamp;
    order.timeline.push({
      status: 'CANCELLED',
      timestamp,
      note: reason || 'Order cancelled',
    });
    saveDb(db);
    return order;
  },

  // ---- Inventory ----
  async getInventory(): Promise<{ items: InventoryItem[]; alerts: StockAlert[] }> {
    await delay(150);
    const db = loadDb();
    return {
      items: db.inventory,
      alerts: computeAlerts(db.inventory),
    };
  },

  async updateInventoryItem(
    id: string,
    payload: UpdateInventoryPayload
  ): Promise<{ item: InventoryItem; alerts: StockAlert[] }> {
    await delay(140);
    const db = loadDb();
    const item = db.inventory.find((i) => i.id === id);
    if (!item) throw new Error('Inventory item not found');

    const timestamp = nowIso();
    if (typeof payload.delta === 'number') {
      item.stock = Math.max(0, item.stock + payload.delta);
      if (payload.delta > 0) item.lastRestockedAt = timestamp;
    }
    if (typeof payload.stock === 'number') {
      if (payload.stock > item.stock) item.lastRestockedAt = timestamp;
      item.stock = Math.max(0, payload.stock);
    }
    if (typeof payload.threshold === 'number') {
      item.threshold = Math.max(1, payload.threshold);
    }
    if (typeof payload.retailPrice === 'number') {
      item.retailPrice = Math.max(0, payload.retailPrice);
    }
    item.updatedAt = timestamp;
    saveDb(db);

    return {
      item,
      alerts: computeAlerts(db.inventory),
    };
  },

  async createInventoryItem(
    payload: CreateInventoryPayload
  ): Promise<{ item: InventoryItem; alerts: StockAlert[] }> {
    await delay(180);
    const db = loadDb();
    const timestamp = nowIso();
    const created: InventoryItem = {
      id: `ing-${Date.now()}`,
      sku: `${payload.category.slice(0, 3)}-${Math.floor(100 + Math.random() * 900)}`,
      lastRestockedAt: timestamp,
      updatedAt: timestamp,
      ...payload,
    };
    db.inventory.unshift(created);
    saveDb(db);
    return {
      item: created,
      alerts: computeAlerts(db.inventory),
    };
  },
};
