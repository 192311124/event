import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';

export default function Bookings({ userId, onNavigate, addToast }) {
  const [activeTab, setActiveTab] = useState('active'); // 'active' (Upcoming), 'history' (Past)
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const fetchBookings = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const list = await dbService.getBookings(userId);
      setBookings(list);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [userId]);

  const handleCancelBooking = async () => {
    try {
      await dbService.cancelBooking(userId, selectedBookingId);
      addToast('Booking cancelled successfully.', 'success');
      setShowCancelModal(false);
      // Re-fetch list
      fetchBookings();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Filter bookings based on active tab
  // Active: status is Confirmed or Pending or In Progress.
  // History: status is Completed or Cancelled.
  const activeBookings = bookings.filter(b => ['Confirmed', 'Pending', 'In Progress', 'Delivered'].includes(b.status));
  const historyBookings = bookings.filter(b => ['Completed', 'Cancelled'].includes(b.status));

  const shownBookings = activeTab === 'active' ? activeBookings : historyBookings;

  // Selected Booking Details (Screen 53)
  const selectedBooking = bookings.find(b => b.bookingId === selectedBookingId);

  // Stepper timeline indices
  const getStepIndex = (status) => {
    switch (status) {
      case 'Pending': return 0;
      case 'Confirmed': return 1;
      case 'In Progress': return 2;
      case 'Delivered': return 3;
      case 'Completed': return 4;
      default: return -1; // Cancelled
    }
  };

  if (!userId) {
    return (
      <div style={styles.authPromptContainer} className="animate-fade-in">
        <div style={styles.authCard} className="glass-panel">
          <h3>Please Sign In</h3>
          <p>You need to be logged in to view your current bookings and rental history.</p>
          <button className="btn btn-primary" onClick={() => onNavigate('auth', { initialMode: 'signin' })}>
            Sign In Now
          </button>
        </div>
      </div>
    );
  }

  // SCREEN 53: Booking Detailed Dashboard View
  if (selectedBookingId && selectedBooking) {
    const stepIndex = getStepIndex(selectedBooking.status);
    const canCancel = ['Confirmed', 'Pending', 'In Progress'].includes(selectedBooking.status);

    return (
      <div style={styles.container} className="animate-fade-in">
        <div style={styles.backRow}>
          <button className="btn btn-secondary" onClick={() => setSelectedBookingId(null)}>
            ❮ Back to Bookings List
          </button>
          <span style={styles.refCode}>ID: {selectedBooking.bookingId}</span>
        </div>

        <div style={styles.detailCard} className="glass-panel">
          <div style={styles.detailHeaderRow}>
            <h2>Rental Reservation Summary</h2>
            <span 
              className={`badge ${
                selectedBooking.status === 'Cancelled' ? 'badge-cancelled' : 'badge-status'
              }`}
            >
              {selectedBooking.status}
            </span>
          </div>

          <div style={styles.divider}></div>

          {/* Stepper Progress Bar (only for active, non-cancelled bookings) */}
          {selectedBooking.status !== 'Cancelled' && (
            <div style={styles.stepperContainer}>
              <h3 style={styles.subTitle}>Delivery Progress Status</h3>
              <div style={styles.stepper}>
                {[
                  { name: 'Request Created', desc: 'Pending approval' },
                  { name: 'Confirmed', desc: 'Schedules locked' },
                  { name: 'Items Loaded', desc: 'Transit to site' },
                  { name: 'Setup Complete', desc: 'Aligned & verified' }
                ].map((step, idx) => {
                  const isActive = stepIndex >= idx;
                  return (
                    <div key={idx} style={styles.step}>
                      <div 
                        style={{
                          ...styles.stepNode,
                          ...(isActive ? styles.activeNode : {})
                        }}
                      >
                        {isActive ? '✓' : idx + 1}
                      </div>
                      <div style={styles.stepInfo}>
                        <div style={styles.stepName}>{step.name}</div>
                        <div style={styles.stepDesc}>{step.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {selectedBooking.status === 'Cancelled' && (
            <div style={styles.cancellationNotice}>
              ⚠️ <strong>CANCELLATION INFORMATION:</strong> This booking has been cancelled. 
              The refundable safety deposit and base payment in ₹ INR has been reversed to your payment method.
            </div>
          )}

          <div style={styles.divider}></div>

          {/* Reserved Items */}
          <h3 style={styles.subTitle}>Reserved Decoration Items</h3>
          <div style={styles.itemsList}>
            {selectedBooking.items.map((item, idx) => (
              <div key={idx} style={styles.itemRow}>
                <img src={item.image} alt={item.name} style={styles.itemThumb} />
                <div style={styles.itemMeta}>
                  <strong>{item.name}</strong>
                  <span>Quantity: {item.quantity} | Slot: {item.time}</span>
                  <span style={styles.itemDate}>📅 Scheduled: {item.date}</span>
                </div>
                <div style={styles.itemCost}>₹{item.price * item.quantity}</div>
              </div>
            ))}
          </div>

          <div style={styles.divider}></div>

          {/* Delivery & Billing */}
          <div style={styles.gridColumns}>
            <div>
              <h4 style={styles.columnLabel}>DELIVERY VENUE LOCATION</h4>
              <p style={styles.columnText}>{selectedBooking.deliveryAddress}</p>
            </div>
            <div>
              <h4 style={styles.columnLabel}>PAYMENT DETAILS ({selectedBooking.paymentMethod})</h4>
              <div style={styles.billSummary}>
                <div style={styles.billRow}><span>Base Rent:</span> <span>₹{selectedBooking.baseTotal}</span></div>
                <div style={styles.billRow}><span>GST Tax (18%):</span> <span>₹{selectedBooking.gstTax}</span></div>
                <div style={styles.billRow}><span>Refundable Deposit:</span> <span>₹{selectedBooking.securityDeposit}</span></div>
                <div style={{...styles.billRow, fontWeight: '700', borderTop: '1px dashed var(--border-color)', paddingTop: '6px', marginTop: '6px'}}>
                  <span>Total Paid (₹):</span> 
                  <span style={{color: 'var(--primary-gold)'}}>₹{selectedBooking.totalPrice}</span>
                </div>
              </div>
            </div>
          </div>

          <div style={styles.divider}></div>

          {/* Cancel button trigger */}
          {canCancel && (
            <div style={styles.dangerZone}>
              <div>
                <strong>Need to modify or cancel?</strong>
                <p style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>Cancellations made 24 hours prior to delivery qualify for a full refund.</p>
              </div>
              <button className="btn btn-danger" onClick={() => setShowCancelModal(true)}>
                Cancel Booking
              </button>
            </div>
          )}
        </div>

        {/* CANCELLATION DIALOG MODAL */}
        {showCancelModal && (
          <div style={styles.modalOverlay}>
            <div style={styles.modalContent} className="glass-panel">
              <h3>Confirm Cancellation</h3>
              <p>Are you sure you want to cancel booking ID <strong>{selectedBooking.bookingId}</strong>? This action cannot be undone, and your payment in ₹ INR will be auto-refunded.</p>
              <div style={styles.modalActions}>
                <button className="btn btn-secondary" onClick={() => setShowCancelModal(false)}>
                  Go Back
                </button>
                <button className="btn btn-danger" onClick={handleCancelBooking}>
                  Yes, Cancel Booking
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // SCREEN 51 & 52: Bookings directory and tab toggle views
  return (
    <div style={styles.container} className="animate-fade-in">
      <h2 style={styles.title}>My Bookings</h2>
      <p style={styles.subtitle}>Track active setups, delivery times, and review past orders</p>

      {/* Tabs */}
      <div style={styles.tabsRow}>
        <button 
          style={{
            ...styles.tabBtn,
            ...(activeTab === 'active' ? styles.activeTab : {})
          }}
          onClick={() => setActiveTab('active')}
        >
          Active / Upcoming Rentals ({activeBookings.length})
        </button>
        <button 
          style={{
            ...styles.tabBtn,
            ...(activeTab === 'history' ? styles.activeTab : {})
          }}
          onClick={() => setActiveTab('history')}
        >
          Booking History ({historyBookings.length})
        </button>
      </div>

      {loading ? (
        <div style={styles.loading}>Retrieving reservations...</div>
      ) : shownBookings.length > 0 ? (
        <div style={styles.list}>
          {shownBookings.map((b, idx) => (
            <div 
              key={idx} 
              style={styles.bookingCard} 
              className="glass-panel"
              onClick={() => setSelectedBookingId(b.bookingId)}
            >
              <div style={styles.cardHeader}>
                <div>
                  <span style={styles.cardDate}>📅 {b.deliveryDate}</span>
                  <h3 style={styles.cardTitle}>{b.items.length} Decoration Items</h3>
                </div>
                <span className={`badge ${b.status === 'Cancelled' ? 'badge-cancelled' : 'badge-status'}`}>
                  {b.status}
                </span>
              </div>
              
              <p style={styles.itemsSummary}>
                {b.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
              </p>

              <div style={styles.cardFooter}>
                <span style={styles.cardPrice}>Total: <strong>₹{b.totalPrice}</strong></span>
                <span style={styles.detailsLink}>View Setup Progress ➔</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={styles.emptyState} className="glass-panel">
          <span style={styles.emptyIcon}>📅</span>
          <h3>No Reservations Found</h3>
          <p>
            {activeTab === 'active' 
              ? "You do not have any active upcoming events setup." 
              : "No historical decoration rental orders found."}
          </p>
          <button className="btn btn-primary" onClick={() => onNavigate('items')}>
            Explore Rentals Catalog
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: '24px',
    maxWidth: '1000px',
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
  tabsRow: {
    display: 'flex',
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    padding: '4px',
    marginBottom: '24px',
  },
  tabBtn: {
    flex: 1,
    padding: '12px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    borderRadius: 'var(--radius-sm)',
    transition: 'var(--transition-smooth)',
  },
  activeTab: {
    background: 'var(--primary-gold)',
    color: '#0c0817',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  bookingCard: {
    padding: '20px',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
  },
  cardDate: {
    fontSize: '0.8rem',
    color: 'var(--primary-gold)',
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: '1.2rem',
    color: 'var(--text-main)',
    marginTop: '4px',
  },
  itemsSummary: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: '1.5',
    marginBottom: '16px',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px dashed var(--border-color)',
    paddingTop: '12px',
  },
  cardPrice: {
    fontSize: '0.95rem',
    color: 'var(--text-main)',
  },
  detailsLink: {
    fontSize: '0.85rem',
    color: 'var(--primary-gold)',
    fontWeight: '600',
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 24px',
  },
  emptyIcon: {
    fontSize: '3rem',
    display: 'block',
    marginBottom: '16px',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    color: 'var(--text-muted)',
  },
  backRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  refCode: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  detailCard: {
    padding: '32px',
    borderRadius: 'var(--radius-lg)',
  },
  detailHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  divider: {
    height: '1px',
    background: 'var(--border-color)',
    margin: '24px 0',
  },
  stepperContainer: {
    marginBottom: '20px',
  },
  subTitle: {
    fontSize: '1.2rem',
    color: 'var(--text-main)',
    marginBottom: '20px',
  },
  stepper: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '20px',
  },
  step: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  stepNode: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-muted)',
    fontWeight: '700',
    fontSize: '0.9rem',
    flexShrink: 0,
  },
  activeNode: {
    background: 'var(--primary-gold)',
    color: '#0c0817',
    borderColor: 'var(--primary-gold)',
    boxShadow: 'var(--shadow-gold)',
  },
  stepInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  stepName: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: 'var(--text-main)',
  },
  stepDesc: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  cancellationNotice: {
    background: 'rgba(226, 91, 116, 0.05)',
    borderLeft: '4px solid var(--accent-blush)',
    padding: '16px',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-main)',
    fontSize: '0.9rem',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    background: 'rgba(0,0,0,0.15)',
    padding: '12px 16px',
    borderRadius: 'var(--radius-sm)',
    flexWrap: 'wrap',
  },
  itemThumb: {
    width: '60px',
    height: '45px',
    objectFit: 'cover',
    borderRadius: '4px',
  },
  itemMeta: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: '200px',
  },
  itemDate: {
    fontSize: '0.75rem',
    color: 'var(--primary-gold)',
    marginTop: '2px',
  },
  itemCost: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: 'var(--text-main)',
    minWidth: '80px',
    textAlign: 'right',
  },
  gridColumns: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '28px',
  },
  columnLabel: {
    fontSize: '0.8rem',
    color: 'var(--primary-gold)',
    letterSpacing: '1px',
    marginBottom: '10px',
  },
  columnText: {
    fontSize: '0.9rem',
    color: 'var(--text-main)',
    lineHeight: '1.5',
  },
  billSummary: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  billRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  dangerZone: {
    background: 'rgba(226, 91, 116, 0.03)',
    border: '1px solid rgba(226, 91, 116, 0.2)',
    padding: '16px 20px',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1001,
  },
  modalContent: {
    maxWidth: '400px',
    padding: '28px',
    textAlign: 'center',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '12px',
    marginTop: '24px',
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
