import React, { useState, useEffect } from 'react';
import { RENTAL_ITEMS } from '../services/dbService';

const CATEGORIES_LIST = [
  'All',
  'Lighting',
  'Balloons',
  'Floral',
  'Stages',
  'Furniture',
  'Tents & Canopies',
  'Backdrops',
  'Entertainment',
  'AV & Sound',
  'Special Effects',
  'Decoratives'
];

export default function ItemsCatalog({ 
  searchQuery, 
  onNavigate, 
  wishlist, 
  onToggleWishlist, 
  addToast 
}) {
  // Search & Filter State variables
  const [searchVal, setSearchVal] = useState(searchQuery || '');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(30000);
  const [minRating, setMinRating] = useState(0);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState('none'); // 'none', 'price_asc', 'price_desc', 'rating'

  useEffect(() => {
    if (searchQuery !== undefined) {
      setSearchVal(searchQuery);
    }
  }, [searchQuery]);

  // Handle clear filter values
  const handleClearFilters = () => {
    setSearchVal('');
    setSelectedCategory('All');
    setMaxPrice(30000);
    setMinRating(0);
    setOnlyAvailable(false);
    setSortBy('none');
    addToast('Filters cleared', 'success');
  };

  // Filter Catalog Data
  let filteredItems = RENTAL_ITEMS.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchVal.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchVal.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesPrice = item.price <= maxPrice;
    const matchesRating = item.rating >= minRating;
    const matchesAvailability = !onlyAvailable || item.availability;

    return matchesSearch && matchesCategory && matchesPrice && matchesRating && matchesAvailability;
  });

  // Sort Filtered Results
  if (sortBy === 'price_asc') {
    filteredItems.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price_desc') {
    filteredItems.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    filteredItems.sort((a, b) => b.rating - a.rating);
  }

  return (
    <div style={styles.container} className="animate-fade-in">
      <h2 style={styles.title}>Decoration Rental Catalog</h2>
      <p style={styles.subtitle}>Explore our collection of 20+ professional stage decors, setups, audio systems, and lights</p>

      {/* Advanced Filters Panel (Screen 44) */}
      <div style={styles.filterSection} className="glass-panel">
        <h3 style={styles.filterTitle}>🔍 Search & Advanced Filters</h3>
        
        <div style={styles.filterGrid}>
          {/* Text Search */}
          <div className="form-group" style={styles.gridFull}>
            <label className="form-label">Search Rental Items</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search for lights, flowers, arches..." 
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
            />
          </div>

          {/* Category Dropdown */}
          <div className="form-group">
            <label className="form-label">Event category</label>
            <select 
              className="form-input" 
              value={selectedCategory} 
              onChange={e => setSelectedCategory(e.target.value)}
              style={styles.selectInput}
            >
              {CATEGORIES_LIST.map((cat, idx) => (
                <option key={idx} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Sort selection */}
          <div className="form-group">
            <label className="form-label">Sort By</label>
            <select 
              className="form-input" 
              value={sortBy} 
              onChange={e => setSortBy(e.target.value)}
              style={styles.selectInput}
            >
              <option value="none">Default Match</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated Stars</option>
            </select>
          </div>

          {/* Price Range Slider */}
          <div className="form-group" style={styles.gridFull}>
            <div style={styles.sliderLabelRow}>
              <label className="form-label">Max Rental Price: <strong>₹{maxPrice}</strong></label>
              <span style={styles.priceCap}>Max ₹30,000</span>
            </div>
            <input 
              type="range" 
              min="200" 
              max="30000" 
              step="100"
              value={maxPrice} 
              onChange={e => setMaxPrice(Number(e.target.value))}
              style={styles.sliderInput}
            />
          </div>

          {/* Stars selection */}
          <div className="form-group">
            <label className="form-label">Min Rating Stars</label>
            <div style={styles.starsRow}>
              {[0, 3, 4, 5].map((stars) => (
                <button
                  key={stars}
                  type="button"
                  style={{
                    ...styles.starBtn,
                    ...(minRating === stars ? styles.activeStarBtn : {})
                  }}
                  onClick={() => setMinRating(stars)}
                >
                  {stars === 0 ? 'All' : `${stars}★+`}
                </button>
              ))}
            </div>
          </div>

          {/* Availability checkbox */}
          <div className="form-group" style={styles.checkboxGroup}>
            <label style={styles.checkboxLabel}>
              <input 
                type="checkbox" 
                checked={onlyAvailable}
                onChange={e => setOnlyAvailable(e.target.checked)}
                style={styles.checkbox}
              />
              Show Only Available Items
            </label>
          </div>
        </div>

        <div style={styles.filterActions}>
          <button className="btn btn-secondary" onClick={handleClearFilters}>
            Reset Filters
          </button>
          <span style={styles.matchesCount}>Showing {filteredItems.length} matching rentals</span>
        </div>
      </div>

      {/* Screen 43: Items List Grid */}
      <div style={styles.grid}>
        {filteredItems.map((item, idx) => {
          const isFavorited = wishlist.includes(item.id);
          return (
            <div 
              key={idx} 
              style={styles.card} 
              className="glass-panel"
            >
              <div style={styles.imgContainer}>
                <img 
                  src={item.image} 
                  alt={item.name} 
                  style={styles.image}
                  onClick={() => onNavigate('item-details', { itemId: item.id })}
                />
                
                {/* Wishlist toggle badge */}
                <button 
                  style={{
                    ...styles.favBtn,
                    ...(isFavorited ? styles.activeFavBtn : {})
                  }}
                  onClick={() => onToggleWishlist(item.id)}
                >
                  {isFavorited ? '❤️' : '🤍'}
                </button>

                <span style={styles.ratingBadge}>★ {item.rating}</span>
                <span style={styles.categoryBadge}>{item.category}</span>
              </div>

              <div 
                style={styles.content}
                onClick={() => onNavigate('item-details', { itemId: item.id })}
              >
                <h3 style={styles.name}>{item.name}</h3>
                <p style={styles.description}>{item.description.substring(0, 72)}...</p>
                
                <div style={styles.footerRow}>
                  <div style={styles.priceText}>
                    ₹{item.price} <span style={styles.priceUnit}>/ day</span>
                  </div>
                  <span className={`badge ${item.availability ? 'badge-available' : 'badge-unavailable'}`}>
                    {item.availability ? 'Available' : 'Reserved'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div style={styles.noResults}>
          <span style={styles.noResultsIcon}>🔍</span>
          <h3>No Decoration Items Match Your Filters</h3>
          <p>Try reducing your rating limit, clearing the text search, or setting the price range slider higher.</p>
          <button className="btn btn-primary" onClick={handleClearFilters}>
            Clear All Search Filters
          </button>
        </div>
      )}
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
  filterSection: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    marginBottom: '32px',
  },
  filterTitle: {
    fontSize: '1.25rem',
    color: 'var(--text-main)',
    marginBottom: '20px',
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px',
  },
  gridFull: {
    gridColumn: '1 / -1',
  },
  selectInput: {
    paddingRight: '30px',
    cursor: 'pointer',
    background: '#131024',
  },
  sliderLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  priceCap: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  sliderInput: {
    width: '100%',
    accentColor: 'var(--primary-gold)',
    background: 'rgba(255,255,255,0.1)',
    height: '4px',
    borderRadius: '2px',
    cursor: 'pointer',
  },
  starsRow: {
    display: 'flex',
    gap: '8px',
  },
  starBtn: {
    flex: 1,
    padding: '8px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'var(--transition-smooth)',
  },
  activeStarBtn: {
    background: 'var(--primary-gold)',
    color: '#0c0817',
    borderColor: 'var(--primary-gold)',
  },
  checkboxGroup: {
    justifyContent: 'center',
  },
  checkboxLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    color: 'var(--text-main)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    height: '100%',
  },
  checkbox: {
    accentColor: 'var(--primary-gold)',
    width: '18px',
    height: '18px',
    cursor: 'pointer',
  },
  filterActions: {
    marginTop: '24px',
    paddingTop: '20px',
    borderTop: '1px solid var(--border-color)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  matchesCount: {
    fontSize: '0.9rem',
    color: 'var(--text-gold)',
    fontWeight: '600',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  card: {
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  imgContainer: {
    position: 'relative',
    height: '200px',
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    cursor: 'pointer',
  },
  favBtn: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'rgba(0, 0, 0, 0.65)',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.1rem',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  activeFavBtn: {
    background: 'rgba(226, 91, 116, 0.2)',
    border: '1px solid var(--accent-blush)',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: '12px',
    left: '12px',
    background: 'rgba(0,0,0,0.7)',
    color: 'var(--primary-gold)',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.8rem',
    fontWeight: '700',
  },
  categoryBadge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    background: 'rgba(0,0,0,0.7)',
    color: 'var(--text-main)',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  content: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    cursor: 'pointer',
  },
  name: {
    fontSize: '1.2rem',
    color: 'var(--text-main)',
    marginBottom: '8px',
  },
  description: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: '1.5',
    marginBottom: '16px',
    flex: 1,
  },
  footerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  priceText: {
    fontSize: '1.15rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  priceUnit: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontWeight: '400',
  },
  noResults: {
    textAlign: 'center',
    padding: '48px 24px',
    background: 'rgba(0,0,0,0.1)',
    borderRadius: 'var(--radius-lg)',
    border: '1px dashed var(--border-color)',
  },
  noResultsIcon: {
    fontSize: '3rem',
    display: 'block',
    marginBottom: '16px',
  }
};
