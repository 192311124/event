import { isDemoMode, db } from '../config/firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  orderBy
} from 'firebase/firestore';

// Static Data: 30 Event Categories
export const EVENT_CATEGORIES = [
  { id: 'wedding', name: 'Wedding', icon: '💍', desc: 'Elegant mandaps, stages, floral walkaways, and luxury seating setups.' },
  { id: 'engagement', name: 'Engagement', icon: '🎉', desc: 'Sophisticated backdrops, ring trays, led setups, and flower gates.' },
  { id: 'birthday', name: 'Birthday', icon: '🎂', desc: 'Balloons, cartoon themes, neon signs, cake tables, and photo booths.' },
  { id: 'baby_shower', name: 'Baby Shower', icon: '🍼', desc: 'Whimsical pastel backdrops, cradle decor, floral themes, and balloon arches.' },
  { id: 'naming_ceremony', name: 'Naming Ceremony', icon: '👶', desc: 'Traditional flower cradles, floral name plates, and guest seating.' },
  { id: 'housewarming', name: 'Housewarming', icon: '🏠', desc: 'Traditional marigold door hangings, entry arches, and seating panels.' },
  { id: 'anniversary', name: 'Anniversary', icon: '❤️', desc: 'Romantic fairy lights setups, candle dining arches, and red carpets.' },
  { id: 'haldi', name: 'Haldi', icon: '💛', desc: 'Bright yellow marigold decor, canopy umbrellas, swings, and photogenic pots.' },
  { id: 'mehendi', name: 'Mehendi', icon: '💚', desc: 'Colorful bohemian drapes, floor mattress setups, fairy lights, and canopies.' },
  { id: 'reception', name: 'Reception', icon: '🥂', desc: 'Royal backdrop frames, chandelier stages, red carpets, and VIP sofas.' },
  { id: 'bachelor_party', name: 'Bachelor Party', icon: '🍻', desc: 'Neon lights, sound grids, photobooth props, and mocktail bar setups.' },
  { id: 'corporate_event', name: 'Corporate Event', icon: '🏢', desc: 'Professional backdrops, registration setups, formal chairs, and projectors.' },
  { id: 'office_party', name: 'Office Party', icon: '👔', desc: 'Thematic photobooths, ceiling balloons, led lights, and audio setup.' },
  { id: 'product_launch', name: 'Product Launch', icon: '🚀', desc: 'Sleek presentation stages, spotlight panels, projectors, and red carpets.' },
  { id: 'conference', name: 'Conference', icon: '🎙️', desc: 'Acoustic mic podiums, formal rows of chairs, and presentation systems.' },
  { id: 'seminar', name: 'Seminar', icon: '📚', desc: 'Standard lecterns, projector screens, registration tables, and sound.' },
  { id: 'farewell', name: 'Farewell', icon: '🎓', desc: 'Chalkboard photo booths, fairy light columns, and customized banner stages.' },
  { id: 'freshers_party', name: 'Freshers Party', icon: '🌟', desc: 'Vibrant neon wall displays, sound consoles, balloon columns, and photo zones.' },
  { id: 'school_function', name: 'School Function', icon: '🏫', desc: 'Colorful stages, ribbon backdrops, sound systems, and general seating.' },
  { id: 'college_fest', name: 'College Fest', icon: '🎸', desc: 'Grand DJ consoles, heavy fog machines, laser panels, and metal trussing.' },
  { id: 'cultural_event', name: 'Cultural Event', icon: '🎭', desc: 'Traditional handloom backdrops, brass lamps, and wooden platforms.' },
  { id: 'music_concert', name: 'Music Concert', icon: '🎵', desc: 'Gigantic line-array speaker frames, fog generators, and custom lighting panels.' },
  { id: 'dj_night', name: 'DJ Night', icon: '🎧', desc: 'Pulsing laser lights, smoke machine setups, and dynamic truss lighting.' },
  { id: 'fashion_show', name: 'Fashion Show', icon: '👠', desc: 'Extended red carpet ramps, high-powered white spotlights, and backdrops.' },
  { id: 'exhibition', name: 'Exhibition', icon: '🖼️', desc: 'Stall partition frames, spotlight tracks, and standard reception tables.' },
  { id: 'temple_festival', name: 'Temple Festival', icon: '🛕', desc: 'Grand marigold archways, brass oil lamps, and warm LED wash panels.' },
  { id: 'christmas', name: 'Christmas', icon: '🎄', desc: 'Xmas tree setups, white balloon snow arches, and fairy lights backdrops.' },
  { id: 'new_year', name: 'New Year', icon: '🎆', desc: 'Midnight countdown timers, gold-black backdrops, and balloon cascades.' },
  { id: 'diwali', name: 'Diwali', icon: '🪔', desc: 'Floral rangoli arches, glowing warm fairy lights, and ethnic drapes.' },
  { id: 'valentines_day', name: 'Valentine\'s Day', icon: '🌹', desc: 'Red rose walls, heart-shaped balloon arches, and soft romantic lighting.' }
];

// Static Data: 20 Rental Items
export const RENTAL_ITEMS = [
  {
    id: 'led_lights',
    name: 'LED Lights',
    description: 'High-brightness RGB LED wash lights. Perfect for coloring walls, stages, and outdoor canopies. Remote controlled with custom ambient matching.',
    price: 499,
    availability: true,
    rating: 4.8,
    category: 'Lighting',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Amit S.', rating: 5, comment: 'Very bright and easy to setup. Colors are beautiful!' },
      { user: 'Priya K.', rating: 4, comment: 'Did a great job lighting up the wedding backdrop.' }
    ]
  },
  {
    id: 'fairy_lights',
    name: 'Fairy Lights',
    description: 'Warm white cascading micro-LED string lights (50 meters). Creates a magical, starry sky atmosphere indoors or outdoors.',
    price: 299,
    availability: true,
    rating: 4.9,
    category: 'Lighting',
    image: 'https://images.unsplash.com/photo-1517263904808-5dc91e3e7044?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Suresh M.', rating: 5, comment: 'Absolutely stunning. Wrapped them around pillars.' }
    ]
  },
  {
    id: 'balloons',
    name: 'Balloons Decoration Pack',
    description: 'Pack of 500 premium metallic balloons in custom colors (Chrome Gold, Rose Gold, Pastel Pink, Silver) with air inflator rental.',
    price: 999,
    availability: true,
    rating: 4.6,
    category: 'Balloons',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Neha R.', rating: 4, comment: 'Balloons lasted long. The chrome shades are premium.' }
    ]
  },
  {
    id: 'balloon_arches',
    name: 'Premium Balloon Arch',
    description: '8x8 ft freestanding semi-arch or full arch balloon structure. Ideal for birthdays, store openings, and baby showers.',
    price: 2499,
    availability: true,
    rating: 4.7,
    category: 'Balloons',
    image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Vikram D.', rating: 5, comment: 'The team assembled it in 30 mins. Looked spectacular.' }
    ]
  },
  {
    id: 'flower_decorations',
    name: 'Flower Decorations',
    description: 'Fresh marigold and jasmine garlands (100 pieces). Hand-picked fresh blossoms for traditional home functions.',
    price: 5999,
    availability: true,
    rating: 4.8,
    category: 'Floral',
    image: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Gita P.', rating: 5, comment: 'Very fresh flowers and smelled wonderful.' }
    ]
  },
  {
    id: 'artificial_flowers',
    name: 'Artificial Flowers Arch',
    description: 'Premium silk flower backdrop frame (Rose, Hydrangea, and Eucalyptus leaves blend). Perfect for photobooths and stage surrounds.',
    price: 2999,
    availability: true,
    rating: 4.5,
    category: 'Floral',
    image: 'https://images.unsplash.com/photo-1546842931-886c185b4c8c?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Kunal G.', rating: 4, comment: 'Looks very realistic in photos. Recommended!' }
    ]
  },
  {
    id: 'wedding_stage',
    name: 'Wedding Stage',
    description: 'Grand 20x10 ft elevated stage design. Includes premium draping, floral columns, spotlight fixtures, and Royal sofa placement.',
    price: 24999,
    availability: true,
    rating: 5.0,
    category: 'Stages',
    image: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Rohan S.', rating: 5, comment: 'Simply breathtaking. Transformed the entire venue!' }
    ]
  },
  {
    id: 'reception_stage',
    name: 'Reception Stage',
    description: 'Modern minimalist geometric stage panels with pastel floral styling and warm white focus LEDs.',
    price: 18999,
    availability: true,
    rating: 4.7,
    category: 'Stages',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=400&q=80',
    reviews: []
  },
  {
    id: 'chairs',
    name: 'Chairs (Set of 10)',
    description: 'Comfortable banquet chairs with premium velvet seat covers and golden satin bows.',
    price: 999,
    availability: true,
    rating: 4.3,
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=400&q=80',
    reviews: []
  },
  {
    id: 'tables',
    name: 'Tables (Set of 2)',
    description: 'Round dinner tables (5 ft diameter) with royal white table cloths and matching golden runner overlays.',
    price: 1499,
    availability: true,
    rating: 4.4,
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1532372320978-9b4d7a92b24d?auto=format&fit=crop&w=400&q=80',
    reviews: []
  },
  {
    id: 'sofa_sets',
    name: 'Sofa Sets',
    description: 'Royal Maharaja high-back sofa set (3-seater + 2 armchairs). Golden wood carving with cream velvet cushions.',
    price: 4999,
    availability: true,
    rating: 4.9,
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Deepa T.', rating: 5, comment: 'Super comfortable and made us feel like royalty!' }
    ]
  },
  {
    id: 'canopies',
    name: 'Canopies',
    description: 'Outdoor garden canopy tents (10x10 ft) with flowing sheer side curtains. Great for Haldi or outdoor buffets.',
    price: 3499,
    availability: true,
    rating: 4.5,
    category: 'Tents & Canopies',
    image: 'https://images.unsplash.com/photo-1504198453319-5ce911bafcde?auto=format&fit=crop&w=400&q=80',
    reviews: []
  },
  {
    id: 'backdrops',
    name: 'Backdrops',
    description: 'Custom sequin backdrop panels (8x8 ft) in Silver, Rose Gold, or Emerald green. Reflects lights beautifully.',
    price: 1999,
    availability: true,
    rating: 4.6,
    category: 'Backdrops',
    image: 'https://images.unsplash.com/photo-1502224562085-639556652f33?auto=format&fit=crop&w=400&q=80',
    reviews: []
  },
  {
    id: 'photo_booth',
    name: 'Photo Booth Props & Frame',
    description: 'Interactive ring frame with floral corners, custom neon sign rentals, and fun cardboard hand props.',
    price: 4499,
    availability: true,
    rating: 4.8,
    category: 'Entertainment',
    image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Jatin N.', rating: 5, comment: 'All the guests loved taking photos here.' }
    ]
  },
  {
    id: 'entrance_arch',
    name: 'Entrance Arch',
    description: 'Grand gateway arch decorated with dense flowers and warm spotlight towers for welcoming guests.',
    price: 7999,
    availability: true,
    rating: 4.9,
    category: 'Floral',
    image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=400&q=80',
    reviews: []
  },
  {
    id: 'red_carpet',
    name: 'Red Carpet',
    description: 'Premium plush VIP red carpet (50 ft length, 5 ft width) with brass stanchions and red velvet ropes.',
    price: 1200,
    availability: true,
    rating: 4.7,
    category: 'Decoratives',
    image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=400&q=80',
    reviews: []
  },
  {
    id: 'sound_system',
    name: 'Sound System',
    description: 'Professional JBL sound system (2 top speakers, 1 active subwoofer, 2 wireless mics, and Bluetooth mixer).',
    price: 8999,
    availability: true,
    rating: 4.7,
    category: 'AV & Sound',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80',
    reviews: []
  },
  {
    id: 'dj_setup',
    name: 'DJ Setup',
    description: 'Complete Pioneer DJ controller console, 4 wash moving-heads, dynamic truss, and sound operator.',
    price: 14999,
    availability: true,
    rating: 4.8,
    category: 'AV & Sound',
    image: 'https://images.unsplash.com/photo-1516873240891-4bf014598ab4?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Karan A.', rating: 5, comment: 'DJ was super. Played awesome Bollywood numbers!' }
    ]
  },
  {
    id: 'projector',
    name: 'Projector',
    description: 'High-definition 4000 lumens projector with a 120-inch tripod screen for wedding videos or presentations.',
    price: 3499,
    availability: true,
    rating: 4.4,
    category: 'AV & Sound',
    image: 'https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=400&q=80',
    reviews: []
  },
  {
    id: 'fog_machine',
    name: 'Fog Machine',
    description: 'Dry ice heavy smoke/fog machine. Emits clouds of low-lying fog, perfect for stage entry and couple dance.',
    price: 2500,
    availability: true,
    rating: 4.9,
    category: 'Special Effects',
    image: 'https://images.unsplash.com/photo-1481162854517-d9e353af153d?auto=format&fit=crop&w=400&q=80',
    reviews: [
      { user: 'Sanya P.', rating: 5, comment: 'Made the first dance look like we were floating on clouds!' }
    ]
  }
];

// Helper to manage storage keys dynamically
const KEY_PREFIX = 'vibecraft_';

const getLocalData = (key, defaultVal = []) => {
  const data = localStorage.getItem(KEY_PREFIX + key);
  return data ? JSON.parse(data) : defaultVal;
};

const saveLocalData = (key, data) => {
  localStorage.setItem(KEY_PREFIX + key, JSON.stringify(data));
};

export const dbService = {
  // Cart Methods
  getCart: async (userId) => {
    if (isDemoMode) {
      return getLocalData(`cart_${userId}`);
    } else {
      const q = query(collection(db, 'cart'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() }));
    }
  },

  addToCart: async (userId, item, quantity, date, time) => {
    const newItem = {
      userId,
      itemId: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity,
      date,
      time,
      addedAt: new Date().toISOString()
    };

    if (isDemoMode) {
      const cart = getLocalData(`cart_${userId}`);
      // If item with same date exists, merge quantity
      const existingIdx = cart.findIndex(c => c.itemId === item.id && c.date === date);
      if (existingIdx > -1) {
        cart[existingIdx].quantity += quantity;
      } else {
        newItem.docId = `cart_itm_${Date.now()}`;
        cart.push(newItem);
      }
      saveLocalData(`cart_${userId}`, cart);
      return true;
    } else {
      await addDoc(collection(db, 'cart'), newItem);
      return true;
    }
  },

  updateCartQuantity: async (userId, docId, quantity) => {
    if (isDemoMode) {
      const cart = getLocalData(`cart_${userId}`);
      const idx = cart.findIndex(c => c.docId === docId);
      if (idx > -1) {
        cart[idx].quantity = quantity;
        saveLocalData(`cart_${userId}`, cart);
      }
      return true;
    } else {
      const docRef = doc(db, 'cart', docId);
      await updateDoc(docRef, { quantity });
      return true;
    }
  },

  removeFromCart: async (userId, docId) => {
    if (isDemoMode) {
      let cart = getLocalData(`cart_${userId}`);
      cart = cart.filter(c => c.docId !== docId);
      saveLocalData(`cart_${userId}`, cart);
      return true;
    } else {
      const docRef = doc(db, 'cart', docId);
      await deleteDoc(docRef);
      return true;
    }
  },

  clearCart: async (userId) => {
    if (isDemoMode) {
      saveLocalData(`cart_${userId}`, []);
      return true;
    } else {
      // In Firestore we query and delete all docs
      const q = query(collection(db, 'cart'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      const batchPromises = querySnapshot.docs.map(d => deleteDoc(doc(db, 'cart', d.id)));
      await Promise.all(batchPromises);
      return true;
    }
  },

  // Wishlist Methods
  getWishlist: async (userId) => {
    if (isDemoMode) {
      return getLocalData(`wishlist_${userId}`);
    } else {
      const q = query(collection(db, 'wishlist'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data().itemId);
    }
  },

  toggleWishlist: async (userId, itemId) => {
    if (isDemoMode) {
      const wishlist = getLocalData(`wishlist_${userId}`);
      const idx = wishlist.indexOf(itemId);
      if (idx > -1) {
        wishlist.splice(idx, 1);
      } else {
        wishlist.push(itemId);
      }
      saveLocalData(`wishlist_${userId}`, wishlist);
      return wishlist;
    } else {
      const q = query(collection(db, 'wishlist'), where('userId', '==', userId), where('itemId', '==', itemId));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        // Delete existing doc
        await deleteDoc(doc(db, 'wishlist', snapshot.docs[0].id));
      } else {
        // Add new doc
        await addDoc(collection(db, 'wishlist'), { userId, itemId });
      }
      // Re-fetch
      return dbService.getWishlist(userId);
    }
  },

  // Booking Methods
  getBookings: async (userId) => {
    if (isDemoMode) {
      return getLocalData(`bookings_${userId}`).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      const q = query(collection(db, 'bookings'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs
        .map(doc => ({ bookingId: doc.id, ...doc.data() }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  },

  addBooking: async (userId, bookingData) => {
    const newBooking = {
      userId,
      ...bookingData,
      status: 'Confirmed', // Initial status
      createdAt: new Date().toISOString()
    };

    if (isDemoMode) {
      const bookings = getLocalData(`bookings_${userId}`);
      newBooking.bookingId = `booking_${Date.now()}`;
      bookings.push(newBooking);
      saveLocalData(`bookings_${userId}`, bookings);
      
      // Auto-trigger confirmation notification
      dbService.addNotification(userId, {
        title: 'Booking Confirmed!',
        body: `Your decor order for ${bookingData.items.length} items is confirmed for ${bookingData.deliveryDate}. Total: ₹${bookingData.totalPrice}.`,
        type: 'confirmation'
      });

      return newBooking.bookingId;
    } else {
      const docRef = await addDoc(collection(db, 'bookings'), newBooking);
      
      // Trigger notification
      await addDoc(collection(db, 'notifications'), {
        userId,
        title: 'Booking Confirmed!',
        body: `Your decor order for ${bookingData.items.length} items is confirmed for ${bookingData.deliveryDate}. Total: ₹${bookingData.totalPrice}.`,
        type: 'confirmation',
        createdAt: new Date().toISOString(),
        read: false
      });

      return docRef.id;
    }
  },

  cancelBooking: async (userId, bookingId) => {
    if (isDemoMode) {
      const bookings = getLocalData(`bookings_${userId}`);
      const idx = bookings.findIndex(b => b.bookingId === bookingId);
      if (idx > -1) {
        bookings[idx].status = 'Cancelled';
        saveLocalData(`bookings_${userId}`, bookings);
        
        dbService.addNotification(userId, {
          title: 'Booking Cancelled',
          body: `Your booking ID ${bookingId} has been successfully cancelled. Refund in ₹ has been initiated.`,
          type: 'cancellation'
        });
      }
      return true;
    } else {
      const docRef = doc(db, 'bookings', bookingId);
      await updateDoc(docRef, { status: 'Cancelled' });
      
      await addDoc(collection(db, 'notifications'), {
        userId,
        title: 'Booking Cancelled',
        body: `Your booking ID ${bookingId} has been successfully cancelled. Refund in ₹ has been initiated.`,
        type: 'cancellation',
        createdAt: new Date().toISOString(),
        read: false
      });

      return true;
    }
  },

  // Address Book Methods
  getAddresses: async (userId) => {
    if (isDemoMode) {
      const defaultAddrs = [
        { id: 'addr_1', label: 'Home', address: 'Flat 403, Cyber Heights, Gachibowli, Hyderabad, Telangana - 500032' },
        { id: 'addr_2', label: 'Office', address: 'Google Signature Towers, Sector 15, Gurugram, Haryana - 122001' }
      ];
      return getLocalData(`addresses_${userId}`, defaultAddrs);
    } else {
      const q = query(collection(db, 'addresses'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  },

  addAddress: async (userId, addressData) => {
    if (isDemoMode) {
      const addresses = dbService.getAddresses(userId);
      const newAddr = { id: `addr_${Date.now()}`, ...addressData };
      const updated = [...(await addresses), newAddr];
      saveLocalData(`addresses_${userId}`, updated);
      return newAddr;
    } else {
      const docRef = await addDoc(collection(db, 'addresses'), { userId, ...addressData });
      return { id: docRef.id, ...addressData };
    }
  },

  deleteAddress: async (userId, addressId) => {
    if (isDemoMode) {
      let addresses = getLocalData(`addresses_${userId}`);
      addresses = addresses.filter(a => a.id !== addressId);
      saveLocalData(`addresses_${userId}`, addresses);
      return true;
    } else {
      await deleteDoc(doc(db, 'addresses', addressId));
      return true;
    }
  },

  // Notifications
  getNotifications: async (userId) => {
    if (isDemoMode) {
      const defaultPromos = [
        { id: 'notif_1', title: 'Festive Offer! 🪔', body: 'Get 15% off on all Temple Festival & Diwali setups. Use code DIWALI15.', type: 'offer', createdAt: new Date().toISOString(), read: false },
        { id: 'notif_2', title: 'Welcome to VibeCraft!', body: 'Thank you for signing up. Enjoy free delivery on your first booking.', type: 'reminder', createdAt: new Date().toISOString(), read: false }
      ];
      return getLocalData(`notifications_${userId}`, defaultPromos);
    } else {
      const q = query(collection(db, 'notifications'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  },

  addNotification: async (userId, notif) => {
    const newNotif = {
      ...notif,
      id: `notif_${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false
    };

    if (isDemoMode) {
      const notifications = getLocalData(`notifications_${userId}`);
      notifications.unshift(newNotif);
      saveLocalData(`notifications_${userId}`, notifications);
      return true;
    } else {
      await addDoc(collection(db, 'notifications'), { userId, ...newNotif });
      return true;
    }
  },

  // User Profile Methods
  getUserProfile: async (userId) => {
    if (isDemoMode) {
      return getLocalData(`profile_${userId}`, {
        name: 'Guest User',
        phone: '+91 98765 43210',
        location: 'Hyderabad, India',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
      });
    } else {
      const q = query(collection(db, 'userProfile'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        return querySnapshot.docs[0].data();
      }
      return {
        name: 'Firebase User',
        phone: '',
        location: 'Bengaluru, India',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
      };
    }
  },

  updateUserProfile: async (userId, profileData) => {
    if (isDemoMode) {
      saveLocalData(`profile_${userId}`, profileData);
      return true;
    } else {
      const q = query(collection(db, 'userProfile'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        await updateDoc(doc(db, 'userProfile', querySnapshot.docs[0].id), profileData);
      } else {
        await setDoc(doc(collection(db, 'userProfile')), { userId, ...profileData });
      }
      return true;
    }
  }
};
