import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import 'lenis/dist/lenis.css'
import './index.css'
import App from './App.jsx'

// =========================================================================
// 1. GLOBAL ERROR BOUNDARY (Prevents White/Purple Screens completely)
// =========================================================================
class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Safely Caught Application Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ height: '100vh', width: '100vw', backgroundColor: '#030108', color: '#C9A84C', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', padding: '2rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '1rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>A Temporal Anomaly Occurred</h1>
          <p style={{ color: '#ff2a4d', marginBottom: '2rem', maxWidth: '600px' }}>{this.state.error?.toString()}</p>
          <button 
            onClick={() => window.location.reload()} 
            style={{ padding: '12px 24px', border: '1px solid #C9A84C', background: 'rgba(201,168,76,0.1)', color: '#C9A84C', cursor: 'pointer', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.1em' }}
          >
            Reignite Memories
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// =========================================================================
// 2. GSAP & LENIS SMOOTH SCROLL INTEGRATION
// =========================================================================
gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis({
  duration: 1.5, // Even smoother and luxurious scroll feel
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), 
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 0.8,
  smoothTouch: false,
  touchMultiplier: 1.5,
  infinite: false,
})

lenis.on('scroll', ScrollTrigger.update)

gsap.ticker.add((time) => {
  lenis.raf(time * 1000)
})

gsap.ticker.lagSmoothing(0)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>,
)