import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient } from '@supabase/supabase-js';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_CATEGORIES,
  INITIAL_FOODS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
  INITIAL_ORDERS,
} from './src/data';

// Load environment variables
dotenv.config();

const app = express();
export default app;
const PORT = Number(process.env.PORT || 3000);

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);

// Initialize Google GenAI with recommended settings
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

app.use(express.json());

const normalizeFood = (row: any) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  category: row.category,
  price: Number(row.price),
  rating: Number(row.rating ?? 0),
  reviewsCount: Number(row.reviews_count ?? row.reviewsCount ?? 0),
  image: row.image,
  preparationTime: row.preparation_time ?? row.preparationTime ?? '',
  protein: row.protein ?? row.nutrition?.protein ?? '0g',
  servings: row.servings ?? '',
  ingredients: row.ingredients ?? [],
  allergens: row.allergens ?? [],
  nutrition: row.nutrition ?? {
    calories: 0,
    protein: '0g',
    carbs: '0g',
    fat: '0g',
  },
  isVegetarian: Boolean(row.is_vegetarian ?? row.isVegetarian),
  isSpicy: Boolean(row.is_spicy ?? row.isSpicy),
  spicyLevel: Number(row.spicy_level ?? row.spicyLevel ?? 0),
  isPopular: Boolean(row.is_popular ?? row.isPopular),
});

const normalizeReview = (row: any) => ({
  id: row.id,
  customerName: row.customer_name ?? row.customerName,
  avatar: row.avatar,
  rating: Number(row.rating ?? 0),
  text: row.text,
  date: row.date ?? row.created_at ?? new Date().toISOString().slice(0, 10),
  role: row.role,
});

const normalizeOrder = (row: any) => ({
  id: row.id,
  customerName: row.customer_name ?? row.customerName,
  phone: row.phone,
  tableNumber: row.table_number ?? row.tableNumber,
  items: row.items,
  status: row.status as 'Pending' | 'Accepted' | 'Preparing' | 'Ready' | 'Delivered',
  timestamp: row.timestamp ?? row.created_at ?? new Date().toISOString(),
  amount: Number(row.amount ?? row.totalAmount ?? 0),
  type: row.type ?? 'Table',
});

const fallbackMenu = {
  categories: INITIAL_CATEGORIES,
  foods: INITIAL_FOODS,
  reviews: INITIAL_REVIEWS,
  settings: INITIAL_SETTINGS,
};

const fallbackOrders = INITIAL_ORDERS;

const extractError = (error: any) => error?.message || error?.details || 'Unexpected database error';

async function fetchMenuData() {
  if (!hasSupabase) return fallbackMenu;

  const [foodResult, categoryResult, settingsResult, reviewResult] = await Promise.all([
    supabase.from('foods').select('*'),
    supabase.from('categories').select('*'),
    supabase.from('settings').select('*').limit(1).single(),
    supabase.from('reviews').select('*'),
  ]);

  if (foodResult.error || categoryResult.error || settingsResult.error || reviewResult.error) {
    console.error('Supabase menu fetch failed:',
      foodResult.error?.message,
      categoryResult.error?.message,
      settingsResult.error?.message,
      reviewResult.error?.message,
    );
    return fallbackMenu;
  }

  return {
    categories: categoryResult.data?.map((row: any) => ({
      id: row.id,
      name: row.name,
      icon: row.icon,
    })) ?? INITIAL_CATEGORIES,
    foods: foodResult.data.map(normalizeFood),
    reviews: reviewResult.data.map(normalizeReview),
    settings: settingsResult.data
      ? {
          name: settingsResult.data.name,
          openingHours: settingsResult.data.opening_hours,
          promoBanner: settingsResult.data.promo_banner,
          promoCode: settingsResult.data.promo_code,
          promoDiscount: Number(settingsResult.data.promo_discount ?? 0),
          contactPhone: settingsResult.data.contact_phone,
          contactAddress: settingsResult.data.contact_address,
          serviceCharge: Number(settingsResult.data.service_charge ?? 0),
        }
      : INITIAL_SETTINGS,
  };
}

async function fetchOrders() {
  if (!hasSupabase) return fallbackOrders;

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Supabase orders fetch failed:', error.message);
    return fallbackOrders;
  }

  return data.map(normalizeOrder);
}

app.get('/api/menu', async (req, res) => {
  try {
    const menuData = await fetchMenuData();
    res.json(menuData);
  } catch (error: any) {
    console.error('Menu API error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const orders = await fetchOrders();
    res.json(orders);
  } catch (error: any) {
    console.error('Orders API error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { customerName, customerPhone, tableNumber, items, totalAmount, type } = req.body;
    if (!customerName || !customerPhone || !tableNumber || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Missing order payload fields' });
    }

    const newOrder = {
      id: `ord-${Date.now()}`,
      customer_name: customerName,
      phone: customerPhone,
      table_number: tableNumber,
      items,
      status: 'Pending',
      amount: totalAmount,
      type: type || 'Table',
      created_at: new Date().toISOString(),
    };

    if (hasSupabase) {
      const { data, error } = await supabase.from('orders').insert(newOrder).select().single();
      if (error) {
        console.error('Supabase order insert failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
      return res.json(normalizeOrder(data));
    }

    return res.json(normalizeOrder(newOrder));
  } catch (error: any) {
    console.error('Order creation error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.put('/api/orders/:id/status', async (req, res) => {
  try {
    const orderId = req.params.id;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    if (hasSupabase) {
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .select()
        .single();
      if (error) {
        console.error('Update order status failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
      return res.json(normalizeOrder(data));
    }

    return res.json({ id: orderId, status });
  } catch (error: any) {
    console.error('Order status error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.get('/api/settings', async (req, res) => {
  try {
    if (hasSupabase) {
      const { data, error } = await supabase.from('settings').select('*').limit(1).single();
      if (error) {
        console.error('Settings fetch failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
      return res.json({
        name: data.name,
        openingHours: data.opening_hours,
        promoBanner: data.promo_banner,
        promoCode: data.promo_code,
        promoDiscount: Number(data.promo_discount ?? 0),
        contactPhone: data.contact_phone,
        contactAddress: data.contact_address,
        serviceCharge: Number(data.service_charge ?? 0),
      });
    }

    res.json(INITIAL_SETTINGS);
  } catch (error: any) {
    console.error('Settings API error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const settings = req.body;

    if (hasSupabase) {
      const { data, error } = await supabase
        .from('settings')
        .upsert({
          id: 'default',
          name: settings.name,
          opening_hours: settings.openingHours,
          promo_banner: settings.promoBanner,
          promo_code: settings.promoCode,
          promo_discount: settings.promoDiscount,
          contact_phone: settings.contactPhone,
          contact_address: settings.contactAddress,
          service_charge: settings.serviceCharge,
        }, { onConflict: 'id' })
        .select()
        .single();
      if (error) {
        console.error('Settings update failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
      return res.json({ success: true, settings: data });
    }

    res.json({ success: true, settings });
  } catch (error: any) {
    console.error('Settings update error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.post('/api/menu/items', async (req, res) => {
  try {
    const newFood = req.body;
    const itemRow = {
      id: `food-${Date.now()}`,
      name: newFood.name,
      description: newFood.description,
      category: newFood.category,
      price: newFood.price,
      rating: 5.0,
      reviews_count: 1,
      image: newFood.image,
      preparation_time: newFood.preparationTime ?? '15-20 min',
      protein: newFood.protein ?? '15g Protein',
      servings: newFood.servings ?? 'Serves 1',
      ingredients: newFood.ingredients,
      allergens: newFood.allergens,
      nutrition: newFood.nutrition ?? {
        calories: 450,
        protein: '15g',
        carbs: '50g',
        fat: '12g',
      },
      is_vegetarian: newFood.isVegetarian,
      is_spicy: newFood.isSpicy,
      spicy_level: newFood.spicyLevel ?? (newFood.isSpicy ? 2 : 0),
      is_popular: newFood.isPopular ?? false,
    };

    if (hasSupabase) {
      const { data, error } = await supabase.from('foods').insert(itemRow).select().single();
      if (error) {
        console.error('Food insert failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
      return res.json(normalizeFood(data));
    }

    return res.json(normalizeFood(itemRow));
  } catch (error: any) {
    console.error('Add menu item error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.put('/api/menu/items/:id', async (req, res) => {
  try {
    const itemId = req.params.id;
    const updatedFood = req.body;

    if (hasSupabase) {
      const { data, error } = await supabase
        .from('foods')
        .update({
          name: updatedFood.name,
          description: updatedFood.description,
          category: updatedFood.category,
          price: updatedFood.price,
          image: updatedFood.image,
          preparation_time: updatedFood.preparationTime,
          protein: updatedFood.protein,
          servings: updatedFood.servings,
          ingredients: updatedFood.ingredients,
          allergens: updatedFood.allergens,
          nutrition: updatedFood.nutrition,
          is_vegetarian: updatedFood.isVegetarian,
          is_spicy: updatedFood.isSpicy,
          spicy_level: updatedFood.spicyLevel,
          is_popular: updatedFood.isPopular,
        })
        .eq('id', itemId)
        .select()
        .single();
      if (error) {
        console.error('Food update failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
      return res.json(normalizeFood(data));
    }

    return res.json({ id: itemId, ...updatedFood });
  } catch (error: any) {
    console.error('Update menu item error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.delete('/api/menu/items/:id', async (req, res) => {
  try {
    const itemId = req.params.id;
    if (hasSupabase) {
      const { error } = await supabase.from('foods').delete().eq('id', itemId);
      if (error) {
        console.error('Food delete failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
      return res.json({ success: true });
    }
    return res.json({ success: true });
  } catch (error: any) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.post('/api/menu/items/:id/reviews', async (req, res) => {
  try {
    const itemId = req.params.id;
    const { customerName, rating, text } = req.body;

    if (!customerName || rating == null || !text) {
      return res.status(400).json({ error: 'Missing review fields' });
    }

    const newReview = {
      id: `rev-${Date.now()}`,
      food_id: itemId,
      customer_name: customerName,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
      rating,
      text,
      date: new Date().toISOString().slice(0, 10),
      role: 'Guest',
    };

    if (hasSupabase) {
      const { data, error } = await supabase.from('reviews').insert(newReview).select().single();
      if (error) {
        console.error('Review insert failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
      return res.json(normalizeReview(data));
    }

    return res.json(normalizeReview(newReview));
  } catch (error: any) {
    console.error('Add review error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.post('/api/menu/categories', async (req, res) => {
  try {
    const { id, name, icon } = req.body;
    if (!id || !name || !icon) {
      return res.status(400).json({ error: 'Missing category fields' });
    }

    if (hasSupabase) {
      const { data, error } = await supabase.from('categories').insert({ id, name, icon }).select().single();
      if (error) {
        console.error('Category insert failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
      return res.json(data);
    }

    return res.json({ id, name, icon });
  } catch (error: any) {
    console.error('Add category error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.delete('/api/menu/categories/:id', async (req, res) => {
  try {
    const categoryId = req.params.id;
    if (hasSupabase) {
      const { error } = await supabase.from('categories').delete().eq('id', categoryId);
      if (error) {
        console.error('Category delete failed:', error.message);
        return res.status(502).json({ error: extractError(error) });
      }
    }
    return res.json({ success: true });
  } catch (error: any) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

app.get('/api/analytics', async (req, res) => {
  try {
    if (!hasSupabase) {
      const popularDishes = fallbackOrders.flatMap(order => order.items).reduce((acc: any, item) => {
        const name = item.foodItem.name;
        if (!acc[name]) acc[name] = { name, count: 0, revenue: 0 };
        acc[name].count += item.quantity;
        acc[name].revenue += item.foodItem.price * item.quantity;
        return acc;
      }, {} as Record<string, any>);

      const peakTimes = Object.entries(
        fallbackOrders.reduce((acc: Record<string, number>, order) => {
          const hour = new Date(order.timestamp).toISOString().slice(11, 13) + ':00';
          acc[hour] = (acc[hour] || 0) + 1;
          return acc;
        }, {})
      ).map(([hour, count]) => ({ hour, count }));

      return res.json({
        totalOrders: fallbackOrders.length,
        revenue: fallbackOrders.reduce((sum, order) => sum + order.amount, 0),
        popularDishes: Object.values(popularDishes).slice(0, 5),
        peakTimes,
        customerCount: fallbackOrders.length,
      });
    }

    const { data: orders, error } = await supabase.from('orders').select('*');
    if (error) {
      console.error('Analytics orders fetch failed:', error.message);
      throw error;
    }

    const dishMap: Record<string, any> = {};
    const peakMap: Record<string, number> = {};

    for (const order of orders) {
      (order.items || []).forEach((item: any) => {
        const name = item.foodItem?.name ?? item.name ?? 'Unknown Dish';
        dishMap[name] = dishMap[name] || { name, count: 0, revenue: 0 };
        dishMap[name].count += item.quantity ?? 0;
        dishMap[name].revenue += (item.foodItem?.price ?? item.price ?? 0) * (item.quantity ?? 0);
      });
      const hour = new Date(order.created_at ?? order.timestamp).toISOString().slice(11, 13) + ':00';
      peakMap[hour] = (peakMap[hour] || 0) + 1;
    }

    res.json({
      totalOrders: orders.length,
      revenue: orders.reduce((sum: number, order: any) => sum + Number(order.amount ?? 0), 0),
      popularDishes: Object.values(dishMap).slice(0, 5),
      peakTimes: Object.entries(peakMap).map(([hour, count]) => ({ hour, count })),
      customerCount: orders.length,
    });
  } catch (error: any) {
    console.error('Analytics API error:', error);
    res.status(500).json({ error: extractError(error) });
  }
});

// API route: Waitress Virtual Waiter AI Chat
app.post('/api/waitress', async (req, res) => {
  try {
    const { message, history, foods } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        text: `Greetings! I am the Flavour Haven Bot. Currently, the Gemini API key is not configured in this preview environment. However, based on your request: "${message}", I recommend trying our delicious Chicken Biryani (Rs.1,800) or our classic Cheese Burger (Rs.1,200). Is there anything else I can assist with?`
      });
    }

    // Convert list of foods to a scannable context string
    const menuContext = foods.map((f: any) => (
      `- ${f.name} (ID: ${f.id}, Price: Rs. ${f.price}, Category: ${f.category}, Rating: ${f.rating}/5)
       Description: ${f.description}
       Preparation time: ${f.preparationTime}, Protein: ${f.protein}, Servings: ${f.servings}
       Ingredients: ${f.ingredients.join(', ')}
       Allergens: ${f.allergens.join(', ') || 'None'}
       Nutrition: ${f.nutrition.calories} kcal, ${f.nutrition.protein} protein, ${f.nutrition.carbs} carbs, ${f.nutrition.fat} fat
       Vegetarian: ${f.isVegetarian ? 'Yes' : 'No'}, Spicy Level: ${f.spicyLevel}/3 (${f.isSpicy ? 'Spicy' : 'Not spicy'})`
    )).join('\n\n');

    const systemInstruction = `You are a warm, extremely polite, and helpful virtual waitress chatbot at "Flavour Haven", a premium digital smart restaurant. 
Your goals are to answer customer inquiries, provide personalized recommendations, perform allergen safety checks, and help customers find the perfect meal.
Here is the official current restaurant menu:
${menuContext}

Guidelines:
1. Always be welcoming and highly professional. Introduce yourself as Flavour Bot if needed.
2. Rely strictly on the menu provided. Do not invent dishes that are not on the menu.
3. Recommend specific dishes from the menu based on the user's preferences (e.g. if they want dessert, recommend Chocolate Cake or Lava Melt).
4. If a user mentions a food allergy (e.g. shellfish, peanuts, dairy), scan the menu items' Allergens and warn them explicitly about unsafe items, while recommending safe alternatives.
5. Keep your responses engaging, clear, concise, and structured (use bullet points and bold text where helpful).
6. State prices clearly in "Rs." (Sri Lankan Rupees).
7. If the user asks general food questions, relate them back to our delicious offerings.`;

    // Construct contents for generateContent
    // Turn-based format: user prompts and model turns. We map the history.
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        });
      });
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Waitress error:', error);
    res.status(500).json({ error: error.message || 'Error occurred during AI Waitress request' });
  }
});

// API route: AI Food Description Generator for Admin Panel
app.post('/api/generate-description', async (req, res) => {
  try {
    const { name, category, ingredients, keyFeatures } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        description: `A masterfully crafted ${category} dish featuring fresh ${ingredients || 'premium ingredients'} cooked to perfection. A signature offering of Flavour Haven.`
      });
    }

    const prompt = `Write a mouthwatering, highly descriptive, gourmet-style menu item description for a dish in the category "${category}" named "${name}".
Key ingredients: ${ingredients || 'fresh seasonal ingredients'}.
Key features/vibe: ${keyFeatures || 'delicious, modern, savory'}.

Please keep it to 2-3 sentences. It should sound professional, welcoming, and appetizing. Do not use generic placeholders.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an elite Michelin-star culinary copywriter.',
        temperature: 0.85,
      },
    });

    res.json({ description: response.text?.trim() });
  } catch (error: any) {
    console.error('Description generator error:', error);
    res.status(500).json({ error: error.message || 'Error generating description' });
  }
});

// API route: Smart Search Natural Language Query Converter
app.post('/api/smart-search', async (req, res) => {
  try {
    const { query } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      // If no API Key, return empty filters so client uses standard client-side text search
      return res.json({ useStandardSearch: true });
    }

    const prompt = `Translate this natural language food search query into specific structured search filters.
User Query: "${query}"

Return a JSON object conforming exactly to this structure:
{
  "category": "rice" | "burgers" | "desserts" | "drinks" | "all",
  "maxPrice": number (or null if not specified),
  "isVegetarian": boolean (or null if not specified),
  "isSpicy": boolean (or null if not specified),
  "minRating": number (or null if not specified),
  "textSearch": "string" (any keyword search extracted, or empty)
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: 'The categorizing filter based on categories: rice, burgers, desserts, drinks, or all',
            },
            maxPrice: {
              type: Type.NUMBER,
              description: 'The maximum price limit extracted from user text, if any',
            },
            isVegetarian: {
              type: Type.BOOLEAN,
              description: 'True if the user requested vegetarian or vegan, false if they requested non-veg, null if not mentioned',
            },
            isSpicy: {
              type: Type.BOOLEAN,
              description: 'True if user wanted spicy, false if mild/not spicy, null if not mentioned',
            },
            minRating: {
              type: Type.NUMBER,
              description: 'Minimum rating out of 5 requested, if any',
            },
            textSearch: {
              type: Type.STRING,
              description: 'Key ingredients or words to look for in the title or description',
            },
          },
          required: ['category', 'textSearch'],
        },
        temperature: 0.2,
      },
    });

    const filterObj = JSON.parse(response.text?.trim() || '{}');
    res.json(filterObj);
  } catch (error: any) {
    console.error('Smart search error:', error);
    res.status(500).json({ error: error.message || 'Smart search conversion failed' });
  }
});

// API route: AI Menu Translator
app.post('/api/translate-menu', async (req, res) => {
  try {
    const { foods, targetLanguage } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({ foods }); // Return unchanged
    }

    const prompt = `Translate the name and description of each of the following menu foods into "${targetLanguage}".
Keep the IDs the same. Return a JSON array matching this exact schema:
[
  {
    "id": "string",
    "name": "translated name",
    "description": "translated description"
  }
]

Menu items to translate:
${JSON.stringify(foods.map((f: any) => ({ id: f.id, name: f.name, description: f.description })))}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ['id', 'name', 'description'],
          },
        },
        temperature: 0.3,
      },
    });

    const translations = JSON.parse(response.text?.trim() || '[]');
    res.json({ translations });
  } catch (error: any) {
    console.error('Translation error:', error);
    res.status(500).json({ error: error.message || 'Translation failed' });
  }
});

// Serve static assets or boot Vite Dev Server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}
