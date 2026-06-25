import { FoodItem, Category, Review, Order, RestaurantSettings } from './src/types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'rice', name: 'Rice & Grains', icon: 'Rice' },
  { id: 'burgers', name: 'Burgers', icon: 'Beef' },
  { id: 'desserts', name: 'Desserts', icon: 'Cookie' },
  { id: 'drinks', name: 'Drinks', icon: 'CupSoda' },
  { id: 'all', name: 'All Dishes', icon: 'Utensils' },
];

export const INITIAL_FOODS: FoodItem[] = [
  {
    id: 'biryani-01',
    name: 'Chicken Biryani',
    description: 'Authentic aromatic long-grain basmati rice slow-cooked with tender marinated chicken, saffron, and a blend of secret Flavour Haven royal spices. Served with a boiled egg and cooling raita.',
    category: 'rice',
    price: 1800,
    rating: 4.9,
    reviewsCount: 152,
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&auto=format&fit=crop&q=80',
    preparationTime: '20-25 min',
    protein: '32g Protein',
    servings: 'Serves 1-2',
    ingredients: ['Basmati Rice', 'Tender Chicken', 'Saffron', 'Royal Spices', 'Ghee', 'Mint Leaves', 'Onions', 'Boiled Egg'],
    allergens: ['Egg', 'Dairy'],
    nutrition: {
      calories: 680,
      protein: '32g',
      carbs: '85g',
      fat: '22g',
    },
    isVegetarian: false,
    isSpicy: true,
    spicyLevel: 2,
    isPopular: true
  },
  {
    id: 'pizza-01',
    name: 'Seafood Pizza',
    description: 'Hand-tossed artisan sourdough crust topped with rich San Marzano tomato sauce, fresh creamy mozzarella, plump premium prawns, tender squid, mussels, and a drizzle of garlic herb oil.',
    category: 'all',
    price: 2400,
    rating: 4.8,
    reviewsCount: 94,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80',
    preparationTime: '15-20 min',
    protein: '28g Protein',
    servings: 'Serves 2-3',
    ingredients: ['Sourdough Crust', 'San Marzano Tomatoes', 'Fresh Mozzarella', 'Prawns', 'Squid', 'Garlic Oil', 'Oregano'],
    allergens: ['Shellfish', 'Gluten', 'Dairy'],
    nutrition: {
      calories: 820,
      protein: '28g',
      carbs: '98g',
      fat: '26g',
    },
    isVegetarian: false,
    isSpicy: false,
    spicyLevel: 0,
    isPopular: true
  },
  {
    id: 'cake-01',
    name: 'Chocolate Cake',
    description: 'Indulgent, moist Belgian chocolate layers layered generously with a velvety smooth chocolate ganache, finished with delicate chocolate curls. The ultimate dessert for chocolate lovers.',
    category: 'desserts',
    price: 650,
    rating: 4.9,
    reviewsCount: 210,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=80',
    preparationTime: '5-10 min',
    protein: '6g Protein',
    servings: 'Serves 1',
    ingredients: ['Belgian Chocolate', 'Cocoa Powder', 'Heavy Cream', 'Butter', 'Flour', 'Sugar', 'Eggs', 'Vanilla'],
    allergens: ['Gluten', 'Dairy', 'Egg'],
    nutrition: {
      calories: 450,
      protein: '6g',
      carbs: '55g',
      fat: '24g',
    },
    isVegetarian: true,
    isSpicy: false,
    spicyLevel: 0,
    isPopular: true
  },
  {
    id: 'burger-01',
    name: 'Cheese Burger',
    description: 'Double-stacked prime flame-grilled beef patties with melted double aged cheddar cheese, caramelized onions, crisp pickles, and our signature smoked house sauce nestled in a warm, toasted brioche bun.',
    category: 'burgers',
    price: 1200,
    rating: 4.7,
    reviewsCount: 188,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    preparationTime: '12-15 min',
    protein: '38g Protein',
    servings: 'Serves 1',
    ingredients: ['Beef Patties', 'Aged Cheddar', 'Caramelized Onions', 'Pickles', 'Brioche Bun', 'House Sauce'],
    allergens: ['Gluten', 'Dairy', 'Mustard'],
    nutrition: {
      calories: 710,
      protein: '38g',
      carbs: '42g',
      fat: '35g',
    },
    isVegetarian: false,
    isSpicy: false,
    spicyLevel: 0,
    isPopular: false
  },
  {
    id: 'risotto-01',
    name: 'Seafood Risotto',
    description: 'Creamy slow-simmered Arborio rice enriched with dynamic seafood broth, fresh saffron threads, garlic-seared ocean prawns, tender calamari, and cold-pressed olive oil, finished with fresh parsley.',
    category: 'rice',
    price: 2400,
    rating: 4.6,
    reviewsCount: 72,
    image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop&q=80',
    preparationTime: '25-30 min',
    protein: '24g Protein',
    servings: 'Serves 1',
    ingredients: ['Arborio Rice', 'Seafood Broth', 'Saffron', 'Garlic', 'Prawns', 'Calamari', 'Olive Oil', 'Italian Parsley'],
    allergens: ['Shellfish'],
    nutrition: {
      calories: 590,
      protein: '24g',
      carbs: '72g',
      fat: '14g',
    },
    isVegetarian: false,
    isSpicy: false,
    spicyLevel: 0,
    isPopular: false
  },
  {
    id: 'wok-01',
    name: 'Veggie Wok Fire',
    description: 'A colorful, highly nutritional stir-fry of crispy garden vegetables—bell peppers, broccoli, baby corn, and snap peas—tossed with wok-charred eggless wheat noodles and savory ginger-soy reduction.',
    category: 'all',
    price: 1600,
    rating: 4.5,
    reviewsCount: 61,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80',
    preparationTime: '10-12 min',
    protein: '12g Protein',
    servings: 'Serves 1-2',
    ingredients: ['Wheat Noodles', 'Bell Peppers', 'Broccoli', 'Baby Corn', 'Snap Peas', 'Ginger', 'Soy Sauce', 'Sesame Oil'],
    allergens: ['Gluten', 'Soy', 'Sesame'],
    nutrition: {
      calories: 420,
      protein: '12g',
      carbs: '68g',
      fat: '8g',
    },
    isVegetarian: true,
    isSpicy: true,
    spicyLevel: 1,
    isPopular: false
  },
  {
    id: 'dessert-02',
    name: 'Lava Melt',
    description: 'Signature warm, single-origin dark chocolate cake with a rich, perfectly molten warm liquid chocolate core. Served alongside a scoop of premium Madagascan vanilla bean ice cream.',
    category: 'desserts',
    price: 950,
    rating: 4.8,
    reviewsCount: 145,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80',
    preparationTime: '10 min',
    protein: '8g Protein',
    servings: 'Serves 1',
    ingredients: ['Dark Chocolate', 'Butter', 'Flour', 'Sugar', 'Eggs', 'Vanilla Bean Ice Cream'],
    allergens: ['Gluten', 'Dairy', 'Egg'],
    nutrition: {
      calories: 520,
      protein: '8g',
      carbs: '58g',
      fat: '28g',
    },
    isVegetarian: true,
    isSpicy: false,
    spicyLevel: 0,
    isPopular: false
  },
  {
    id: 'drink-01',
    name: 'Haven Sunset',
    description: 'An elegant sparkling sunset mocktail composed of premium blood orange extract, fresh passionfruit pulp, lime juice, a hint of organic mint leaves, topped off with crisp sparkling soda water.',
    category: 'drinks',
    price: 900,
    rating: 4.7,
    reviewsCount: 110,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80',
    preparationTime: '5 min',
    protein: '0g Protein',
    servings: 'Serves 1',
    ingredients: ['Blood Orange', 'Passionfruit Pulp', 'Lime Juice', 'Mint Leaves', 'Sparkling Water', 'Organic Sugar Cane'],
    allergens: [],
    nutrition: {
      calories: 120,
      protein: '0g',
      carbs: '28g',
      fat: '0g',
    },
    isVegetarian: true,
    isSpicy: false,
    spicyLevel: 0,
    isPopular: false
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-01',
    customerName: 'Sarah Jenkins',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
    rating: 5,
    text: 'The Chicken Biryani was incredible. Just the right heat with a highly professional touch. Flavour Haven truly lives up to its name!',
    date: 'June 18, 2026',
    role: 'Food Enthusiast'
  },
  {
    id: 'rev-02',
    customerName: 'Michael Chen',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    rating: 5,
    text: 'Fastest delivery I have experienced. The Seafood Pizza was still steaming hot and the sourdough crust was perfectly crispy.',
    date: 'June 20, 2026',
    role: 'Verified Customer'
  },
  {
    id: 'rev-03',
    customerName: 'Elena Rodriguez',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80',
    rating: 5,
    text: 'The Chocolate Cake is to die for. A perfect finish to a great dinner. Highly recommend Flavour Haven for any occasion.',
    date: 'June 22, 2026',
    role: 'Regular Guest'
  },
];

export const INITIAL_SETTINGS: RestaurantSettings = {
  name: 'Flavour Haven',
  openingHours: '10:00 AM - 11:00 PM (Everyday)',
  promoBanner: '20% OFF on orders above Rs.3000',
  promoCode: 'HAVEN20',
  promoDiscount: 20,
  contactPhone: '+94 77 234 5678',
  contactAddress: '412 Culinary Drive, Gourmet Plaza, Colombo, Sri Lanka',
  serviceCharge: 10,
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'FH-9281',
    customerName: 'Arjun Sharma',
    phone: '+94 77 123 4567',
    tableNumber: 'Table #12',
    items: [
      { foodItem: INITIAL_FOODS[0], quantity: 1 }, // Biryani
      { foodItem: INITIAL_FOODS[7], quantity: 2 }, // Haven Sunset
    ],
    status: 'Preparing',
    timestamp: '12:45 PM',
    amount: 3600,
    type: 'Table',
  },
  {
    id: 'FH-9282',
    customerName: 'Priya Kapur',
    phone: '+94 71 987 6543',
    tableNumber: 'Table #4',
    items: [
      { foodItem: INITIAL_FOODS[1], quantity: 1 }, // Seafood Pizza
      { foodItem: INITIAL_FOODS[2], quantity: 1 }, // Chocolate Cake
    ],
    status: 'Accepted',
    timestamp: '12:40 PM',
    amount: 3050,
    type: 'Table',
  },
  {
    id: 'FH-9283',
    customerName: 'Rohan Wijesinha',
    phone: '+94 72 456 7890',
    tableNumber: 'Delivery',
    items: [
      { foodItem: INITIAL_FOODS[3], quantity: 1 }, // Cheese Burger
      { foodItem: INITIAL_FOODS[5], quantity: 1 }, // Veggie Wok Fire
    ],
    status: 'Pending',
    timestamp: '12:55 PM',
    amount: 2800,
    type: 'Delivery',
  },
  {
    id: 'FH-9284',
    customerName: 'Vikram Singh',
    phone: '+94 75 888 9999',
    tableNumber: 'Table #9',
    items: [
      { foodItem: INITIAL_FOODS[0], quantity: 2 }, // 2 Biryani
      { foodItem: INITIAL_FOODS[6], quantity: 1 }, // Lava Melt
    ],
    status: 'Delivered',
    timestamp: '11:30 AM',
    amount: 4550,
    type: 'Table',
  },
];
