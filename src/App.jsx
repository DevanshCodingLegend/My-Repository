import React, { useEffect, useRef, useState, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar.jsx'
import GlobeSection from './components/GlobeSection.jsx'
import EpicStorySection from './components/EpicStorySection.jsx'
import AudioPlayer from './components/AudioPlayer.jsx'

gsap.registerPlugin(ScrollTrigger)

// =========================================================================
// EPIC OUTRO 3D GALAXY
// =========================================================================
function OutroGalaxy() {
  const meshRef = useRef()
  const particleCount = 2500
  const dummy = useMemo(() => new THREE.Object3D(),[])

  const particles = useMemo(() => {
    const temp =[]
    for (let i = 0; i < particleCount; i++) {
      const radius = Math.random() * 25 + 2
      const spinAngle = radius * 0.5 + Math.random() * Math.PI * 2
      const x = Math.cos(spinAngle) * radius
      const z = Math.sin(spinAngle) * radius
      const y = (Math.random() - 0.5) * (15 / radius) 
      
      temp.push({ x, y, z, speed: (Math.random() * 0.02 + 0.01) * (20 / radius), size: Math.random() * 0.15 + 0.05 })
    }
    return temp
  },[])

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const time = clock.getElapsedTime()

    particles.forEach((p, i) => {
      const angle = time * p.speed
      const currentX = p.x * Math.cos(angle) - p.z * Math.sin(angle)
      const currentZ = p.x * Math.sin(angle) + p.z * Math.cos(angle)

      dummy.position.set(currentX, p.y + Math.sin(time + i) * 0.5, currentZ)
      dummy.scale.setScalar(p.size)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[null, null, particleCount]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#C9A84C" transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  )
}

// =========================================================================
// MAIN APP COMPONENT
// =========================================================================
export default function App() {
  const cursorDotRef = useRef(null)
  const cursorOutlineRef = useRef(null)
  const[isLoaded, setIsLoaded] = useState(false)
  const outroRef = useRef(null)
  const outroTextRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true)
      window.scrollTo(0, 0)
    }, 1200) 

    if (!window.matchMedia("(pointer: fine)").matches) return;

    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let outlineX = window.innerWidth / 2, outlineY = window.innerHeight / 2;

    const onMouseMove = (e) => { mouseX = e.clientX; mouseY = e.clientY; };
    window.addEventListener('mousemove', onMouseMove);

    const renderLoop = () => {
      outlineX += (mouseX - outlineX) * 0.15;
      outlineY += (mouseY - outlineY) * 0.15;

      if (cursorDotRef.current && cursorOutlineRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        cursorOutlineRef.current.style.transform = `translate3d(${outlineX}px, ${outlineY}px, 0) translate(-50%, -50%)`;
      }
      requestAnimationFrame(renderLoop);
    };
    const reqId = requestAnimationFrame(renderLoop);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(reqId);
    };
  },[]);

  useEffect(() => {
    if (!outroRef.current || !outroTextRef.current) return
    
    let ctx = gsap.context(() => {
      gsap.fromTo(outroTextRef.current.children, 
        { opacity: 0, scale: 0.5, filter: 'blur(20px)', y: 100 },
        { 
          opacity: 1, scale: 1, filter: 'blur(0px)', y: 0, 
          duration: 2.5, stagger: 0.3, ease: 'power4.out',
          scrollTrigger: {
            trigger: outroRef.current,
            start: 'top 60%',
            end: 'bottom bottom',
          }
        }
      )
    }, outroRef)

    return () => ctx.revert()
  },[])

  return (
    <>
      <div className={`fixed inset-0 z-[999999] flex flex-col items-center justify-center bg-[#030108] transition-all duration-1000 ease-in-out ${isLoaded ? 'opacity-0 pointer-events-none scale-105' : 'opacity-100 scale-100'}`}>
        <div className="text-[#C9A84C] text-sm md:text-base tracking-[0.6em] uppercase mb-8 font-light animate-pulse">Igniting Memories</div>
        <div className="w-64 md:w-96 h-[1px] bg-white/10 relative overflow-hidden">
          <div className="absolute top-0 left-0 h-full bg-[#C9A84C] w-full animate-[pulse_1.5s_ease-in-out_infinite]" />
        </div>
      </div>

      <main className="relative bg-[#030108] text-white overflow-x-clip">
        
        <div ref={cursorDotRef} className="cursor-dot hidden md:block" />
        <div ref={cursorOutlineRef} className="cursor-outline hidden md:block" />

        <AudioPlayer />
        <Navbar />
        
        <GlobeSection />
        <EpicStorySection />

        <div ref={outroRef} id="proposal" className="relative h-screen w-full flex flex-col items-center justify-center bg-[#030108] border-t border-white/5 overflow-hidden">
          <div className="absolute inset-0 z-0 pointer-events-none opacity-80">
            <Canvas camera={{ position: [0, 5, 20], fov: 50 }}>
              <fog attach="fog" args={['#030108', 10, 40]} />
              <OutroGalaxy />
            </Canvas>
          </div>

          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#030108_80%)] pointer-events-none z-10" />
          
          <div ref={outroTextRef} className="z-20 flex flex-col items-center px-6 relative w-full max-w-6xl mx-auto">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] md:w-[35vw] md:h-[35vw] border border-[#C9A84C]/15 rounded-full animate-[spin_40s_linear_infinite] pointer-events-none" />
            
            <span className="text-[#C9A84C] text-sm md:text-lg tracking-[0.6em] uppercase mb-10 font-semibold text-glow text-center will-change-transform">
              Not something I say lightly
            </span>
            
            <span className="text-[#FFF5E6] text-[clamp(3.5rem,8vw,8rem)] italic font-light tracking-wide text-center leading-tight text-glow-intense drop-shadow-2xl will-change-transform" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
              I love you.<br />It stayed, it grew, and it is still here.
            </span>
          </div>
        </div>
      </main>
    </>
  )
}