import React, { useState, useEffect, useRef } from 'react';

const PRESET_FAQ_QUESTIONS = [
  'What are the rental prices?',
  'How does the booking process work?',
  'Suggest a decoration theme for a wedding.',
  'What is the cancellation policy?',
  'Tell me about delivery and installation.'
];

const FAQ_ACCORDION_DATA = [
  {
    q: 'How far in advance should I book my event decor?',
    a: 'We recommend booking at least 2 to 3 weeks in advance for birthdays, and 1 to 2 months in advance for weddings and large corporate events to guarantee item availability and delivery times.'
  },
  {
    q: 'Are setup and teardown installation charges extra?',
    a: 'No! VibeCraft provides 100% free professional installation, alignment, and teardown services. Our expert crew will arrive at the selected time slot, set everything up, and collect it after the event concludes.'
  },
  {
    q: 'How is the Refundable Security Deposit handled?',
    a: 'A flat ₹2,000 security deposit is collected to protect high-end rentals. This is completely refunded back to your original payment method within 3 to 5 business days after our crew completes the post-event teardown inspection.'
  },
  {
    q: 'Can I change my event delivery dates or cancel?',
    a: 'Yes, plans change! You can cancel any booking directly from your Active Bookings page up to 24 hours before your scheduled time slot for a full refund in ₹ INR.'
  },
  {
    q: 'Do you deliver and service in my area?',
    a: 'We currently service major city hubs including Bengaluru, Hyderabad, Mumbai, Chennai, Pune, and Delhi NCR. Enter your pincode in the Location Selector check to verify local shipping availability.'
  }
];

export default function HelpCenter({ addToast }) {
  const [activeTab, setActiveTab] = useState('chat'); // 'chat', 'faqs'
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I'm your VibeCraft AI assistant planner. 😊 Ask me about items catalog, pricing, themes, delivery areas, or general guidelines."
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(null);
  
  const chatBottomRef = useRef(null);

  // Auto scroll chat list to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, loading]);

  const handleSendPrompt = async (messageText) => {
    if (!messageText.trim()) return;

    // Append user message
    const updatedMessages = [...chatMessages, { sender: 'user', text: messageText }];
    setChatMessages(updatedMessages);
    setChatInput('');
    setLoading(true);

    try {
      // Connect to Node/Express server chatbot endpoint
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          history: updatedMessages.slice(1, -1) // pass conversational context history
        })
      });

      if (!response.ok) throw new Error('API server returned error');
      const data = await response.json();
      
      setChatMessages(prev => [...prev, { sender: 'bot', text: data.reply }]);
    } catch (err) {
      console.warn("Backend chatbot server offline. Launching local rule-based helper.");
      
      // Local chatbot responses
      await new Promise(resolve => setTimeout(resolve, 800)); // typing delay simulation
      const text = messageText.toLowerCase();
      let reply = '';

      if (text.includes('price') || text.includes('cost') || text.includes('how much')) {
        reply = "Here are some popular item rentals:\n\n• **Wedding Stage**: ₹24,999 / day\n• **Premium DJ Setup**: ₹14,999 / day\n• **Entrance Arch**: ₹7,999 / day\n• **Maharaja Sofa**: ₹4,999 / day\n• **LED Lights**: ₹499 / pack\n\nFilter the **Catalog** tab to check complete listings!";
      } else if (text.includes('book') || text.includes('process') || text.includes('how to')) {
        reply = "Booking is easy:\n1. Browse **Categories** or **Catalog**.\n2. Tap an item and select the **Date, Time slot, and Quantity**.\n3. Add to Cart and select your **Delivery Address**.\n4. Complete Checkout in ₹ INR!";
      } else if (text.includes('suggest') || text.includes('theme') || text.includes('wedding') || text.includes('recommend')) {
        reply = "Certainly! For **Weddings**, we recommend the *Grand Royal Heritage (Red & Gold)* theme featuring flower arches, LED wash lights, and Maharaja sofas. For **Birthdays**, a custom pastel balloon arch and photobooth props work wonders. Let me know what category you are planning!";
      } else if (text.includes('cancel') || text.includes('refund')) {
        reply = "You can cancel bookings easily! Navigate to the **Bookings** tab, open your active reservation, and click **Cancel Booking** up to 24h before delivery for a 100% full refund.";
      } else if (text.includes('delivery') || text.includes('location') || text.includes('install')) {
        reply = "We offer shipping and alignment services in Bengaluru, Hyderabad, Mumbai, Delhi NCR, Pune, and Chennai. Setup and cleanup teardown are completely **free of charge**!";
      } else {
        reply = "I'm always learning! 😊 Tell me more about your event theme, required furniture, lights, stage dimensions, or booking schedules so I can help.";
      }

      setChatMessages(prev => [...prev, { sender: 'bot', text: reply }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    handleSendPrompt(chatInput);
  };

  const toggleFaq = (idx) => {
    setOpenFaqIdx(openFaqIdx === idx ? null : idx);
  };

  return (
    <div style={styles.container} className="animate-fade-in">
      <h2 style={styles.title}>Help & AI Support</h2>
      <p style={styles.subtitle}>Chat with our virtual planner assistant or browse detailed decoration services policies</p>

      {/* Tabs */}
      <div style={styles.tabsRow}>
        <button 
          style={{
            ...styles.tabBtn,
            ...(activeTab === 'chat' ? styles.activeTab : {})
          }}
          onClick={() => setActiveTab('chat')}
        >
          AI Planner Chatbot 💬
        </button>
        <button 
          style={{
            ...styles.tabBtn,
            ...(activeTab === 'faqs' ? styles.activeTab : {})
          }}
          onClick={() => setActiveTab('faqs')}
        >
          Rental & Service FAQs 📚
        </button>
      </div>

      {/* SCREEN 60: AI Planner Chatbot Interface */}
      {activeTab === 'chat' && (
        <div style={styles.chatCard} className="glass-panel">
          {/* Scrollable messages container */}
          <div style={styles.chatArea}>
            {chatMessages.map((msg, idx) => (
              <div 
                key={idx} 
                style={{
                  ...styles.bubbleRow,
                  ...(msg.sender === 'user' ? styles.bubbleUserRow : {})
                }}
              >
                <div 
                  style={{
                    ...styles.chatBubble,
                    ...(msg.sender === 'user' ? styles.chatBubbleUser : {})
                  }}
                >
                  <p style={styles.chatMsgText}>{msg.text}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div style={styles.bubbleRow}>
                <div style={styles.chatBubble}>
                  <div style={styles.typingIndicator}>
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatBottomRef}></div>
          </div>

          {/* Quick Preset Choice Chips */}
          <div style={styles.presetsRow}>
            {PRESET_FAQ_QUESTIONS.map((qText, idx) => (
              <button 
                key={idx} 
                style={styles.chip} 
                onClick={() => handleSendPrompt(qText)}
                disabled={loading}
              >
                {qText}
              </button>
            ))}
          </div>

          {/* Message input form */}
          <form onSubmit={handleFormSubmit} style={styles.chatForm}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Ask about prices, wedding themes, delivery area..." 
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              style={styles.chatInput}
              disabled={loading}
            />
            <button type="submit" className="btn btn-primary" style={styles.sendBtn} disabled={loading}>
              Send
            </button>
          </form>
        </div>
      )}

      {/* SCREEN 61: Rental FAQs Accordion list */}
      {activeTab === 'faqs' && (
        <div style={styles.faqsCard} className="glass-panel">
          <h3 style={styles.faqsTitle}>Frequently Asked Questions</h3>
          
          <div style={styles.accordionList}>
            {FAQ_ACCORDION_DATA.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} style={styles.accordionItem} className="glass-panel">
                  <div style={styles.accordionHeader} onClick={() => toggleFaq(idx)}>
                    <strong>{faq.q}</strong>
                    <span>{isOpen ? '▲' : '▼'}</span>
                  </div>
                  {isOpen && (
                    <div style={styles.accordionBody}>
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={styles.supportBox}>
            📞 <strong>Need to talk to a human decorator?</strong>
            <p>Our call center is open from 09:00 AM to 08:00 PM IST. Reach us at <strong>+91 1800 234 5678</strong> or email <strong>support@vibecraft.in</strong></p>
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
  chatCard: {
    display: 'flex',
    flexDirection: 'column',
    height: '520px',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    padding: '16px',
  },
  chatArea: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '12px',
    marginBottom: '12px',
    background: 'rgba(0,0,0,0.25)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)',
  },
  bubbleRow: {
    display: 'flex',
    justifyContent: 'flex-start',
  },
  bubbleUserRow: {
    justifyContent: 'flex-end',
  },
  chatBubble: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid var(--border-color)',
    padding: '12px 16px',
    borderRadius: '16px 16px 16px 4px',
    maxWidth: '75%',
  },
  chatBubbleUser: {
    background: 'var(--primary-gold)',
    color: '#0a0715',
    borderColor: 'var(--primary-gold)',
    borderRadius: '16px 16px 4px 16px',
  },
  chatMsgText: {
    fontSize: '0.9rem',
    lineHeight: '1.5',
    whiteSpace: 'pre-line',
  },
  presetsRow: {
    display: 'flex',
    gap: '8px',
    overflowX: 'auto',
    paddingBottom: '8px',
    marginBottom: '12px',
    whiteSpace: 'nowrap',
  },
  chip: {
    padding: '6px 12px',
    borderRadius: '16px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border-color)',
    color: 'var(--text-main)',
    cursor: 'pointer',
    fontSize: '0.8rem',
    transition: 'var(--transition-smooth)',
  },
  chatForm: {
    display: 'flex',
    gap: '12px',
  },
  chatInput: {
    flex: 1,
  },
  sendBtn: {
    padding: '0 24px',
  },
  faqsCard: {
    padding: '32px',
    borderRadius: 'var(--radius-lg)',
  },
  faqsTitle: {
    fontSize: '1.4rem',
    color: 'var(--text-main)',
    marginBottom: '20px',
  },
  accordionList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '28px',
  },
  accordionItem: {
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
  },
  accordionHeader: {
    padding: '16px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    background: 'rgba(255,255,255,0.01)',
  },
  accordionBody: {
    padding: '16px 20px',
    borderTop: '1px solid var(--border-color)',
    background: 'rgba(0,0,0,0.15)',
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    lineHeight: '1.5',
  },
  supportBox: {
    background: 'rgba(223, 177, 91, 0.05)',
    borderLeft: '4px solid var(--primary-gold)',
    padding: '16px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9rem',
    lineHeight: '1.5',
  },
  typingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    height: '18px',
  },
  '@keyframes bounce': {
    '0%, 100%': { transform: 'translateY(0)' },
    '50%': { transform: 'translateY(-4px)' }
  }
};
