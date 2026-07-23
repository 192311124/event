import React, { useState } from 'react';
import { EVENT_CATEGORIES, RENTAL_ITEMS } from '../services/dbService';

export default function Home({ currentLoc, onNavigate, onSearch, addToast }) {
  const [searchVal, setSearchVal] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchVal.trim()) return;
    onSearch(searchVal);
    onNavigate('items', { query: searchVal });
  };

  // Select top 6 categories for quick access on home dashboard
  const quickCategories = EVENT_CATEGORIES.slice(0, 6);

  // Select top 3 rating items to display as trending rentals
  const trendingItems = RENTAL_ITEMS.slice(0, 3);

  return (
    <div style={styles.container} className="animate-fade-in">
      {/* Header Bar */}
      <div style={styles.header}>
        <div>
          <span style={styles.locationTag} onClick={() => onNavigate('location')}>
            📍 Deliver to: <strong style={styles.locationLink}>{currentLoc || 'Hyderabad'}</strong> ▾
          </span>
          <h1 style={styles.welcomeText}>VibeCraft Rentals</h1>
        </div>
        <div style={styles.actions}>
          <div style={styles.iconBtn} onClick={() => onNavigate('notifications')}>
            🔔
          </div>
          <div style={styles.iconBtn} onClick={() => onNavigate('profile')}>
            👤
          </div>
        </div>
      </div>

      {/* Hero Banner Swiper */}
      <div style={styles.heroCard} className="glass-panel">
        <div style={styles.heroText}>
          <span style={styles.promoBadge}>LIMITED FESTIVAL OFFER 🪔</span>
          <h2 style={styles.heroTitle}>Grand Wedding & Haldi Setups</h2>
          <p style={styles.heroDesc}>Book premium setups with 100% free delivery, layout setup, and post-event cleanup. Prices starting from ₹2,499!</p>
          <button className="btn btn-primary" onClick={() => onNavigate('categories')}>
            Explore Themes
          </button>
        </div>
        <div style={styles.heroImageContainer}>
          <img 
            src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=500&q=80" 
            alt="Festival decor"
            style={styles.heroImage}
          />
        </div>
      </div>

      {/* Search & Filters Bar */}
      <form onSubmit={handleSearchSubmit} style={styles.searchBar}>
        <input 
          type="text" 
          placeholder="Search for stage, LED lights, balloons, sound systems..." 
          style={styles.searchInput}
          value={searchVal}
          onChange={e => setSearchVal(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" style={styles.searchBtn}>
          Search
        </button>
      </form>

      {/* Category Icons Selector */}
      <div style={styles.sectionHeader}>
        <h3 style={styles.sectionTitle}>Event Decoration Categories</h3>
        <span style={styles.viewAll} onClick={() => onNavigate('categories')}>View All 30 Categories ➔</span>
      </div>
      <div style={styles.categoriesRow}>
        {quickCategories.map((cat, idx) => (
          <div 
            key={idx} 
            style={styles.catCard} 
            className="glass-panel"
            onClick={() => onNavigate('category-details', { catId: cat.id })}
          >
            <span style={styles.catIcon}>{cat.icon}</span>
            <div style={styles.catName}>{cat.name}</div>
          </div>
        ))}
      </div>

      {/* AI Recommendation Shortcut Banner */}
      <div style={styles.aiBanner} className="glass-panel" onClick={() => onNavigate('recommend')}>
        <div style={styles.aiLeft}>
          <span style={styles.aiBadge}>AI DECOR ENGINE ✨</span>
          <h3>Analyze Venue & Suggest Themes</h3>
          <p>Upload a photo of your venue/space. Our AI will analyze the color palette and recommend matching event setups and items!</p>
        </div>
        <div style={styles.aiRight}>
          <span style={styles.uploadIcon}>📸</span>
          <span style={styles.uploadText}>Upload Image</span>
        </div>
      </div>

      {/* Trending Items Grid */}
      <div style={styles.sectionHeader}>
        <h3 style={styles.sectionTitle}>Trending Decoration Rentals</h3>
        <span style={styles.viewAll} onClick={() => onNavigate('items')}>View All 20 Items ➔</span>
      </div>
      <div style={styles.itemsGrid}>
        {trendingItems.map((item, idx) => (
          <div 
            key={idx} 
            style={styles.itemCard} 
            className="glass-panel"
            onClick={() => onNavigate('item-details', { itemId: item.id })}
          >
            <div style={styles.itemImageContainer}>
              <img src={item.image} alt={item.name} style={styles.itemImage} />
              <span style={styles.ratingBadge}>★ {item.rating}</span>
            </div>
            <div style={styles.itemContent}>
              <div style={styles.itemCategory}>{item.category}</div>
              <h4 style={styles.itemName}>{item.name}</h4>
              <div style={styles.itemPriceRow}>
                <span style={styles.itemPrice}>₹{item.price} <span style={styles.priceUnit}>/ day</span></span>
                <span style={styles.availBadge}>Available</span>
              </div>
            </div>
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
    paddingBottom: '100px', // spacing for floating tabbar
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  locationTag: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    cursor: 'pointer',
  },
  locationLink: {
    color: 'var(--primary-gold)',
    textDecoration: 'underline',
  },
  welcomeText: {
    fontSize: '2rem',
    color: 'var(--text-main)',
    fontWeight: '700',
    marginTop: '4px',
  },
  actions: {
    display: 'flex',
    gap: '12px',
  },
  iconBtn: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '1.2rem',
    transition: 'var(--transition-smooth)',
  },
  heroCard: {
    padding: '28px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    marginBottom: '28px',
    overflow: 'hidden',
    flexWrap: 'wrap',
  },
  heroText: {
    flex: '1.3',
    minWidth: '280px',
  },
  promoBadge: {
    fontSize: '0.75rem',
    fontWeight: '700',
    color: '#0c0817',
    background: 'var(--primary-gold)',
    padding: '4px 8px',
    borderRadius: '4px',
    marginBottom: '12px',
    display: 'inline-block',
  },
  heroTitle: {
    fontSize: '2rem',
    color: 'var(--text-main)',
    marginBottom: '12px',
  },
  heroDesc: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    lineHeight: '1.6',
    marginBottom: '20px',
  },
  heroImageContainer: {
    flex: '1',
    minWidth: '240px',
    height: '200px',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  searchBar: {
    display: 'flex',
    gap: '12px',
    marginBottom: '32px',
    background: 'rgba(0,0,0,0.2)',
    padding: '8px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)',
  },
  searchInput: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    color: 'var(--text-main)',
    padding: '8px 16px',
    fontSize: '1rem',
    outline: 'none',
  },
  searchBtn: {
    padding: '10px 24px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  sectionTitle: {
    fontSize: '1.35rem',
    color: 'var(--text-main)',
  },
  viewAll: {
    fontSize: '0.85rem',
    color: 'var(--primary-gold)',
    cursor: 'pointer',
    fontWeight: '600',
  },
  categoriesRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '12px',
    marginBottom: '32px',
  },
  catCard: {
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  catIcon: {
    fontSize: '2rem',
    display: 'block',
    marginBottom: '8px',
  },
  catName: {
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  aiBanner: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '32px',
    cursor: 'pointer',
    border: '1px dashed var(--primary-gold)',
    background: 'linear-gradient(135deg, rgba(223, 177, 91, 0.05) 0%, rgba(226, 91, 116, 0.05) 100%)',
    flexWrap: 'wrap',
  },
  aiLeft: {
    flex: 2,
  },
  aiBadge: {
    fontSize: '0.7rem',
    fontWeight: '700',
    color: 'var(--primary-gold)',
    letterSpacing: '1px',
    marginBottom: '8px',
    display: 'inline-block',
  },
  aiRight: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    padding: '16px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '140px',
  },
  uploadIcon: {
    fontSize: '1.8rem',
    marginBottom: '4px',
  },
  uploadText: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--primary-gold)',
  },
  itemsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
  },
  itemCard: {
    overflow: 'hidden',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
  },
  itemImageContainer: {
    position: 'relative',
    height: '180px',
    width: '100%',
  },
  itemImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  ratingBadge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    background: 'rgba(0,0,0,0.7)',
    color: 'var(--primary-gold)',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.8rem',
    fontWeight: '700',
  },
  itemContent: {
    padding: '16px',
  },
  itemCategory: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    color: 'var(--primary-gold)',
    fontWeight: '600',
    letterSpacing: '1px',
    marginBottom: '4px',
  },
  itemName: {
    fontSize: '1.15rem',
    color: 'var(--text-main)',
    marginBottom: '8px',
  },
  itemPriceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: '1.05rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  priceUnit: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontWeight: '400',
  },
  availBadge: {
    fontSize: '0.75rem',
    color: '#2ed573',
    fontWeight: '600',
  }
};
