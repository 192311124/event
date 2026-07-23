import React, { useState } from 'react';
import { EVENT_CATEGORIES, RENTAL_ITEMS } from '../services/dbService';

// Detailed data config for the 30 Event Categories details screens
const CATEGORY_DETAILS_MAP = {
  wedding: {
    themes: ['Grand Royal Heritage (Red & Gold)', 'Pastel Garden Paradise (Blush & Mint)', 'Classic White Chandelier (Crystal Theme)'],
    budget: '₹25,000 - ₹1,50,000',
    items: ['wedding_stage', 'entrance_arch', 'red_carpet', 'sofa_sets', 'led_lights', 'flower_decorations'],
    tip: 'Book at least 3 weeks in advance. Combine with VIP red carpet for guest entry photos.'
  },
  engagement: {
    themes: ['Floral Bliss Garland Wall', 'Minimalist Ring Arch', 'Fairy Light Canopy Grid'],
    budget: '₹12,000 - ₹45,000',
    items: ['reception_stage', 'artificial_flowers', 'fairy_lights', 'backdrops', 'chairs'],
    tip: 'Perfect for intimate halls or terrace gatherings.'
  },
  birthday: {
    themes: ['Metallic Chrome Gold Archway', 'Pastel Princess Unicorn', 'Neon Gamer Arcade Grid'],
    budget: '₹2,500 - ₹15,000',
    items: ['balloon_arches', 'balloons', 'photo_booth', 'tables', 'fairy_lights'],
    tip: 'Make sure to select our premium helium balloon packs for ceiling accents.'
  },
  baby_shower: {
    themes: ['Welcome Little Prince/Princess (Blue/Pink)', 'Teddy Bear Picnic (Boho Woodland)', 'Gender Neutral Pastel Cloud'],
    budget: '₹4,000 - ₹18,000',
    items: ['balloon_arches', 'backdrops', 'canopies', 'fairy_lights', 'tables'],
    tip: 'Combine the wooden arch with our warm white LED panels for high-quality photos.'
  },
  naming_ceremony: {
    themes: ['Traditional Floral Cradle (Jhula)', 'Fresh Jasmine Garland Ring', 'Luminous Baby Name Board'],
    budget: '₹5,000 - ₹20,000',
    items: ['flower_decorations', 'canopies', 'chairs', 'led_lights', 'sofa_sets'],
    tip: 'A grand fresh flower cradle frame is the centerpiece of this event.'
  },
  housewarming: {
    themes: ['Traditional Grahapravesham (Jasmine/Marigold)', 'Sleek Mango Leaf Entrance', 'Ethnic Canopy Swings'],
    budget: '₹3,500 - ₹15,000',
    items: ['flower_decorations', 'entrance_arch', 'canopies', 'led_lights', 'chairs'],
    tip: 'Include fresh mango leaves hanging from the door frame for positive vibes.'
  },
  anniversary: {
    themes: ['Silver/Golden Jubilee Panel', 'Romantic Candlelit Canopy', 'Love Photo Timeline Frame'],
    budget: '₹6,000 - ₹25,000',
    items: ['backdrops', 'fairy_lights', 'photo_booth', 'red_carpet', 'tables'],
    tip: 'Our fairy lights canopy combined with soft background music builds an intimate vibe.'
  },
  haldi: {
    themes: ['Marigold Sunshine Shower (Yellow-Orange)', 'Ethnic Rajasthani Umbrella Canopy', 'Traditional Clay Pot Accent'],
    budget: '₹8,000 - ₹30,000',
    items: ['canopies', 'sofa_sets', 'flower_decorations', 'artificial_flowers', 'chairs'],
    tip: 'Rent the classic wooden swing or Royal Maharaja sofa for the couple seat.'
  },
  mehendi: {
    themes: ['Bohemian Canopy & Rugs', 'Vibrant Moroccan Drapes', 'Glow Fairy Light Tree Grid'],
    budget: '₹7,000 - ₹25,000',
    items: ['canopies', 'backdrops', 'fairy_lights', 'chairs', 'tables'],
    tip: 'Floor mattress layouts with heavy cushion setups work best for guests.'
  },
  reception: {
    themes: ['Luxury Chandelier Draped Panel', 'Sleek Geometric Metal Arch', 'Neon Velvet Love Theme'],
    budget: '₹18,000 - ₹80,000',
    items: ['reception_stage', 'entrance_arch', 'red_carpet', 'sofa_sets', 'led_lights'],
    tip: 'Utilize heavy fog machine triggers for the couples grand stage entry.'
  },
  bachelor_party: {
    themes: ['Retro Disco Glow', 'Premium VIP Lounge Cabana', 'Neon Light Pulse'],
    budget: '₹10,000 - ₹40,000',
    items: ['dj_setup', 'sound_system', 'led_lights', 'fog_machine', 'photo_booth'],
    tip: 'Add custom laser washes to sync directly with the DJ Sound system.'
  },
  corporate_event: {
    themes: ['Sleek Tech Matte (Blue & Grey)', 'Green Eco-Forest Walls', 'Minimalist Spotlight Presentation'],
    budget: '₹15,000 - ₹90,000',
    items: ['projector', 'sound_system', 'tables', 'chairs', 'backdrops'],
    tip: 'Make sure to coordinate with our technician on audio-visual console grids.'
  },
  office_party: {
    themes: ['Casual Friday Lounge', 'Thematic Brand Color Splash', 'Annual Milestone Celebration'],
    budget: '₹8,000 - ₹35,000',
    items: ['balloons', 'sound_system', 'photo_booth', 'led_lights', 'tables'],
    tip: 'Set up an interactive photo booth near the entrance to drive social shares!'
  },
  product_launch: {
    themes: ['Grand Unveiling Stage', 'Neon Spotlights Grid', 'Minimalist Showcase Plinth'],
    budget: '₹20,000 - ₹1,00,000',
    items: ['wedding_stage', 'projector', 'red_carpet', 'sound_system', 'led_lights'],
    tip: 'Use our special effects fog machine during the reveal moment.'
  },
  conference: {
    themes: ['Elite Forum Panel (Wood & Gold)', 'Global Digital Media Backdrop', 'Standard Corporate Row Grid'],
    budget: '₹12,000 - ₹50,000',
    items: ['projector', 'chairs', 'sound_system', 'tables', 'backdrops'],
    tip: 'We configure wireless lapel mics and backup mixing consoles.'
  },
  seminar: {
    themes: ['Academic Panel Frame', 'Warm Spotlights Lectern', 'Digital Media Interactive Screen'],
    budget: '₹6,000 - ₹25,000',
    items: ['projector', 'sound_system', 'chairs', 'tables', 'led_lights'],
    tip: 'HD projectors are calibrated for high-light seminar halls.'
  },
  farewell: {
    themes: ['Memory Chalkboard Photo Zone', 'Golden Wishes Balloon Drop', 'Retro Nostalgia String Lights'],
    budget: '₹5,000 - ₹22,000',
    items: ['photo_booth', 'fairy_lights', 'balloon_arches', 'sound_system', 'chairs'],
    tip: 'A message board panel allows students to write final goodbye notes.'
  },
  freshers_party: {
    themes: ['Vibe Electro Neon Beats', 'Glitz & Glam Red Carpet', 'Retro Rock Stage'],
    budget: '₹8,000 - ₹35,000',
    items: ['dj_setup', 'sound_system', 'led_lights', 'balloon_arches', 'photo_booth'],
    tip: 'Our pro sound setups include dynamic bass subwoofers.'
  },
  school_function: {
    themes: ['Tri-Color National Pride', 'Carnival Playful Colors', 'Bright Balloon Garden Backdrop'],
    budget: '₹10,000 - ₹45,000',
    items: ['sound_system', 'projector', 'chairs', 'balloons', 'entrance_arch'],
    tip: 'Requires early setup window; we setup school decor before assembly hours.'
  },
  college_fest: {
    themes: ['Grand Metal Concert Stage', 'Electronic DJ Laser Rave', 'Bohemian Youth Flea Hub'],
    budget: '₹30,000 - ₹2,50,000',
    items: ['dj_setup', 'sound_system', 'fog_machine', 'led_lights', 'wedding_stage'],
    tip: 'Features high-density truss scaffolding for hanging concerts rigs.'
  },
  cultural_event: {
    themes: ['Handloom Traditional Fabric Wall', 'Brass Deepam Lights Glow', 'Heritage Folk Art Stage'],
    budget: '₹12,000 - ₹50,000',
    items: ['flower_decorations', 'entrance_arch', 'chairs', 'led_lights', 'sofa_sets'],
    tip: 'Traditional brass oil lamps add natural lighting to evening events.'
  },
  music_concert: {
    themes: ['Rock Stage Truss Grid', 'Indie Acoustic Fairylights Forest', 'Electronic Beats Neon Panel'],
    budget: '₹40,000 - ₹3,00,000',
    items: ['sound_system', 'dj_setup', 'fog_machine', 'led_lights', 'backdrops'],
    tip: 'Heavy power backups required; sound technicians run tests 3 hours before start.'
  },
  dj_night: {
    themes: ['Laser Pulse Electro Dome', 'Ultra-Violet Neon Glow Rave', 'VIP Club Lounge Panels'],
    budget: '₹20,000 - ₹80,000',
    items: ['dj_setup', 'sound_system', 'fog_machine', 'led_lights', 'fairy_lights'],
    tip: 'Dry ice fog creates cloud floors suitable for laser mappings.'
  },
  fashion_show: {
    themes: ['Extended White T-Ramp', 'High-Intensity Spot Backlight', 'Minimalist Black Lounge Grid'],
    budget: '₹25,000 - ₹1,50,000',
    items: ['red_carpet', 'wedding_stage', 'led_lights', 'sound_system', 'backdrops'],
    tip: 'Continuous cool white lights ensure clothing colors reflect accurately in photos.'
  },
  exhibition: {
    themes: ['Standard White Stall Partition', 'Art Gallery Spot Track', 'VIP Reception Lounge Panel'],
    budget: '₹15,000 - ₹95,000',
    items: ['tables', 'chairs', 'led_lights', 'projector', 'backdrops'],
    tip: 'Modular panels can be resized dynamically to fit convention floor specs.'
  },
  temple_festival: {
    themes: ['Devotional Marigold Columns', 'Grand Temple Gopuram Entrance Gate', 'Brass Diya Lights Canopy'],
    budget: '₹15,000 - ₹75,000',
    items: ['flower_decorations', 'entrance_arch', 'led_lights', 'fairy_lights', 'chairs'],
    tip: 'Fresh jasmine drapes can be ordered in custom configurations.'
  },
  christmas: {
    themes: ['Santa Claus Winter Cabin', 'Snow White Balloon Avalanche', 'Fairy Starry Night Lights'],
    budget: '₹5,000 - ₹28,000',
    items: ['balloon_arches', 'fairy_lights', 'led_lights', 'backdrops', 'chairs'],
    tip: 'Features mock cotton snow beds and tall pine branch arches.'
  },
  new_year: {
    themes: ['Glitz Midnight Gold & Black', 'Laser Count Down Panels', 'Confetti Balloon Cascade'],
    budget: '₹12,000 - ₹50,000',
    items: ['dj_setup', 'sound_system', 'balloons', 'fog_machine', 'led_lights'],
    tip: 'Trigger balloon drop bags from ceiling structures at midnight.'
  },
  diwali: {
    themes: ['Ethnic Clay Diya Lighting', 'Bright Marigold Swings & Drapes', 'Royal Kolam Floor Accents'],
    budget: '₹6,000 - ₹25,000',
    items: ['flower_decorations', 'canopies', 'fairy_lights', 'led_lights', 'sofa_sets'],
    tip: 'Combine warm fairy lights with glowing brass flower bowls.'
  },
  valentines_day: {
    themes: ['Royal Velvet Rose Tunnel', 'Glow Love Neon Heart Backdrop', 'Romantic Canopy Candle Dinner'],
    budget: '₹8,000 - ₹30,000',
    items: ['artificial_flowers', 'red_carpet', 'fairy_lights', 'photo_booth', 'tables'],
    tip: 'Add premium dark red rose panels for beautiful portrait photography.'
  }
};

export default function CategoriesCatalog({ activeCatId, onNavigate, onBack }) {
  const [selectedCatId, setSelectedCatId] = useState(activeCatId || null);

  const handleSelectCategory = (catId) => {
    setSelectedCatId(catId);
  };

  const handleBackToCatalog = () => {
    setSelectedCatId(null);
    if (onBack) onBack();
  };

  // If a category ID is selected, show its SPECIFIC DETAILS VIEW (Screens 13-42)
  if (selectedCatId) {
    const category = EVENT_CATEGORIES.find(c => c.id === selectedCatId);
    const details = CATEGORY_DETAILS_MAP[selectedCatId] || CATEGORY_DETAILS_MAP.wedding;

    // Fetch details of recommended items from database static catalogue
    const recommendedItems = RENTAL_ITEMS.filter(ri => details.items.includes(ri.id));

    return (
      <div style={styles.container} className="animate-fade-in">
        <div style={styles.detailHeader}>
          <button className="btn btn-secondary" onClick={handleBackToCatalog}>
            ❮ All Categories
          </button>
          <span style={styles.budgetTag}>Est. Budget: {details.budget}</span>
        </div>

        {/* Dynamic Category Details Page (Screens 13-42) */}
        <div style={styles.detailCard} className="glass-panel">
          <div style={styles.titleRow}>
            <span style={styles.detailIcon}>{category.icon}</span>
            <div>
              <h2 style={styles.detailTitle}>{category.name} Themes</h2>
              <p style={styles.detailDesc}>{category.desc}</p>
            </div>
          </div>

          <div style={styles.sectionDivider}></div>

          {/* Theme suggestions */}
          <h3 style={styles.subHeading}>Suggested Theme Styles</h3>
          <div style={styles.themeList}>
            {details.themes.map((theme, i) => (
              <div key={i} style={styles.themeItem}>
                <span style={styles.bullet}>⭐</span>
                <div>
                  <strong style={styles.themeName}>{theme}</strong>
                  <p style={styles.themeText}>High-quality color-matched materials and custom layout matching.</p>
                </div>
              </div>
            ))}
          </div>

          <div style={styles.alertPanel}>
            💡 <strong>Expert Decorator Tip:</strong> {details.tip}
          </div>

          <div style={styles.sectionDivider}></div>

          {/* Recommended rental catalog items for this category */}
          <h3 style={styles.subHeading}>Recommended Rental Decorations</h3>
          <div style={styles.itemsGrid}>
            {recommendedItems.map((item, idx) => (
              <div 
                key={idx} 
                style={styles.miniItemCard} 
                className="glass-panel"
                onClick={() => onNavigate('item-details', { itemId: item.id })}
              >
                <img src={item.image} alt={item.name} style={styles.miniItemImg} />
                <div style={styles.miniItemContent}>
                  <div style={styles.miniItemName}>{item.name}</div>
                  <div style={styles.miniItemPrice}>₹{item.price} <span style={styles.priceUnit}>/ day</span></div>
                  <span style={styles.viewLink}>View Details ➔</span>
                </div>
              </div>
            ))}
          </div>

          <div style={styles.actionsFooter}>
            <button 
              className="btn btn-primary" 
              style={styles.fullWidth}
              onClick={() => onNavigate('items')}
            >
              Browse Full Catalog & Customize Order
            </button>
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 12: General Categories grid catalogue view
  return (
    <div style={styles.container} className="animate-fade-in">
      <h2 style={styles.title}>Event Decoration Catalog</h2>
      <p style={styles.subtitle}>Select from our 30 specialized event categories to explore themed decoration ideas and rental recommendations</p>

      <div style={styles.grid}>
        {EVENT_CATEGORIES.map((cat, idx) => (
          <div 
            key={idx} 
            style={styles.catCard} 
            className="glass-panel"
            onClick={() => handleSelectCategory(cat.id)}
          >
            <span style={styles.catIcon}>{cat.icon}</span>
            <h3 style={styles.catName}>{cat.name}</h3>
            <p style={styles.catDesc}>{cat.desc.substring(0, 48)}...</p>
            <span style={styles.exploreLink}>Explore Setup ➔</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '24px',
    maxWidth: '1200px',
    margin: '0 auto',
    paddingBottom: '100px',
  },
  title: {
    fontSize: '2rem',
    color: 'var(--text-main)',
    textAlign: 'center',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    maxWidth: '700px',
    margin: '0 auto 32px auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '20px',
  },
  catCard: {
    padding: '24px',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    transition: 'var(--transition-smooth)',
  },
  catIcon: {
    fontSize: '2.5rem',
    marginBottom: '16px',
  },
  catName: {
    fontSize: '1.25rem',
    color: 'var(--text-main)',
    marginBottom: '8px',
  },
  catDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: '1.5',
    flex: 1,
    marginBottom: '16px',
  },
  exploreLink: {
    fontSize: '0.85rem',
    color: 'var(--primary-gold)',
    fontWeight: '600',
  },
  detailHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  budgetTag: {
    fontSize: '1rem',
    fontWeight: '700',
    color: 'var(--primary-gold)',
    background: 'rgba(223,177,91,0.1)',
    padding: '8px 16px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
  },
  detailCard: {
    padding: '32px',
    borderRadius: 'var(--radius-lg)',
  },
  titleRow: {
    display: 'flex',
    gap: '20px',
    alignItems: 'flex-start',
  },
  detailIcon: {
    fontSize: '3.5rem',
    background: 'rgba(255,255,255,0.05)',
    padding: '12px',
    borderRadius: 'var(--radius-md)',
  },
  detailTitle: {
    fontSize: '2.2rem',
    color: 'var(--text-main)',
    marginBottom: '8px',
  },
  detailDesc: {
    fontSize: '1rem',
    color: 'var(--text-muted)',
    lineHeight: '1.6',
  },
  sectionDivider: {
    height: '1px',
    background: 'var(--border-color)',
    margin: '28px 0',
  },
  subHeading: {
    fontSize: '1.3rem',
    color: 'var(--text-main)',
    marginBottom: '16px',
  },
  themeList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '24px',
  },
  themeItem: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start',
  },
  bullet: {
    color: 'var(--primary-gold)',
    fontSize: '1rem',
  },
  themeName: {
    fontSize: '1rem',
    color: 'var(--text-main)',
  },
  themeText: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  alertPanel: {
    background: 'rgba(223, 177, 91, 0.05)',
    borderLeft: '4px solid var(--primary-gold)',
    padding: '16px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9rem',
    color: 'var(--text-main)',
    lineHeight: '1.5',
  },
  itemsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
    marginBottom: '32px',
  },
  miniItemCard: {
    display: 'flex',
    overflow: 'hidden',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
  },
  miniItemImg: {
    width: '100px',
    height: '100px',
    objectFit: 'cover',
  },
  miniItemContent: {
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    flex: 1,
  },
  miniItemName: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: 'var(--text-main)',
    marginBottom: '4px',
  },
  miniItemPrice: {
    fontSize: '0.85rem',
    color: 'var(--text-gold)',
    marginBottom: '4px',
  },
  priceUnit: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
  },
  viewLink: {
    fontSize: '0.75rem',
    color: 'var(--primary-gold)',
    fontWeight: '600',
  },
  actionsFooter: {
    display: 'flex',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
    padding: '14px',
  }
};
