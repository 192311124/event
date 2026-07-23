const express = require('express');
const cors = require('cors');
const multer = require('multer');
const dotenv = require('dotenv');
const { GoogleGenAI } = require('@google/generative-ai');

const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Configure CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Initialize Firebase Admin SDK
let firebaseDb = null;
let firebaseConnected = false;
let firebaseProjectId = null;

try {
  const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');
  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = require(serviceAccountPath);
    if (!getApps().length) {
      initializeApp({
        credential: cert(serviceAccount)
      });
    }
    firebaseDb = getFirestore();
    firebaseConnected = true;
    firebaseProjectId = serviceAccount.project_id;
    console.log(`[Firebase Admin SDK] Successfully connected to project: ${firebaseProjectId}`);
  }
} catch (err) {
  console.warn('[Firebase Admin SDK] Warning: Firebase initialization error:', err.message);
}



// Set up Multer for handling file uploads (in memory)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Catalog data to synchronize recommendations and chatbot answers
const RENTAL_ITEMS = [
  { id: 'led_lights', name: 'LED Lights', price: 499, category: 'Lighting' },
  { id: 'fairy_lights', name: 'Fairy Lights', price: 299, category: 'Lighting' },
  { id: 'balloons', name: 'Balloons Decoration Pack', price: 999, category: 'Balloons' },
  { id: 'balloon_arches', name: 'Premium Balloon Arch', price: 2499, category: 'Balloons' },
  { id: 'flower_decorations', name: 'Fresh Flower Backdrop', price: 5999, category: 'Floral' },
  { id: 'artificial_flowers', name: 'Artificial Flower Arch', price: 2999, category: 'Floral' },
  { id: 'wedding_stage', name: 'Grand Wedding Stage', price: 24999, category: 'Stages' },
  { id: 'reception_stage', name: 'Elegant Reception Stage', price: 18999, category: 'Stages' },
  { id: 'chairs', name: 'Banquet Chairs (Set of 10)', price: 999, category: 'Furniture' },
  { id: 'tables', name: 'Round Dinner Tables (Set of 2)', price: 1499, category: 'Furniture' },
  { id: 'sofa_sets', name: 'Royal Maharaja Sofa Set', price: 4999, category: 'Furniture' },
  { id: 'canopies', name: 'Outdoor Garden Canopy', price: 3499, category: 'Tents & Canopies' },
  { id: 'backdrops', name: 'Sequin & Velvet Backdrops', price: 1999, category: 'Backdrops' },
  { id: 'photo_booth', name: 'Interactive Photo Booth Props', price: 4499, category: 'Entertainment' },
  { id: 'entrance_arch', name: 'Floral Entrance Arch', price: 7999, category: 'Floral' },
  { id: 'red_carpet', name: 'VIP Red Carpet (50 ft)', price: 1200, category: 'Decoratives' },
  { id: 'sound_system', name: 'Pro JBL Sound System', price: 8999, category: 'AV & Sound' },
  { id: 'dj_setup', name: 'Premium DJ Console & Lights', price: 14999, category: 'AV & Sound' },
  { id: 'projector', name: 'HD Projector & 120\" Screen', price: 3499, category: 'AV & Sound' },
  { id: 'fog_machine', name: 'Dry Ice Smoke/Fog Machine', price: 2500, category: 'Special Effects' }
];

// Fallback recommendations list when Gemini API is offline/unavailable
const RECOMMENDED_THEMES_PRESETS = [
  {
    event: 'Wedding / Reception',
    theme: 'Royal Rajputana Gold & Crimson',
    description: 'An elegant theme featuring rich red drapes, golden floral arches, and royal seating suitable for high-end celebrations.',
    items: ['wedding_stage', 'entrance_arch', 'red_carpet', 'sofa_sets', 'led_lights', 'flower_decorations'],
    budget: '₹45,000 - ₹60,000'
  },
  {
    event: 'Birthday / Baby Shower',
    theme: 'Pastel Unicorn Carousel',
    description: 'A whimsical and dreamy theme featuring custom pastel balloon arches, fairy lights, and delightful interactive backdrops.',
    items: ['balloon_arches', 'balloons', 'fairy_lights', 'backdrops', 'photo_booth', 'tables'],
    budget: '₹12,000 - ₹18,000'
  },
  {
    event: 'Haldi / Mehendi',
    theme: 'Marigold Sunshine Garden',
    description: 'Traditional Indian vibe with bright yellow and orange marigold garlands, seating canopies, and fairy lights decorations.',
    items: ['entrance_arch', 'canopies', 'fairy_lights', 'sofa_sets', 'artificial_flowers', 'chairs'],
    budget: '₹15,000 - ₹22,000'
  },
  {
    event: 'DJ Night / Bachelor Party',
    theme: 'Neon Electro Pulse',
    description: 'High energy ambiance with dynamic LED mapping, professional sound grids, smoke effects, and a premium DJ console.',
    items: ['dj_setup', 'sound_system', 'fog_machine', 'led_lights', 'fairy_lights'],
    budget: '₹28,000 - ₹35,000'
  },
  {
    event: 'Corporate Event / Seminar',
    theme: 'Sleek Corporate Minimalist',
    description: 'A formal and professional layout with custom backdrops, crisp HD projectors, formal banquet seating, and soft LED wash lights.',
    items: ['projector', 'sound_system', 'tables', 'chairs', 'led_lights', 'backdrops'],
    budget: '₹20,000 - ₹30,000'
  }
];

// POST /api/recommend - Image event classification analyzer
app.post('/api/recommend', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload an image file.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      // Execute using real Google Gemini SDK
      // Using model 'gemini-1.5-flash' for visual analysis
      const genAI = new GoogleGenAI({ apiKey });
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const imagePart = {
        inlineData: {
          data: req.file.buffer.toString('base64'),
          mimeType: req.file.mimetype
        }
      };

      const prompt = `Analyze this image which is submitted for an Event Decoration Rental App.
      Determine:
      1. What type of event is pictured (e.g., Wedding, Birthday, Haldi, Corporate, DJ Night, etc.).
      2. Suggest a suitable decoration theme name and description based on the colors/style.
      3. Match relevant rental decoration items from this list: ${JSON.stringify(RENTAL_ITEMS.map(i => i.name))}.
      Return the output strictly in this JSON format:
      {
        "event": "Event Type Name",
        "theme": "Theme Title",
        "description": "Details of why this fits and how to design it",
        "items": ["Item Name 1", "Item Name 2", ...],
        "budget": "Estimated cost string in INR"
      }`;

      const result = await model.generateContent([prompt, imagePart]);
      const responseText = result.response.text();
      
      // Clean up markdown block wraps if present
      const cleanJsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedResult = JSON.parse(cleanJsonStr);
      
      // Map item names back to database IDs
      const matchedIds = parsedResult.items.map(name => {
        const item = RENTAL_ITEMS.find(ri => ri.name.toLowerCase().includes(name.toLowerCase()) || name.toLowerCase().includes(ri.name.toLowerCase()));
        return item ? item.id : null;
      }).filter(id => id !== null);

      return res.json({
        event: parsedResult.event,
        theme: parsedResult.theme,
        description: parsedResult.description,
        items: matchedIds.length > 0 ? matchedIds : ['led_lights', 'fairy_lights'],
        budget: parsedResult.budget
      });

    } else {
      // Local Heuristic Fallback Analyzer (simulates scanning and matches base on filename keywords)
      const filename = (req.file.originalname || '').toLowerCase();
      let selectedPreset = RECOMMENDED_THEMES_PRESETS[1]; // default to Birthday

      if (filename.includes('wed') || filename.includes('marry') || filename.includes('recept') || filename.includes('stage')) {
        selectedPreset = RECOMMENDED_THEMES_PRESETS[0];
      } else if (filename.includes('hald') || filename.includes('mehend') || filename.includes('yellow') || filename.includes('flower')) {
        selectedPreset = RECOMMENDED_THEMES_PRESETS[2];
      } else if (filename.includes('dj') || filename.includes('sound') || filename.includes('party') || filename.includes('club')) {
        selectedPreset = RECOMMENDED_THEMES_PRESETS[3];
      } else if (filename.includes('corp') || filename.includes('office') || filename.includes('meet') || filename.includes('confer')) {
        selectedPreset = RECOMMENDED_THEMES_PRESETS[4];
      } else {
        // Pick one at random for generic files to show dynamic responses
        const randIndex = Math.floor(Math.random() * RECOMMENDED_THEMES_PRESETS.length);
        selectedPreset = RECOMMENDED_THEMES_PRESETS[randIndex];
      }

      // Simulate a small delay (1 second) to represent AI scanner loading states
      await new Promise(resolve => setTimeout(resolve, 1200));

      return res.json({
        event: selectedPreset.event,
        theme: selectedPreset.theme,
        description: `[LOCAL AI SCANNER] ${selectedPreset.description}`,
        items: selectedPreset.items,
        budget: selectedPreset.budget
      });
    }
  } catch (error) {
    console.error('Error analyzing image:', error);
    return res.status(500).json({ error: 'Failed to process AI image recommendation. ' + error.message });
  }
});

// POST /api/chat - Intelligent Assistant / FAQ Chatbot
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message field is required.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      // Execute using real Gemini Chat session
      const genAI = new GoogleGenAI({ apiKey });
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const systemPrompt = `You are a helpful AI assistant for "VibeCraft Rentals" - a premium Event Decoration Rental App in India.
      All prices MUST be in Indian Rupees (₹ INR).
      Here is our rental items list for reference: ${JSON.stringify(RENTAL_ITEMS)}.
      Answer questions about decoration suggestions, prices, booking process, locations, and general FAQs. Keep responses concise and structured.`;

      // Structure conversational contents history
      const contents = [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood. I will act as the VibeCraft Rentals assistant, helping users with items, prices in ₹, themes, and orders.' }] }
      ];

      if (history && Array.isArray(history)) {
        history.forEach(msg => {
          contents.push({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
          });
        });
      }

      // Append current message
      contents.push({ role: 'user', parts: [{ text: message }] });

      const result = await model.generateContent({ contents });
      return res.json({ reply: result.response.text() });

    } else {
      // Intelligent Rule-based chatbot fallback
      const text = message.toLowerCase();
      let reply = '';

      if (text.includes('price') || text.includes('cost') || text.includes('how much') || text.includes('rate')) {
        reply = `Here are some popular items from our **Rental Catalog** (all prices in ₹ INR):\n\n` +
          `• **Grand Wedding Stage**: ₹24,999 / day\n` +
          `• **Premium DJ Console**: ₹14,999 / day\n` +
          `• **Floral Entrance Arch**: ₹7,999 / day\n` +
          `• **Royal Maharaja Sofa**: ₹4,999 / day\n` +
          `• **Balloon Arch**: ₹2,499 / event\n` +
          `• **LED Lights**: ₹499 / pack\n\n` +
          `You can filter items by price or event types in the **Catalog** tab to find budget-friendly items!`;
      } else if (text.includes('book') || text.includes('process') || text.includes('how to')) {
        reply = `Booking your event decorations with VibeCraft is simple:\n\n` +
          `1. **Explore**: Select your event category (like Wedding, Haldi, or Corporate) to view suitable themes.\n` +
          `2. **Add to Cart**: Pick your required rentals, then select the **Rental Date, Delivery Time, and Quantity**.\n` +
          `3. **Checkout**: Select your delivery location address and review the summary (total shown in ₹ INR).\n` +
          `4. **Relax**: Our crew will arrive at the scheduled time to set up and tear down the decor!`;
      } else if (text.includes('suggest') || text.includes('recommend') || text.includes('theme') || text.includes('ideas')) {
        reply = `I would love to help you plan! Here are some curated setup combinations:\n\n` +
          `• **For Haldi/Mehendi**: We recommend our *Marigold Sunshine Garden Canopy* (with yellow drapes, Maharaja sofa, artificial flower arch, and fairy lights) starting around ₹15,000.\n` +
          `• **For Birthdays/Shower**: The *Pastel Balloon Arch* with custom velvet backdrop panels and a photo booth stage, costing around ₹8,000.\n` +
          `• **For Grand Reception**: The *Grand Wedding Stage*, VIP Red Carpet, Entrance Arch, and LED ambient washes, costing around ₹35,000.\n\n` +
          `Tell me what type of event you are organizing to get a tailored list!`;
      } else if (text.includes('delivery') || text.includes('location') || text.includes('where') || text.includes('service')) {
        reply = `We provide delivery, professional installation, and post-event cleanup services. You can manually enter or pin your address on our **Location Selector** screen. \n\nWe currently service all metro areas and surrounding suburbs. Delivery fees are calculated dynamically based on distance, but setup is always **100% free**!`;
      } else if (text.includes('cancel') || text.includes('refund') || text.includes('change')) {
        reply = `We understand plans change! You can cancel any booking for a **full refund in ₹ INR** up to **24 hours** before your booking starts. Just go to your **Bookings Dashboard**, open the active reservation, and click the **Cancel Booking** button. Refunds are processed back to your original payment method in 3-5 business days.`;
      } else if (text.includes('items') || text.includes('catalog') || text.includes('available')) {
        reply = `We rent over 20 professional decoration categories: LED/Fairy Lights, Balloon arches, Red carpets, Flower walls, Banquet furniture, Maharaja sofas, Canopies, Backdrops, Sound systems, DJ equipment, Projectors, and Fog machines.\n\nExplore the **Catalog** screen to see detailed product specs, real-time availability, and user reviews.`;
      } else {
        reply = `Hello! I'm your VibeCraft AI assistant. 😊\n\nI can help you with:\n` +
          `• Item rental prices & package budgets in ₹\n` +
          `• Event decoration suggestions for 30+ event types\n` +
          `• Delivery, setup, and cancellation terms\n` +
          `• Walkthrough of the booking process\n\n` +
          `How can I help you decorate your event today?`;
      }

      await new Promise(resolve => setTimeout(resolve, 600)); // small delay for realism
      return res.json({ reply });
    }
  } catch (error) {
    console.error('Error in chatbot endpoint:', error);
    return res.status(500).json({ error: 'Chatbot could not process request. ' + error.message });
  }
});

// Firebase status check endpoint
app.get('/api/firebase-status', (req, res) => {
  res.json({
    connected: firebaseConnected,
    projectId: firebaseProjectId || process.env.FIREBASE_PROJECT_ID || 'rental-app-7192c',
    timestamp: new Date().toISOString()
  });
});

// GET /api/items - Retrieve all rental items
app.get('/api/items', async (req, res) => {
  try {
    if (firebaseDb) {
      const snapshot = await firebaseDb.collection('items').get();
      if (!snapshot.empty) {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return res.json({ items, source: 'firestore' });
      }
    }
    return res.json({ items: RENTAL_ITEMS, source: 'local' });
  } catch (err) {
    return res.json({ items: RENTAL_ITEMS, source: 'local', error: err.message });
  }
});

// POST /api/bookings - Save booking record
app.post('/api/bookings', async (req, res) => {
  try {
    const booking = req.body;
    booking.createdAt = new Date().toISOString();
    booking.status = 'Confirmed';

    if (firebaseDb) {
      const docRef = await firebaseDb.collection('bookings').add(booking);
      return res.json({ success: true, bookingId: docRef.id, message: 'Booking successfully saved to Firebase Firestore!' });
    }

    return res.json({ success: true, bookingId: 'MOCK_' + Date.now(), message: 'Booking confirmed (local backend).' });
  } catch (err) {
    console.error('Error saving booking:', err);
    return res.status(500).json({ error: 'Failed to create booking: ' + err.message });
  }
});

// Root check endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'VibeCraft Rentals Backend API is online!',
    firebaseConnected,
    projectId: firebaseProjectId || 'rental-app-7192c'
  });
});


app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
