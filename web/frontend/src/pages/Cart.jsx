import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';

export default function Cart({ userId, onNavigate, addToast }) {
  const [cartList, setCartList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch user specific cart items from DB service
  const fetchCart = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const items = await dbService.getCart(userId);
      setCartList(items);
    } catch (err) {
      addToast('Failed to fetch cart. ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [userId]);

  const handleUpdateQty = async (docId, currQty, delta) => {
    const newQty = currQty + delta;
    if (newQty < 1) return;
    try {
      await dbService.updateCartQuantity(userId, docId, newQty);
      // Update local state instantly for responsiveness
      setCartList(prev => prev.map(c => c.docId === docId ? { ...c, quantity: newQty } : c));
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleRemoveItem = async (docId) => {
    try {
      await dbService.removeFromCart(userId, docId);
      setCartList(prev => prev.filter(c => c.docId !== docId));
      addToast('Item removed from cart.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Calculations
  const baseRentalTotal = cartList.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const gstTax = Math.round(baseRentalTotal * 0.18); // 18% GST
  const securityDeposit = baseRentalTotal > 0 ? 2000 : 0; // Refundable security deposit
  const deliverySetupFee = 0; // FREE installation
  const finalTotal = baseRentalTotal + gstTax + securityDeposit;

  const handleProceedCheckout = () => {
    if (cartList.length === 0) {
      addToast('Your cart is empty.', 'error');
      return;
    }
    // Navigate to checkout and pass pricing calculations
    onNavigate('checkout', {
      baseTotal: baseRentalTotal,
      gst: gstTax,
      deposit: securityDeposit,
      total: finalTotal,
      items: cartList
    });
  };

  if (!userId) {
    return (
      <div style={styles.authPromptContainer} className="animate-fade-in">
        <div style={styles.authCard} className="glass-panel">
          <h3>Please Sign In</h3>
          <p>You need to be logged in to access your shopping cart and book rentals.</p>
          <button className="btn btn-primary" onClick={() => onNavigate('auth', { initialMode: 'signin' })}>
            Sign In Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container} className="animate-fade-in">
      <h2 style={styles.title}>My Rental Cart ({cartList.length} Items)</h2>
      <p style={styles.subtitle}>Review your chosen decoration items and confirm rental dates/delivery slots</p>

      {loading ? (
        <div style={styles.loading}>Loading cart items...</div>
      ) : cartList.length > 0 ? (
        <div style={styles.cartGrid}>
          {/* Left: Cart Items list */}
          <div style={styles.itemsColumn}>
            {cartList.map((item, idx) => (
              <div key={idx} style={styles.itemCard} className="glass-panel">
                <img src={item.image} alt={item.name} style={styles.itemImg} />
                <div style={styles.itemInfo}>
                  <h3 style={styles.itemName}>{item.name}</h3>
                  <div style={styles.itemSchedule}>
                    📅 Date: <strong>{item.date}</strong> | ⏰ Slot: <strong>{item.time}</strong>
                  </div>
                  <div style={styles.qtyControlRow}>
                    <div style={styles.qtyBox}>
                      <button style={styles.qtyBtn} onClick={() => handleUpdateQty(item.docId, item.quantity, -1)}>-</button>
                      <span style={styles.qtyVal}>{item.quantity}</span>
                      <button style={styles.qtyBtn} onClick={() => handleUpdateQty(item.docId, item.quantity, 1)}>+</button>
                    </div>
                    <button style={styles.removeBtn} onClick={() => handleRemoveItem(item.docId)}>
                      Remove
                    </button>
                  </div>
                </div>
                <div style={styles.itemTotal}>
                  <div style={styles.totalVal}>₹{item.price * item.quantity}</div>
                  <div style={styles.itemPriceDetail}>₹{item.price} x {item.quantity}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Booking summary details panel */}
          <div style={styles.summaryColumn}>
            <div style={styles.summaryCard} className="glass-panel">
              <h3 style={styles.summaryTitle}>Booking Summary</h3>
              
              <div style={styles.summaryRow}>
                <span>Base Decoration Rentals</span>
                <span>₹{baseRentalTotal}</span>
              </div>
              <div style={styles.summaryRow}>
                <span>GST Tax (18%)</span>
                <span>₹{gstTax}</span>
              </div>
              <div style={styles.summaryRow}>
                <span>Security Deposit (Refundable)</span>
                <span>₹{securityDeposit}</span>
              </div>
              <div style={styles.summaryRow}>
                <span>Setup & Installation Fee</span>
                <span style={styles.freeFee}>FREE</span>
              </div>

              <div style={styles.divider}></div>

              <div style={styles.totalRow}>
                <span>Grand Total</span>
                <strong>₹{finalTotal}</strong>
              </div>

              <div style={styles.policyAlert}>
                🛡️ <strong>VibeCraft Guarantee:</strong> Includes free professional alignment, layout assembly, and clean-up. Cancellation is 100% free up to 24h prior.
              </div>

              <button className="btn btn-primary" style={styles.checkoutBtn} onClick={handleProceedCheckout}>
                Proceed to Checkout (Select Address)
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div style={styles.emptyCart} className="glass-panel">
          <span style={styles.emptyIcon}>🛒</span>
          <h3>Your Rental Cart is Empty</h3>
          <p>Add some gorgeous setups, lights, or arches from our catalog to get started.</p>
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
  cartGrid: {
    display: 'grid',
    gridTemplateColumns: '1.6fr 1fr',
    gap: '28px',
  },
  itemsColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  itemCard: {
    display: 'flex',
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    gap: '16px',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  itemImg: {
    width: '120px',
    height: '90px',
    objectFit: 'cover',
    borderRadius: 'var(--radius-sm)',
  },
  itemInfo: {
    flex: 1,
    minWidth: '220px',
  },
  itemName: {
    fontSize: '1.1rem',
    color: 'var(--text-main)',
    marginBottom: '6px',
  },
  itemSchedule: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginBottom: '12px',
  },
  qtyControlRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  qtyBox: {
    display: 'inline-flex',
    alignItems: 'center',
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-sm)',
    padding: '2px',
  },
  qtyBtn: {
    width: '28px',
    height: '28px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-main)',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  qtyVal: {
    padding: '0 10px',
    fontWeight: '700',
    fontSize: '0.9rem',
  },
  removeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--accent-blush)',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '600',
    textDecoration: 'underline',
  },
  itemTotal: {
    textAlign: 'right',
    minWidth: '100px',
  },
  totalVal: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  itemPriceDetail: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  summaryColumn: {
    display: 'flex',
    flexDirection: 'column',
  },
  summaryCard: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    position: 'sticky',
    top: '20px',
  },
  summaryTitle: {
    fontSize: '1.3rem',
    color: 'var(--text-main)',
    marginBottom: '20px',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    marginBottom: '12px',
  },
  freeFee: {
    color: '#2ed573',
    fontWeight: '700',
  },
  divider: {
    height: '1px',
    background: 'var(--border-color)',
    margin: '16px 0',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '1.2rem',
    color: 'var(--text-main)',
    marginBottom: '20px',
  },
  policyAlert: {
    background: 'rgba(223, 177, 91, 0.04)',
    border: '1px solid var(--border-color)',
    padding: '12px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.8rem',
    lineHeight: '1.4',
    marginBottom: '20px',
  },
  checkoutBtn: {
    width: '100%',
    padding: '14px',
  },
  emptyCart: {
    textAlign: 'center',
    padding: '60px 24px',
    maxWidth: '500px',
    margin: '40px auto 0 auto',
  },
  emptyIcon: {
    fontSize: '3.5rem',
    display: 'block',
    marginBottom: '16px',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    color: 'var(--text-muted)',
  },
  authPromptContainer: {
    minHeight: '60vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  authCard: {
    padding: '32px',
    textAlign: 'center',
    maxWidth: '400px',
  }
};
