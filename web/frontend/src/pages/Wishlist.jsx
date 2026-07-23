import React from 'react';
import { RENTAL_ITEMS } from '../services/dbService';

export default function Wishlist({ wishlist, onToggleWishlist, onNavigate, addToast }) {
  // Filter catalog items that match the user's wishlist IDs
  const savedItems = RENTAL_ITEMS.filter(item => wishlist.includes(item.id));

  return (
    <div style={styles.container} className="animate-fade-in">
      <h2 style={styles.title}>My Wishlist ({savedItems.length})</h2>
      <p style={styles.subtitle}>Your saved decoration rentals and setups for upcoming celebrations</p>

      {savedItems.length > 0 ? (
        <div style={styles.grid}>
          {savedItems.map((item, idx) => (
            <div key={idx} style={styles.card} className="glass-panel">
              <div style={styles.imgContainer}>
                <img src={item.image} alt={item.name} style={styles.image} onClick={() => onNavigate('item-details', { itemId: item.id })} />
                <button style={styles.removeBtn} onClick={() => onToggleWishlist(item.id)}>
                  ❌ Remove
                </button>
                <span style={styles.categoryBadge}>{item.category}</span>
              </div>
              <div style={styles.content}>
                <h3 style={styles.name}>{item.name}</h3>
                <div style={styles.priceRow}>
                  <span style={styles.priceText}>₹{item.price} <span style={styles.unit}>/ day</span></span>
                  <span className={`badge ${item.availability ? 'badge-available' : 'badge-unavailable'}`}>
                    {item.availability ? 'Available' : 'Reserved'}
                  </span>
                </div>
                <div style={styles.actions}>
                  <button className="btn btn-primary" style={styles.actionBtn} onClick={() => onNavigate('item-details', { itemId: item.id })}>
                    Configure & Rent
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={styles.emptyContainer} className="glass-panel">
          <span style={styles.emptyIcon}>❤️</span>
          <h3>Your Wishlist is Empty</h3>
          <p>Explore the decoration catalog and tap the heart icon to save items for later reference.</p>
          <button className="btn btn-primary" onClick={() => onNavigate('items')}>
            Browse Rentals Catalog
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
    marginBottom: '32px',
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
    height: '180px',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    cursor: 'pointer',
  },
  removeBtn: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    background: 'rgba(0,0,0,0.7)',
    color: 'var(--text-main)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-sm)',
    padding: '4px 8px',
    fontSize: '0.75rem',
    cursor: 'pointer',
    fontWeight: '600',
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
  },
  content: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  name: {
    fontSize: '1.15rem',
    color: 'var(--text-main)',
    marginBottom: '8px',
  },
  priceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  priceText: {
    fontSize: '1.05rem',
    fontWeight: '700',
  },
  unit: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontWeight: '400',
  },
  actions: {
    marginTop: 'auto',
  },
  actionBtn: {
    width: '100%',
    padding: '10px',
  },
  emptyContainer: {
    textAlign: 'center',
    padding: '60px 24px',
    maxWidth: '500px',
    margin: '40px auto 0 auto',
  },
  emptyIcon: {
    fontSize: '3.5rem',
    display: 'block',
    marginBottom: '16px',
  }
};
