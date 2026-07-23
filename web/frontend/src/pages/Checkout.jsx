import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';

export default function Checkout({ userId, bookingParams, onNavigate, addToast }) {
  const [step, setStep] = useState(1); // 1: Address Selection, 2: Payment Selector, 3: Success Splash
  const [addresses, setAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState('');
  const [newAddrLabel, setNewAddrLabel] = useState('Home');
  const [newAddrText, setNewAddrText] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [bookingId, setBookingId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { baseTotal, gst, deposit, total, items } = bookingParams || {
    baseTotal: 0,
    gst: 0,
    deposit: 0,
    total: 0,
    items: []
  };

  const fetchAddresses = async () => {
    if (!userId) return;
    try {
      const list = await dbService.getAddresses(userId);
      setAddresses(list);
      if (list.length > 0) {
        setSelectedAddrId(list[0].id);
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [userId]);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddrText.trim()) return;
    try {
      const added = await dbService.addAddress(userId, {
        label: newAddrLabel,
        address: newAddrText
      });
      addToast('New address added!', 'success');
      setAddresses(prev => [...prev, added]);
      setSelectedAddrId(added.id);
      setNewAddrText('');
      setShowAddForm(false);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handlePlaceOrder = async () => {
    const activeAddressObj = addresses.find(a => a.id === selectedAddrId);
    if (!activeAddressObj) {
      addToast('Please select a delivery address.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      // Place booking via DB service
      const generatedId = await dbService.addBooking(userId, {
        items: items.map(item => ({
          itemId: item.itemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          date: item.date,
          time: item.time
        })),
        deliveryAddress: activeAddressObj.address,
        paymentMethod: paymentMethod.toUpperCase(),
        baseTotal,
        gstTax: gst,
        securityDeposit: deposit,
        totalPrice: total,
        deliveryDate: items[0]?.date || ''
      });

      // Clear shopping cart
      await dbService.clearCart(userId);
      
      setBookingId(generatedId);
      addToast('Booking created successfully!', 'success');
      setStep(3); // Navigate to Screen 50: Success splash
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // If parameters are missing (e.g. user refreshed checkout page)
  if (!items || items.length === 0) {
    if (step !== 3) {
      return (
        <div style={styles.errorContainer}>
          <h3>No booking parameters found.</h3>
          <button className="btn btn-primary" onClick={() => onNavigate('cart')}>
            Return to Cart
          </button>
        </div>
      );
    }
  }

  return (
    <div style={styles.container} className="animate-fade-in">
      
      {/* SCREEN 48: Address Selection View */}
      {step === 1 && (
        <div style={styles.checkoutCard} className="glass-panel">
          <h2 style={styles.title}>1. Delivery Address</h2>
          <p style={styles.subtitle}>Select the location where our decoration crew should set up</p>

          <div style={styles.addressList}>
            {addresses.map((addr, idx) => (
              <label 
                key={idx} 
                style={{
                  ...styles.addressItem,
                  ...(selectedAddrId === addr.id ? styles.selectedItem : {})
                }}
              >
                <input 
                  type="radio" 
                  name="address" 
                  checked={selectedAddrId === addr.id}
                  onChange={() => setSelectedAddrId(addr.id)}
                  style={styles.radio}
                />
                <div>
                  <strong style={styles.labelBadge}>{addr.label}</strong>
                  <p style={styles.addressText}>{addr.address}</p>
                </div>
              </label>
            ))}
          </div>

          {!showAddForm ? (
            <button 
              className="btn btn-secondary" 
              style={styles.fullWidth} 
              onClick={() => setShowAddForm(true)}
            >
              + Add New Delivery Location
            </button>
          ) : (
            <form onSubmit={handleAddAddress} style={styles.addForm}>
              <div className="form-group">
                <label className="form-label">Location Type</label>
                <select 
                  className="form-input" 
                  value={newAddrLabel}
                  onChange={e => setNewAddrLabel(e.target.value)}
                  style={styles.select}
                >
                  <option value="Home">Home (Flat/House)</option>
                  <option value="Office">Office (Corporate Hub)</option>
                  <option value="Event Hall">Banquet Hall / Venue</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Detailed Address</label>
                <textarea 
                  className="form-input" 
                  placeholder="Street name, Room/Flat number, Landmark, Pincode"
                  value={newAddrText}
                  onChange={e => setNewAddrText(e.target.value)}
                  style={styles.textarea}
                  required
                />
              </div>
              <div style={styles.row}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Address
                </button>
              </div>
            </form>
          )}

          <div style={styles.footerActions}>
            <button className="btn btn-secondary" onClick={() => onNavigate('cart')}>
              Back to Cart
            </button>
            <button 
              className="btn btn-primary" 
              disabled={!selectedAddrId}
              onClick={() => setStep(2)}
            >
              Next: Payment ➔
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 49: Payment Method Selector View */}
      {step === 2 && (
        <div style={styles.checkoutCard} className="glass-panel">
          <h2 style={styles.title}>2. Select Payment Method</h2>
          <p style={styles.subtitle}>All prices are secure & calculations processed in Indian Rupees (₹)</p>

          <div style={styles.orderSummaryPanel}>
            <h4>Booking Total: <strong style={{color: 'var(--primary-gold)'}}>₹{total}</strong></h4>
            <span style={styles.itemsSummary}>Includes GST and ₹2000 refundable security deposit.</span>
          </div>

          <div style={styles.paymentMethods}>
            <label 
              style={{
                ...styles.paymentItem,
                ...(paymentMethod === 'upi' ? styles.selectedItem : {})
              }}
            >
              <input 
                type="radio" 
                name="payment" 
                checked={paymentMethod === 'upi'}
                onChange={() => setPaymentMethod('upi')}
                style={styles.radio}
              />
              <div>
                <strong>BHIM UPI / GooglePay / PhonePe</strong>
                <p style={styles.paySub}>Instant ₹ payment via scan code verification</p>
              </div>
            </label>

            <label 
              style={{
                ...styles.paymentItem,
                ...(paymentMethod === 'card' ? styles.selectedItem : {})
              }}
            >
              <input 
                type="radio" 
                name="payment" 
                checked={paymentMethod === 'card'}
                onChange={() => setPaymentMethod('card')}
                style={styles.radio}
              />
              <div>
                <strong>Credit & Debit Cards</strong>
                <p style={styles.paySub}>Visa, MasterCard, RuPay cards supported</p>
              </div>
            </label>

            <label 
              style={{
                ...styles.paymentItem,
                ...(paymentMethod === 'cod' ? styles.selectedItem : {})
              }}
            >
              <input 
                type="radio" 
                name="payment" 
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
                style={styles.radio}
              />
              <div>
                <strong>Pay on Setup Delivery (COD)</strong>
                <p style={styles.paySub}>Pay ₹ in cash or UPI to the supervisor post alignment</p>
              </div>
            </label>
          </div>

          <div style={styles.footerActions}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>
              ❮ Addresses
            </button>
            <button 
              className="btn btn-primary" 
              onClick={handlePlaceOrder}
              disabled={submitting}
            >
              {submitting ? 'Processing ₹ Booking...' : `Confirm & Pay ₹${total}`}
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 50: Order Confirmation Splash View */}
      {step === 3 && (
        <div style={styles.successCard} className="glass-panel">
          <div style={styles.successIconContainer}>
            <span style={styles.successIcon}>🎉</span>
          </div>
          
          <h2 style={styles.successTitle}>Booking Confirmed!</h2>
          <p style={styles.successText}>
            Your decoration rental request has been placed successfully in our database. 
            A setup manager will contact you shortly to coordinate venue entry keys.
          </p>

          <div style={styles.receiptBox}>
            <div style={styles.receiptRow}>
              <span>Booking Reference:</span>
              <strong>{bookingId}</strong>
            </div>
            <div style={styles.receiptRow}>
              <span>Estimated Delivery Date:</span>
              <strong>{items[0]?.date || 'Confirmed slot'}</strong>
            </div>
            <div style={styles.receiptRow}>
              <span>Total Price (Calculated):</span>
              <strong style={{color: 'var(--primary-gold)'}}>₹{total}</strong>
            </div>
            <div style={styles.receiptRow}>
              <span>Status:</span>
              <span className="badge badge-status">Confirmed</span>
            </div>
          </div>

          <div style={styles.successActions}>
            <button className="btn btn-primary" onClick={() => onNavigate('bookings')}>
              Go to My Bookings
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('home')}>
              Return to Home
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

const styles = {
  container: {
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    paddingBottom: '100px',
  },
  checkoutCard: {
    maxWidth: '560px',
    width: '100%',
    padding: '32px',
    borderRadius: 'var(--radius-lg)',
  },
  title: {
    fontSize: '1.8rem',
    color: 'var(--text-main)',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    marginBottom: '24px',
  },
  addressList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '20px',
  },
  addressItem: {
    padding: '16px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  selectedItem: {
    borderColor: 'var(--primary-gold)',
    background: 'rgba(223, 177, 91, 0.08)',
  },
  radio: {
    accentColor: 'var(--primary-gold)',
    marginTop: '4px',
  },
  labelBadge: {
    background: 'rgba(255,255,255,0.08)',
    fontSize: '0.75rem',
    padding: '2px 8px',
    borderRadius: '4px',
    color: 'var(--primary-gold)',
    display: 'inline-block',
    marginBottom: '6px',
  },
  addressText: {
    fontSize: '0.85rem',
    color: 'var(--text-main)',
    lineHeight: '1.4',
  },
  addForm: {
    marginTop: '20px',
    padding: '16px',
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
  },
  select: {
    background: '#131024',
    cursor: 'pointer',
  },
  textarea: {
    minHeight: '70px',
    resize: 'vertical',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '12px',
  },
  footerActions: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '28px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px',
  },
  fullWidth: {
    width: '100%',
  },
  orderSummaryPanel: {
    background: 'rgba(223, 177, 91, 0.04)',
    border: '1px solid var(--border-color)',
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    marginBottom: '24px',
  },
  itemsSummary: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  paymentMethods: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '20px',
  },
  paymentItem: {
    padding: '16px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  paySub: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '2px',
  },
  successCard: {
    maxWidth: '520px',
    width: '100%',
    padding: '40px 32px',
    borderRadius: 'var(--radius-lg)',
    textAlign: 'center',
  },
  successIconContainer: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'rgba(46, 213, 115, 0.1)',
    border: '2px solid #2ed573',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px auto',
  },
  successIcon: {
    fontSize: '2.5rem',
  },
  successTitle: {
    fontSize: '2rem',
    color: 'var(--text-main)',
    marginBottom: '12px',
  },
  successText: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    lineHeight: '1.6',
    marginBottom: '24px',
  },
  receiptBox: {
    background: 'rgba(0,0,0,0.25)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    padding: '16px',
    textAlign: 'left',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '32px',
  },
  receiptRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    color: 'var(--text-main)',
  },
  successActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  errorContainer: {
    textAlign: 'center',
    padding: '60px 20px',
  }
};
