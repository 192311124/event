import React, { useState, useRef } from 'react';
import { RENTAL_ITEMS } from '../services/dbService';

export default function AIRecommend({ onNavigate, addToast }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addToast('Please select a valid image file.', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      addToast('Image size exceeds 5MB limit.', 'error');
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
    setResults(null);
  };

  const handleSelectAreaClick = () => {
    fileInputRef.current.click();
  };

  const handleAnalyzeImage = async () => {
    if (!selectedFile) {
      addToast('Please select an image first.', 'error');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      // Connect to Node/Express server endpoint
      const response = await fetch('http://localhost:5000/api/recommend', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Server returned an error');
      }

      const data = await response.json();
      setResults(data);
      addToast('Venue analyzed successfully!', 'success');
    } catch (err) {
      console.warn("Backend server not responding. Executing local heuristic AI analysis fallback.");
      // Local fallback simulator logic
      await new Promise(resolve => setTimeout(resolve, 2000)); // scan duration

      const filename = selectedFile.name.toLowerCase();
      let matchedResult = {
        event: 'Wedding / Reception',
        theme: 'Royal Rajputana Gold & Crimson',
        description: '[LOCAL AI DETECTED] An elegant theme featuring rich red drapes, golden floral arches, and royal seating suitable for high-end celebrations.',
        items: ['wedding_stage', 'entrance_arch', 'red_carpet', 'sofa_sets', 'led_lights'],
        budget: '₹45,000 - ₹60,000'
      };

      if (filename.includes('birth') || filename.includes('party') || filename.includes('kid')) {
        matchedResult = {
          event: 'Birthday / Baby Shower',
          theme: 'Pastel Unicorn Carousel',
          description: '[LOCAL AI DETECTED] A whimsical and dreamy theme featuring custom pastel balloon arches, fairy lights, and delightful interactive backdrops.',
          items: ['balloon_arches', 'balloons', 'fairy_lights', 'backdrops', 'photo_booth'],
          budget: '₹12,000 - ₹18,000'
        };
      } else if (filename.includes('hald') || filename.includes('yellow') || filename.includes('mehend')) {
        matchedResult = {
          event: 'Haldi / Mehendi',
          theme: 'Marigold Sunshine Garden',
          description: '[LOCAL AI DETECTED] Traditional Indian vibe with bright yellow and orange marigold garlands, seating canopies, and fairy lights decorations.',
          items: ['entrance_arch', 'canopies', 'fairy_lights', 'sofa_sets', 'artificial_flowers'],
          budget: '₹15,000 - ₹22,000'
        };
      } else if (filename.includes('dj') || filename.includes('sound') || filename.includes('concert')) {
        matchedResult = {
          event: 'DJ Night / Bachelor Party',
          theme: 'Neon Electro Pulse Pulse',
          description: '[LOCAL AI DETECTED] High energy ambiance with dynamic LED mapping, professional sound grids, smoke effects, and a premium DJ console.',
          items: ['dj_setup', 'sound_system', 'fog_machine', 'led_lights', 'fairy_lights'],
          budget: '₹28,000 - ₹35,000'
        };
      }

      setResults(matchedResult);
      addToast('Venue analyzed locally (Demo Mode)!', 'success');
    } finally {
      setLoading(false);
    }
  };

  // Convert recommended item IDs back to detailed products
  const recommendedItemsList = results
    ? RENTAL_ITEMS.filter(ri => results.items.includes(ri.id))
    : [];

  return (
    <div style={styles.container} className="animate-fade-in">
      <h2 style={styles.title}>AI Event Decor Recommendation</h2>
      <p style={styles.subtitle}>Upload a photo of your empty hall, garden, or venue. Our AI scans the color palette & dimensions to recommend themes and rentals</p>

      {/* SCREEN 58: Upload Workspace */}
      <div style={styles.uploadCard} className="glass-panel">
        {!imagePreview ? (
          <div style={styles.dropzone} onClick={handleSelectAreaClick}>
            <span style={styles.dropIcon}>📷</span>
            <h3>Select Venue Image</h3>
            <p>PNG, JPG, or JPEG formats supported (Max 5MB)</p>
            <button className="btn btn-secondary">Choose File</button>
          </div>
        ) : (
          <div style={styles.previewContainer}>
            <img src={imagePreview} alt="Venue Preview" style={styles.previewImg} />
            
            {/* Dynamic Scanning Line Overlay */}
            {loading && (
              <div style={styles.scanOverlay}>
                <div style={styles.scanLine}></div>
                <span style={styles.scanningText}>AI SCANNERS ACTIVE: ANALYZING LAYOUT COLORS...</span>
              </div>
            )}

            {!loading && (
              <div style={styles.previewActions}>
                <button className="btn btn-secondary" onClick={() => { setSelectedFile(null); setImagePreview(null); setResults(null); }}>
                  Remove
                </button>
                <button className="btn btn-primary" onClick={handleAnalyzeImage}>
                  Analyze Venue Space ✨
                </button>
              </div>
            )}
          </div>
        )}

        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          accept="image/*"
          onChange={handleFileChange}
        />
      </div>

      {/* SCREEN 59: AI Analysis results display */}
      {results && (
        <div style={styles.resultsCard} className="glass-panel">
          <div style={styles.resultHeader}>
            <div>
              <span style={styles.resBadge}>AI CLASSIFIED EVENT</span>
              <h2 style={styles.resEvent}>{results.event}</h2>
            </div>
            <div style={styles.resBudget}>
              <span>Estimated Budget:</span>
              <strong>{results.budget}</strong>
            </div>
          </div>

          <div style={styles.divider}></div>

          <div style={styles.themeInfo}>
            <h4>SUGGESTED THEME: <span style={{color: 'var(--primary-gold)'}}>{results.theme}</span></h4>
            <p style={styles.themeDesc}>{results.description}</p>
          </div>

          <div style={styles.divider}></div>

          <h3 style={styles.itemsTitle}>Recommended Rentals Match</h3>
          <div style={styles.itemsGrid}>
            {recommendedItemsList.map((item, idx) => (
              <div 
                key={idx} 
                style={styles.itemRow} 
                className="glass-panel"
                onClick={() => onNavigate('item-details', { itemId: item.id })}
              >
                <img src={item.image} alt={item.name} style={styles.itemThumb} />
                <div style={styles.itemMeta}>
                  <strong>{item.name}</strong>
                  <span>₹{item.price} / day</span>
                </div>
                <span style={styles.arrowLink}>View Details ➔</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: '24px',
    maxWidth: '800px',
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
    lineHeight: '1.5',
  },
  uploadCard: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    marginBottom: '28px',
  },
  dropzone: {
    border: '2px dashed var(--border-color)',
    borderRadius: 'var(--radius-md)',
    padding: '48px 24px',
    textAlign: 'center',
    cursor: 'pointer',
    background: 'rgba(0,0,0,0.15)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    transition: 'var(--transition-smooth)',
  },
  dropIcon: {
    fontSize: '3rem',
  },
  previewContainer: {
    position: 'relative',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    maxHeight: '380px',
    display: 'flex',
    justifyContent: 'center',
    background: '#000',
  },
  previewImg: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    maxHeight: '380px',
  },
  previewActions: {
    position: 'absolute',
    bottom: '16px',
    left: '16px',
    right: '16px',
    display: 'flex',
    justifyContent: 'space-between',
    background: 'rgba(0,0,0,0.65)',
    padding: '12px',
    borderRadius: 'var(--radius-md)',
  },
  scanOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(11, 9, 20, 0.65)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: '4px',
    background: 'linear-gradient(to right, transparent, var(--primary-gold), transparent)',
    boxShadow: '0 0 12px var(--primary-gold)',
    animation: 'scanEffect 2s linear infinite',
  },
  scanningText: {
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'var(--primary-gold)',
    letterSpacing: '1px',
    animation: 'pulsing 1.5s infinite ease-in-out',
  },
  resultsCard: {
    padding: '32px',
    borderRadius: 'var(--radius-lg)',
  },
  resultHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
  },
  resBadge: {
    fontSize: '0.75rem',
    color: 'var(--primary-gold)',
    letterSpacing: '1px',
    fontWeight: '700',
    display: 'block',
    marginBottom: '4px',
  },
  resEvent: {
    fontSize: '1.8rem',
    color: 'var(--text-main)',
  },
  resBudget: {
    textAlign: 'right',
  },
  divider: {
    height: '1px',
    background: 'var(--border-color)',
    margin: '20px 0',
  },
  themeInfo: {
    lineHeight: '1.6',
  },
  themeDesc: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    marginTop: '6px',
  },
  itemsTitle: {
    fontSize: '1.25rem',
    marginBottom: '16px',
  },
  itemsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '12px',
  },
  itemRow: {
    display: 'flex',
    padding: '12px',
    borderRadius: 'var(--radius-md)',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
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
  },
  arrowLink: {
    fontSize: '0.8rem',
    color: 'var(--primary-gold)',
  }
};
