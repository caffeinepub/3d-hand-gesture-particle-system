export default function App() {
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 50%, #0a0a1a 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        color: '#ffffff',
        gap: '2rem',
        padding: '1.5rem',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
        <div style={{
          fontSize: '2.5rem',
          fontWeight: '800',
          background: 'linear-gradient(90deg, #a855f7, #6366f1)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '0.5rem',
        }}>
          🎭 Prank Studio
        </div>
        <p style={{ color: '#a0a0c0', fontSize: '0.95rem', margin: 0 }}>
          Choose your prank experience
        </p>
      </div>

      {/* Cards */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '100%',
        maxWidth: '360px',
      }}>
        {/* PhonePe Prank Card */}
        <a
          href="/phonepay.html"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            background: 'linear-gradient(135deg, #5f259f 0%, #7c3aed 100%)',
            borderRadius: '16px',
            padding: '1.25rem 1.5rem',
            textDecoration: 'none',
            color: '#fff',
            boxShadow: '0 8px 32px rgba(124, 58, 237, 0.4)',
            transition: 'transform 0.15s, box-shadow 0.15s',
            cursor: 'pointer',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px)';
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 12px 40px rgba(124, 58, 237, 0.6)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)';
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 8px 32px rgba(124, 58, 237, 0.4)';
          }}
        >
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.75rem',
            flexShrink: 0,
          }}>
            💸
          </div>
          <div>
            <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.2rem' }}>
              Prank PhonePe
            </div>
            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>
              Fake UPI payment screenshots
            </div>
          </div>
          <div style={{ marginLeft: 'auto', fontSize: '1.25rem', opacity: 0.7 }}>›</div>
        </a>

        {/* Particle Gestures Card */}
        <a
          href="/particle-gestures.html"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            background: 'linear-gradient(135deg, #0e1a3a 0%, #1e3a5f 100%)',
            borderRadius: '16px',
            padding: '1.25rem 1.5rem',
            textDecoration: 'none',
            color: '#fff',
            boxShadow: '0 8px 32px rgba(0, 229, 255, 0.15)',
            border: '1px solid rgba(0, 229, 255, 0.2)',
            transition: 'transform 0.15s, box-shadow 0.15s',
            cursor: 'pointer',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px)';
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 12px 40px rgba(0, 229, 255, 0.3)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)';
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 8px 32px rgba(0, 229, 255, 0.15)';
          }}
        >
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '12px',
            background: 'rgba(0, 229, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.75rem',
            flexShrink: 0,
          }}>
            ✋
          </div>
          <div>
            <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.2rem' }}>
              Gesture Particles
            </div>
            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
              3D hand-tracking particle experience
            </div>
          </div>
          <div style={{ marginLeft: 'auto', fontSize: '1.25rem', opacity: 0.7 }}>›</div>
        </a>
      </div>

      {/* Footer */}
      <div style={{
        position: 'absolute',
        bottom: '1.25rem',
        fontSize: '0.75rem',
        color: 'rgba(160,160,192,0.6)',
        textAlign: 'center',
      }}>
        © {new Date().getFullYear()} Built with ❤️ using{' '}
        <a
          href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== 'undefined' ? window.location.hostname : 'unknown-app')}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#a855f7', textDecoration: 'none' }}
        >
          caffeine.ai
        </a>
      </div>
    </div>
  );
}
