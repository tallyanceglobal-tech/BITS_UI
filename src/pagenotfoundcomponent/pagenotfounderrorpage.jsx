import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const PageNotFound = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 100);  
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #ff0000, #cc0000)',
        backgroundAttachment: 'fixed',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: '"Montserrat", "Arial", sans-serif',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
        transition: 'all 1.2s cubic-bezier(0.25, 0.8, 0.25, 1)',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
      }}
    >
      {/* Main 404 Text */}
      <h1
        style={{
          fontSize: '180px',
          fontWeight: '900',
          color: '#ffffff',
          margin: '0 0 20px 0',
          letterSpacing: '8px',
          textShadow: '0 15px 30px rgba(0,0,0,0.4)',
          animation: isVisible ? 'float 6s ease-in-out infinite' : 'none',
        }}
      >
        404
      </h1>

      {/* Subtitle */}
      <p
        style={{
          fontSize: '24px',
          color: '#ffcccc',
          margin: '0 0 40px 0',
          fontWeight: '500',
          letterSpacing: '2px',
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 1s ease-out 0.4s',
        }}
      >
        WE ARE SORRY, BUT THE PAGE YOU REQUESTED WAS NOT FOUND
      </p>

      {/* Buttons Container */}
      <div
        style={{
          display: 'flex',
          gap: '25px',
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
          transition: 'all 1s ease-out 0.7s',
        }}
      >
        {/* GO HOME Button */}
        <a
          href="/"
          style={{
            padding: '14px 36px',
            backgroundColor: '#ffffff',
            color: '#cc0000',
            textDecoration: 'none',
            fodntSize: '16px',
            fontWeight: '700',
            borderRadius: '50px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
            transition: 'all 0.4s ease',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#cc0000';
            e.currentTarget.style.color = '#ffffff';
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 15px 35px rgba(0,0,0,0.5)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.color = '#cc0000';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.3)';
          }}
        >
          Go Home
        </a>

        {/* CONTACT US Button */}
        <Link
          to="https://bellaryinfotech.com"
          style={{
            padding: '14px 36px',
            backgroundColor: 'transparent',
            color: '#ffffff',
            textDecoration: 'none',
            fontSize: '16px',
            fontWeight: '700',
            border: '2px solid #ffffff',
            borderRadius: '50px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            transition: 'all 0.4s ease',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.color = '#cc0000';
            e.currentTarget.style.transform = 'translateY(-4px)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = '#ffffff';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          Contact Us
        </Link>
      </div>

      {/* Floating Particles Effect (Optional Coolness) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: '10px',
              height: '10px',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '50%',
              animation: `floatParticle ${15 + i * 3}s linear infinite`,
              left: `${10 + i * 15}%`,
              animationDelay: `${i * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Keyframes */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes floatParticle {
          0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(-100px) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default PageNotFound;