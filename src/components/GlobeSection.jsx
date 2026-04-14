import React, { useLayoutEffect, useRef, useState, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import AnimatedBackground from './AnimatedBackground.jsx'

gsap.registerPlugin(ScrollTrigger)

const COUNT = 24
const RADIUS = 5.5 
const CAMERA_Z = 15.0
const PLANE_W = 1.0 
const PLANE_H = 1.4

function SafeImageMaterial({ url, hovered }) {
  const[texture, setTexture] = useState(null)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const loader = new THREE.TextureLoader()
    loader.load(url, 
      (tex) => { tex.colorSpace = THREE.SRGBColorSpace; setTexture(tex); },
      undefined, 
      () => setHasError(true)
    )
  }, [url])

  if (hasError || !texture) {
    return <meshBasicMaterial color={hovered ? "#C9A84C" : "#1a1528"} transparent opacity={hovered ? 0.9 : 0.6} depthWrite={false} side={THREE.DoubleSide} />
  }

  return <meshBasicMaterial map={texture} color={hovered ? "#ffffff" : "#b0b8cc"} transparent opacity={0.95} depthWrite={false} side={THREE.DoubleSide} />
}

const GLOBE_CARDS = (() => {
  const points =[]
  const phi = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (i / (COUNT - 1)) * 2
    const radiusAtY = Math.sqrt(1 - y * y)
    const theta = phi * i
    
    const obj = new THREE.Object3D()
    obj.position.set(Math.cos(theta) * radiusAtY * RADIUS, y * RADIUS, Math.sin(theta) * radiusAtY * RADIUS)
    obj.lookAt(0, 0, 0) 
    points.push({ position: obj.position.clone(), quaternion: obj.quaternion.clone() })
  }
  return points
})()

function PhotoCard({ url, position, quaternion, index }) {
  const cardRef = useRef()
  const[hovered, setHovered] = useState(false)

  useFrame(({ clock }) => {
    if (!cardRef.current) return
    cardRef.current.position.y = position.y + Math.sin(clock.elapsedTime * 1.2 + index) * 0.2
    const targetScale = hovered ? 1.25 : 1.0
    cardRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1)
  })

  return (
    <group ref={cardRef} position={position} quaternion={quaternion}>
      <mesh onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
        <planeGeometry args={[PLANE_W, PLANE_H]} />
        <SafeImageMaterial url={url} hovered={hovered} />
      </mesh>
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[PLANE_W + 0.04, PLANE_H + 0.04]} />
        <meshBasicMaterial color={hovered ? "#C9A84C" : "#000000"} transparent opacity={hovered ? 0.8 : 0.2} depthWrite={false} />
      </mesh>
    </group>
  )
}

function MasterGlobe({ urls, animState }) {
  const groupRef = useRef()
  const { viewport, mouse } = useThree()
  const currentRot = useRef(new THREE.Euler(0, 0, 0))

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const px = viewport.width < 5 ? 0.05 : 0.15
    currentRot.current.x = THREE.MathUtils.lerp(currentRot.current.x, mouse.y * px, 0.05)
    currentRot.current.z = THREE.MathUtils.lerp(currentRot.current.z, mouse.x * -px, 0.05)
    
    groupRef.current.rotation.x = currentRot.current.x
    groupRef.current.rotation.z = currentRot.current.z
    groupRef.current.rotation.y = (clock.elapsedTime * 0.08) + animState.current.globeY
  })

  return (
    <group ref={groupRef}>
      {/* Removed InnerCore and ConstellationLines for a clean, pure aesthetic */}
      {GLOBE_CARDS.map((t, i) => (
        <PhotoCard key={i} index={i} url={urls[i % urls.length]} position={t.position} quaternion={t.quaternion} />
      ))}
    </group>
  )
}

function CameraRig({ animState }) {
  const { camera } = useThree()
  useFrame(() => { camera.position.z = THREE.MathUtils.lerp(camera.position.z, animState.current.cameraZ, 0.08) })
  return null
}

export default function GlobeSection() {
  const containerRef = useRef(null)
  const animState = useRef({ globeY: 0, cameraZ: CAMERA_Z })
  const urls = useMemo(() => Array.from({ length: 12 }, (_, i) => `/photos/photo${i + 1}.jpg`),[])

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { 
          trigger: containerRef.current, 
          start: 'top top', 
          end: () => `+=${window.innerHeight * 2.5}`, 
          pin: true, 
          scrub: 1
        }
      })
      
      tl.to(animState.current, { cameraZ: 2.0, duration: 1, ease: 'power2.inOut' }, 0)
      tl.to(animState.current, { globeY: Math.PI * 3, duration: 1, ease: 'power2.inOut' }, 0)
      
      const textElems = gsap.utils.toArray('.hero-text-elem')
      tl.fromTo(textElems, 
        { opacity: 0, y: 50, scale: 0.9 }, 
        { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out' }, 
        0.2
      )
    }, containerRef)
    return () => ctx.revert()
  },[])

  return (
    <div ref={containerRef} id="globe" className="relative h-screen w-full overflow-hidden bg-[#030108]">
      <AnimatedBackground />
      <div className="absolute inset-0 z-10 pointer-events-none">
        <Canvas gl={{ antialias: true, alpha: true }} camera={{ position:[0, 0, CAMERA_Z], fov: 45, near: 0.1, far: 200 }} dpr={[1, 2]}>
          <CameraRig animState={animState} />
          <ambientLight intensity={1.5} />
          <directionalLight position={[10, 10, 10]} intensity={2.5} color="#fff5e6" />
          <MasterGlobe urls={urls} animState={animState} />
        </Canvas>
      </div>

      <div className="pointer-events-none absolute inset-0 z-[20] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        <div className="hero-text-elem text-xs md:text-sm font-semibold uppercase tracking-[0.6em] text-[#C9A84C] text-glow mb-6 drop-shadow-xl">
          Not just Moments, but Memories
        </div>
        <h1 className="hero-text-elem text-[clamp(4.5rem,12vw,16rem)] text-white italic tracking-tighter drop-shadow-[0_10px_40px_rgba(0,0,0,0.9)] text-glow-white leading-none mb-8" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
          Preksha,
        </h1>
        <div className="hero-text-elem text-lg md:text-2xl font-light text-[#d4d4d4] tracking-[0.3em] uppercase drop-shadow-lg">
          Somehow, everything here leads back to you.
        </div>
      </div>
    </div>
  )
}