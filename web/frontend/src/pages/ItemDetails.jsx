import React, { useState } from 'react';
import { RENTAL_ITEMS, dbService } from '../services/dbService';

export default function ItemDetails({ itemId, userId, onNavigate, wishlist, onToggleWishlist, addToast }) {
  const item = RENTAL_ITEMS.find(ri => ri.id === itemId);

  // Cart Booking Parameters
  const [quantity, setQuantity] = useState(1);
  const [rentalDate, setRentalDate] = useState('');
  const [rentalTime, setRentalTime] = useState('10:00 AM');
  const [submitting, setSubmitting] = useState(false);
  const [newReviewUser, setNewReviewUser] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [localReviews, setLocalReviews] = useState(item ? (item.reviews || []) : []);

  if (!item) {
    return (
      <div style={styles.errorContainer}>
        <h3>Item Not Found</h3>
        <button className="btn btn-primary" onClick={() => onNavigate('items')}>
          Back to Catalog
        </button>
      </div>
    );
  }

  const isFavorited = wishlist.includes(item.id);

  // Time slot list for rental deliveries
  const TIME_SLOTS = [
    '08:00 AM - 11:00 AM',
    '11:00 AM - 02:00 PM',
    '02:00 PM - 05:00 PM',
    '05:00 PM - 08:00 PM'
  ];

  const handleAddQuantity = () => setQuantity(q => q + 1);
  const handleRemoveQuantity = () => setQuantity(q => (q > 1 ? q - 1 : 1));

  const handleAddToCartSubmit = async (e) => {
    e.preventDefault();
    if (!userId) {
      addToast('Please sign in to rent items.', 'error');
      onNavigate('auth', { initialMode: 'signin' });
      return;
    }
    if (!rentalDate) {
      addToast('Please select a Rental Date.', 'error');
      return;
    }
    if (!rentalTime) {
      addToast('Please select a Delivery Time Slot.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await dbService.addToCart(userId, item, quantity, rentalDate, rentalTime);
      addToast(`${item.name} added to cart!`, 'success');
      onNavigate('cart');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newReviewUser || !newReviewComment) {
      addToast('Please enter your name and review comment.', 'error');
      return;
    }
    const newRev = {
      user: newReviewUser,
      rating: Number(newReviewRating),
      comment: newReviewComment
    };
    setLocalReviews(prev => [newRev, ...prev]);
    setNewReviewUser('');
    setNewReviewComment('');
    addToast('Review submitted successfully!', 'success');
  };

  return (
    <div style={styles.container} className="animate-fade-in">
      {/* Back navigation */}
      <div style={styles.header}>
        <button className="btn btn-secondary" onClick={() => onNavigate('items')}>
          ❮ Back to Catalog
        </button>
        <button 
          style={{
            ...styles.favBtn,
            ...(isFavorited ? styles.activeFavBtn : {})
          }}
          onClick={() => onToggleWishlist(item.id)}
        >
          {isFavorited ? 'Saved in Wishlist ❤️' : 'Save to Wishlist 🤍'}
        </button>
      </div>

      <div style={styles.contentGrid}>
        {/* Left Side: Image Catalog */}
        <div style={styles.imageColumn}>
          <div style={styles.imgCard} className="glass-panel">
            <img src={item.image} alt={item.name} style={styles.mainImg} />
            <span style={styles.ratingBadge}>★ {item.rating} Rating</span>
          </div>

          {/* User Reviews and Ratings list */}
          <div style={styles.reviewSection} className="glass-panel">
            <h3 style={styles.sectionTitle}>Ratings & Reviews ({localReviews.length})</h3>
            
            {/* Add Review Form */}
            <form onSubmit={handleAddReview} style={styles.reviewForm}>
              <div className="form-group">
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Your Name" 
                  value={newReviewUser}
                  onChange={e => setNewReviewUser(e.target.value)}
                  required
                />
              </div>
              <div className="form-group" style={styles.row}>
                <label className="form-label">Your Rating:</label>
                <select 
                  className="form-input" 
                  value={newReviewRating}
                  onChange={e => setNewReviewRating(e.target.value)}
                  style={styles.starSelect}
                >
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                </select>
              </div>
              <div className="form-group">
                <textarea 
                  className="form-input" 
                  placeholder="Write your product experience here..." 
                  value={newReviewComment}
                  onChange={e => setNewReviewComment(e.target.value)}
                  style={styles.textarea}
                  required
                />
              </div>
              <button type="submit" className="btn btn-secondary" style={styles.reviewBtn}>
                Submit Review
              </button>
            </form>

            <div style={styles.reviewsList}>
              {localReviews.map((rev, idx) => (
                <div key={idx} style={styles.reviewItem}>
                  <div style={styles.reviewHeader}>
                    <strong>{rev.user}</strong>
                    <span style={styles.stars}>{'★'.repeat(rev.rating)}{'☆'.repeat(5-rev.rating)}</span>
                  </div>
                  <p style={styles.comment}>{rev.comment}</p>
                </div>
              ))}
              {localReviews.length === 0 && (
                <p style={styles.noReviews}>No reviews yet. Be the first to share your rating!</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Setup parameters, details and booking selectors */}
        <div style={styles.detailsColumn}>
          <div style={styles.detailsCard} className="glass-panel">
            <span style={styles.categoryBadge}>{item.category}</span>
            <h1 style={styles.itemName}>{item.name}</h1>
            
            <div style={styles.priceRow}>
              <span style={styles.priceVal}>₹{item.price} <span style={styles.unitText}>/ day</span></span>
              <span className={`badge ${item.availability ? 'badge-available' : 'badge-unavailable'}`}>
                {item.availability ? 'In Stock' : 'Reserved'}
              </span>
            </div>

            <p style={styles.itemDesc}>{item.description}</p>
            
            <div style={styles.divider}></div>

            {/* Booking Parameter Input Form */}
            <form onSubmit={handleAddToCartSubmit} style={styles.bookingForm}>
              <h3 style={styles.formSectionTitle}>Setup Rental Details</h3>

              {/* Quantity Selector */}
              <div className="form-group">
                <label className="form-label">Rental Quantity</label>
                <div style={styles.qtyRow}>
                  <button type="button" style={styles.qtyBtn} onClick={handleRemoveQuantity}>-</button>
                  <span style={styles.qtyVal}>{quantity}</span>
                  <button type="button" style={styles.qtyBtn} onClick={handleAddQuantity}>+</button>
                </div>
              </div>

              {/* Date Selector */}
              <div className="form-group">
                <label className="form-label">Rental Delivery Date</label>
                <input 
                  type="date" 
                  className="form-input" 
                  min={new Date().toISOString().split('T')[0]}
                  value={rentalDate}
                  onChange={e => setRentalDate(e.target.value)}
                  required
                />
              </div>

              {/* Time Selector */}
              <div className="form-group">
                <label className="form-label">Setup Delivery Time Slot</label>
                <select 
                  className="form-input" 
                  value={rentalTime}
                  onChange={e => setRentalTime(e.target.value)}
                  style={styles.selectTime}
                >
                  {TIME_SLOTS.map((slot, i) => (
                    <option key={i} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              <div style={styles.priceSummaryRow}>
                <span>Subtotal ({quantity} items)</span>
                <strong>₹{item.price * quantity}</strong>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={styles.cartBtn}
                disabled={submitting || !item.availability}
              >
                {submitting ? 'Adding...' : 'Add to Cart & Select Slots'}
              </button>
            </form>
          </div>
        </div>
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
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '24px',
  },
  favBtn: {
    background: 'transparent',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-main)',
    padding: '8px 16px',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  activeFavBtn: {
    borderColor: 'var(--accent-blush)',
    background: 'rgba(226, 91, 116, 0.1)',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
    gap: '32px',
  },
  imageColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  imgCard: {
    padding: '12px',
    borderRadius: 'var(--radius-lg)',
    position: 'relative',
    height: '380px',
  },
  mainImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: 'var(--radius-md)',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: '24px',
    left: '24px',
    background: 'rgba(0,0,0,0.85)',
    color: 'var(--primary-gold)',
    padding: '6px 12px',
    borderRadius: '4px',
    fontSize: '0.85rem',
    fontWeight: '700',
  },
  detailsColumn: {
    display: 'flex',
    flexDirection: 'column',
  },
  detailsCard: {
    padding: '32px',
    borderRadius: 'var(--radius-lg)',
  },
  categoryBadge: {
    color: 'var(--primary-gold)',
    textTransform: 'uppercase',
    fontSize: '0.8rem',
    fontWeight: '700',
    letterSpacing: '1px',
    display: 'inline-block',
    marginBottom: '8px',
  },
  itemName: {
    fontSize: '2rem',
    color: 'var(--text-main)',
    marginBottom: '12px',
  },
  priceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  priceVal: {
    fontSize: '1.8rem',
    color: 'var(--text-main)',
    fontWeight: '700',
  },
  unitText: {
    fontSize: '1rem',
    color: 'var(--text-muted)',
    fontWeight: '400',
  },
  itemDesc: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    lineHeight: '1.6',
    marginBottom: '24px',
  },
  divider: {
    height: '1px',
    background: 'var(--border-color)',
    margin: '20px 0',
  },
  bookingForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  formSectionTitle: {
    fontSize: '1.1rem',
    color: 'var(--text-main)',
    marginBottom: '8px',
  },
  qtyRow: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-sm)',
    padding: '4px',
    width: 'fit-content',
  },
  qtyBtn: {
    width: '36px',
    height: '36px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-main)',
    fontSize: '1.2rem',
    cursor: 'pointer',
  },
  qtyVal: {
    padding: '0 16px',
    fontSize: '1rem',
    fontWeight: '700',
  },
  selectTime: {
    cursor: 'pointer',
    background: '#131024',
  },
  priceSummaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '1.1rem',
    color: 'var(--text-main)',
    padding: '12px 0',
    borderTop: '1px dashed var(--border-color)',
    marginTop: '12px',
  },
  cartBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '1.05rem',
  },
  reviewSection: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    marginBottom: '16px',
  },
  reviewForm: {
    marginBottom: '24px',
    paddingBottom: '20px',
    borderBottom: '1px solid var(--border-color)',
  },
  starSelect: {
    width: 'fit-content',
    background: '#131024',
  },
  textarea: {
    minHeight: '80px',
    resize: 'vertical',
  },
  reviewBtn: {
    width: '100%',
  },
  reviewsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  reviewItem: {
    padding: '12px 16px',
    background: 'rgba(0,0,0,0.15)',
    borderRadius: 'var(--radius-sm)',
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    marginBottom: '6px',
  },
  stars: {
    color: 'var(--primary-gold)',
  },
  comment: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
  },
  noReviews: {
    color: 'var(--text-muted)',
    fontSize: '0.85rem',
    textAlign: 'center',
    padding: '12px',
  },
  errorContainer: {
    textAlign: 'center',
    padding: '60px 20px',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  }
};
