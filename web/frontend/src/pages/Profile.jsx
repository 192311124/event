import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';
import { authService } from '../services/authService';

export default function Profile({ userId, onLogout, onNavigate, addToast }) {
  const [profileView, setProfileView] = useState('menu'); // 'menu', 'edit_profile', 'addresses', 'notifications'
  const [profileData, setProfileData] = useState({
    name: 'Guest User',
    phone: '',
    location: 'Hyderabad',
    avatar: ''
  });

  const [addresses, setAddresses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit fields
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLocation, setEditLocation] = useState('Hyderabad');

  const fetchProfileInfo = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const prof = await dbService.getUserProfile(userId);
      setProfileData(prof);
      setEditName(prof.name);
      setEditPhone(prof.phone);
      setEditLocation(prof.location);

      const addrs = await dbService.getAddresses(userId);
      setAddresses(addrs);

      const notifs = await dbService.getNotifications(userId);
      setNotifications(notifs);
    } catch (err) {
      addToast('Profile sync failed. ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileInfo();
  }, [userId]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const updated = {
        ...profileData,
        name: editName,
        phone: editPhone,
        location: editLocation
      };
      await dbService.updateUserProfile(userId, updated);
      setProfileData(updated);
      addToast('Profile updated!', 'success');
      setProfileView('menu');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      await dbService.deleteAddress(userId, addrId);
      setAddresses(prev => prev.filter(a => a.id !== addrId));
      addToast('Address deleted.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    addToast('Notifications cleared', 'success');
  };

  if (!userId) {
    return (
      <div style={styles.authPromptContainer} className="animate-fade-in">
        <div style={styles.authCard} className="glass-panel">
          <h3>Please Sign In</h3>
          <p>You need to be logged in to view your user profile and settings dashboard.</p>
          <button className="btn btn-primary" onClick={() => onNavigate('auth', { initialMode: 'signin' })}>
            Sign In Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container} className="animate-fade-in">
      
      {/* SCREEN 54: Profile Dashboard Hub */}
      {profileView === 'menu' && (
        <div style={styles.card} className="glass-panel">
          <div style={styles.profileHeader}>
            <div style={styles.avatarContainer}>
              <img 
                src={profileData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'} 
                alt="Avatar" 
                style={styles.avatarImg}
              />
            </div>
            <h2 style={styles.profileName}>{profileData.name}</h2>
            <p style={styles.profileEmail}>@{authService.getCurrentUser()?.username}</p>
          </div>

          <div style={styles.menuList}>
            <div style={styles.menuItem} onClick={() => setProfileView('edit_profile')}>
              <span style={styles.menuIcon}>👤</span>
              <div style={styles.menuText}>
                <strong>Edit Personal Info</strong>
                <p>Change name, phone, and profile photo</p>
              </div>
              <span style={styles.arrow}>❯</span>
            </div>

            <div style={styles.menuItem} onClick={() => setProfileView('addresses')}>
              <span style={styles.menuIcon}>📍</span>
              <div style={styles.menuText}>
                <strong>Manage Saved Addresses</strong>
                <p>Add/remove event delivery coordinates</p>
              </div>
              <span style={styles.arrow}>❯</span>
            </div>

            <div style={styles.menuItem} onClick={() => onNavigate('bookings')}>
              <span style={styles.menuIcon}>📅</span>
              <div style={styles.menuText}>
                <strong>My Event Bookings</strong>
                <p>Track active orders and review booking history</p>
              </div>
              <span style={styles.arrow}>❯</span>
            </div>

            <div style={styles.menuItem} onClick={() => setProfileView('notifications')}>
              <span style={styles.menuIcon}>🔔</span>
              <div style={styles.menuText}>
                <strong>Notification Hub</strong>
                {notifications.length > 0 && <span style={styles.badgeCount}>{notifications.length}</span>}
                <p>View reminders, status confirmations & offers</p>
              </div>
              <span style={styles.arrow}>❯</span>
            </div>
          </div>

          <div style={styles.divider}></div>

          <button className="btn btn-danger" style={styles.logoutBtn} onClick={onLogout}>
            Log Out Account
          </button>
        </div>
      )}

      {/* SCREEN 55: Edit Profile View */}
      {profileView === 'edit_profile' && (
        <div style={styles.card} className="glass-panel">
          <div style={styles.subHeader}>
            <button className="btn btn-secondary" onClick={() => setProfileView('menu')}>❮ Menu</button>
            <h3>Edit Personal Details</h3>
          </div>

          <form onSubmit={handleUpdateProfile} style={styles.form}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input 
                type="text" 
                className="form-input"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input 
                type="tel" 
                className="form-input"
                placeholder="+91 XXXXX XXXXX"
                value={editPhone}
                onChange={e => setEditPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Default Service City</label>
              <select 
                className="form-input"
                value={editLocation}
                onChange={e => setEditLocation(e.target.value)}
                style={styles.select}
              >
                <option value="Hyderabad">Hyderabad</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi NCR">Delhi NCR</option>
                <option value="Chennai">Chennai</option>
                <option value="Pune">Pune</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{marginTop: '12px'}}>
              Save Changes
            </button>
          </form>
        </div>
      )}

      {/* SCREEN 56: Address Book Manager View */}
      {profileView === 'addresses' && (
        <div style={styles.card} className="glass-panel">
          <div style={styles.subHeader}>
            <button className="btn btn-secondary" onClick={() => setProfileView('menu')}>❮ Menu</button>
            <h3>Manage Event Venues</h3>
          </div>

          <div style={styles.addrList}>
            {addresses.map((addr, idx) => (
              <div key={idx} style={styles.addrCard} className="glass-panel">
                <div>
                  <span style={styles.addrLabel}>{addr.label}</span>
                  <p style={styles.addrText}>{addr.address}</p>
                </div>
                <button 
                  style={styles.deleteBtn}
                  onClick={() => handleDeleteAddress(addr.id)}
                >
                  🗑️
                </button>
              </div>
            ))}
            {addresses.length === 0 && (
              <p style={styles.emptyText}>No saved delivery addresses. Create one during cart checkout.</p>
            )}
          </div>
        </div>
      )}

      {/* SCREEN 57: Notifications Center View */}
      {profileView === 'notifications' && (
        <div style={styles.card} className="glass-panel">
          <div style={styles.subHeader}>
            <button className="btn btn-secondary" onClick={() => setProfileView('menu')}>❮ Menu</button>
            <h3>Alert & Notification Center</h3>
          </div>

          <div style={styles.notifActions}>
            <span>Active Alerts ({notifications.length})</span>
            {notifications.length > 0 && (
              <span style={styles.clearLink} onClick={handleClearNotifications}>Clear All</span>
            )}
          </div>

          <div style={styles.notifList}>
            {notifications.map((notif, idx) => (
              <div key={idx} style={styles.notifItem} className="glass-panel">
                <div style={styles.notifIcon}>
                  {notif.type === 'confirmation' ? '✅' : notif.type === 'offer' ? '🎁' : '🔔'}
                </div>
                <div style={styles.notifContent}>
                  <strong style={styles.notifTitle}>{notif.title}</strong>
                  <p style={styles.notifBody}>{notif.body}</p>
                  <span style={styles.notifDate}>Just now</span>
                </div>
              </div>
            ))}
            {notifications.length === 0 && (
              <div style={styles.emptyNotifs}>
                <span>🔔</span>
                <p>All caught up! No new notifications.</p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

const styles = {
  container: {
    padding: '24px',
    maxWidth: '600px',
    margin: '0 auto',
    paddingBottom: '100px',
  },
  card: {
    padding: '32px',
    borderRadius: 'var(--radius-lg)',
  },
  profileHeader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    marginBottom: '28px',
  },
  avatarContainer: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    overflow: 'hidden',
    border: '2px solid var(--primary-gold)',
    boxShadow: 'var(--shadow-gold)',
    marginBottom: '16px',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  profileName: {
    fontSize: '1.6rem',
    color: 'var(--text-main)',
    marginBottom: '4px',
  },
  profileEmail: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  menuList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  menuItem: {
    padding: '16px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    cursor: 'pointer',
    position: 'relative',
    transition: 'var(--transition-smooth)',
  },
  menuIcon: {
    fontSize: '1.5rem',
  },
  menuText: {
    flex: 1,
  },
  arrow: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
  },
  badgeCount: {
    background: 'var(--accent-blush)',
    color: 'white',
    fontSize: '0.7rem',
    padding: '2px 6px',
    borderRadius: '8px',
    fontWeight: '700',
    marginLeft: '8px',
    display: 'inline-block',
  },
  divider: {
    height: '1px',
    background: 'var(--border-color)',
    margin: '24px 0',
  },
  logoutBtn: {
    width: '100%',
    padding: '12px',
  },
  subHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  select: {
    background: '#131024',
    cursor: 'pointer',
  },
  addrList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  addrCard: {
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addrLabel: {
    background: 'rgba(255,255,255,0.08)',
    color: 'var(--primary-gold)',
    fontSize: '0.75rem',
    padding: '2px 8px',
    borderRadius: '4px',
    display: 'inline-block',
    marginBottom: '6px',
    fontWeight: '600',
  },
  addrText: {
    fontSize: '0.85rem',
    color: 'var(--text-main)',
    lineHeight: '1.4',
  },
  deleteBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.2rem',
  },
  notifActions: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    marginBottom: '16px',
  },
  clearLink: {
    color: 'var(--accent-blush)',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  notifList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  notifItem: {
    display: 'flex',
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    gap: '16px',
    alignItems: 'flex-start',
  },
  notifIcon: {
    fontSize: '1.4rem',
  },
  notifContent: {
    flex: 1,
  },
  notifTitle: {
    fontSize: '0.95rem',
    color: 'var(--text-main)',
    display: 'block',
    marginBottom: '4px',
  },
  notifBody: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
    marginBottom: '4px',
  },
  notifDate: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
  },
  emptyNotifs: {
    textAlign: 'center',
    padding: '40px',
    color: 'var(--text-muted)',
  },
  emptyText: {
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontSize: '0.85rem',
    padding: '20px',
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
