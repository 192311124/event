import React, { useState } from 'react';

const POPULAR_CITIES = [
  { name: 'Bengaluru', region: 'Karnataka', active: true },
  { name: 'Hyderabad', region: 'Telangana', active: true },
  { name: 'Mumbai', region: 'Maharashtra', active: true },
  { name: 'Delhi NCR', region: 'Delhi', active: true },
  { name: 'Chennai', region: 'Tamil Nadu', active: true },
  { name: 'Pune', region: 'Maharashtra', active: true },
  { name: 'Kolkata', region: 'West Bengal', active: false },
  { name: 'Jaipur', region: 'Rajasthan', active: false }
];

export default function LocationSelector({ currentLoc, onSelectLocation, onNavigate, addToast }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState(currentLoc || 'Hyderabad');

  const filteredCities = POPULAR_CITIES.filter(city => 
    city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    city.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCitySelect = (city) => {
    if (!city.active) {
      addToast(`We are launchings soon in ${city.name}! Currently offline.`, 'error');
      return;
    }
    setSelectedCity(city.name);
    onSelectLocation(city.name);
    addToast(`Delivery location set to ${city.name}`, 'success');
    onNavigate('home');
  };

  return (
    <div style={styles.container} className="animate-fade-in">
      <div style={styles.card} className="glass-panel">
        <h2 style={styles.title}>Select Delivery City</h2>
        <p style={styles.subtitle}>Choose your location to check decoration service availability</p>

        <div className="form-group" style={styles.searchContainer}>
          <input 
            type="text" 
            className="form-input" 
            placeholder="Search your city or pincode..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
          <span style={styles.searchIcon}>🔍</span>
        </div>

        <div style={styles.sectionTitle}>POPULAR SERVICE HUBS</div>
        <div style={styles.grid}>
          {filteredCities.map((city, idx) => (
            <div 
              key={idx} 
              style={{
                ...styles.cityCard,
                ...(selectedCity === city.name ? styles.selectedCity : {}),
                ...(!city.active ? styles.inactiveCity : {})
              }}
              onClick={() => handleCitySelect(city)}
            >
              <span style={styles.cityIcon}>📍</span>
              <div>
                <div style={styles.cityName}>{city.name}</div>
                <div style={styles.cityRegion}>{city.region}</div>
              </div>
              {!city.active && <span style={styles.comingSoon}>Soon</span>}
            </div>
          ))}
        </div>

        <div style={styles.manualEntryContainer}>
          <p style={styles.orText}>OR ENTER FULL PINCODE</p>
          <div style={styles.pincodeRow}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g., 500032" 
              maxLength="6"
              style={styles.pinInput}
            />
            <button 
              className="btn btn-primary" 
              onClick={() => {
                addToast('Pincode set successfully!', 'success');
                onNavigate('home');
              }}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(circle at center, #1b1632 0%, #0a0715 100%)',
    padding: '20px',
  },
  card: {
    maxWidth: '520px',
    width: '100%',
    padding: '32px',
    borderRadius: 'var(--radius-lg)',
  },
  title: {
    fontSize: '1.8rem',
    color: 'var(--text-main)',
    textAlign: 'center',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    marginBottom: '24px',
  },
  searchContainer: {
    position: 'relative',
    marginBottom: '24px',
  },
  searchInput: {
    paddingLeft: '40px',
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
  },
  sectionTitle: {
    fontSize: '0.8rem',
    color: 'var(--primary-gold)',
    fontWeight: '700',
    letterSpacing: '1px',
    marginBottom: '12px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
    marginBottom: '24px',
  },
  cityCard: {
    padding: '12px 16px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
    position: 'relative',
    transition: 'var(--transition-smooth)',
  },
  selectedCity: {
    borderColor: 'var(--primary-gold)',
    background: 'rgba(223, 177, 91, 0.08)',
    boxShadow: 'var(--shadow-gold)',
  },
  inactiveCity: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  cityName: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: 'var(--text-main)',
  },
  cityRegion: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  cityIcon: {
    fontSize: '1.2rem',
  },
  comingSoon: {
    position: 'absolute',
    right: '8px',
    top: '8px',
    fontSize: '0.65rem',
    background: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    padding: '1px 4px',
    borderRadius: '4px',
    color: 'var(--primary-gold)',
  },
  manualEntryContainer: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px',
    textAlign: 'center',
  },
  orText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    letterSpacing: '1px',
    marginBottom: '12px',
  },
  pincodeRow: {
    display: 'flex',
    gap: '12px',
  },
  pinInput: {
    flex: 1,
    textAlign: 'center',
    letterSpacing: '3px',
  }
};
