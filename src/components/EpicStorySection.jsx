import React, { useLayoutEffect, useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from '../utils/SplitText'

gsap.registerPlugin(ScrollTrigger)

// =========================================================================
// 1. THE 3D PARALLAX ENVIRONMENT (No CSS Bounding Box Bugs Here!)
// =========================================================================

function GlobalFireflies({ animState }) {
  const meshRef = useRef()
  const count = 2000 
  const dummy = useMemo(() => new THREE.Object3D(),[])
  const fireflies = useMemo(() => Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 150, y: (Math.random() - 0.5) * 200, z: (Math.random() - 0.5) * 80 - 10,
    speed: Math.random() * 0.04 + 0.01, orbit: Math.random() * Math.PI * 2
  })),[])

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const time = clock.getElapsedTime()
    const p = animState.current.progress

    fireflies.forEach((fly, i) => {
      let newY = fly.y + (time * fly.speed * 15) + (p * 120 * fly.speed)
      if (newY > 100) newY = -100
      dummy.position.set(fly.x + Math.cos(time + fly.orbit) * 3, newY, fly.z + Math.sin(time + fly.orbit) * 3)
      dummy.scale.setScalar(Math.random() > 0.95 ? 0.3 : 0.08)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#C9A84C" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  )
}

function MasterMorphingSystem({ animState }) {
  const meshRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(),[])
  const colorObj = useMemo(() => new THREE.Color(),[])
  const PARTICLE_COUNT = 8000 

  const formations = useMemo(() => {
    const temp =[]
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const phi1 = Math.acos(-1 + (2 * i) / PARTICLE_COUNT)
      const theta1 = Math.sqrt(PARTICLE_COUNT * Math.PI) * phi1
      const pos1 = new THREE.Vector3().setFromSphericalCoords(25 + Math.random()*8, phi1, theta1)

      const t = (i / PARTICLE_COUNT) * Math.PI * 14
      const arm = i % 2 === 0 ? 0 : Math.PI
      const pos2 = new THREE.Vector3(Math.cos(t + arm) * 35, (i / PARTICLE_COUNT - 0.5) * 250, Math.sin(t + arm) * 35)

      const pos3 = new THREE.Vector3((Math.random()-0.5)*350, (Math.random()-0.5)*350, (Math.random()-0.5)*200 - 50)

      const angle = (i / PARTICLE_COUNT) * Math.PI * 2 * 3
      const r4 = 60 + Math.random() * 5
      const pos4 = new THREE.Vector3(Math.cos(angle)*r4, Math.sin(angle)*r4, (Math.random()-0.5)*10)

      const u = Math.random() * Math.PI * 2
      const v = Math.random() * Math.PI
      const x = 16 * Math.pow(Math.sin(v), 3) * Math.sin(u)
      const y = 13 * Math.cos(v) - 5 * Math.cos(2*v) - 2 * Math.cos(3*v) - Math.cos(4*v)
      const pos5 = new THREE.Vector3(x * 2.5, y * 2.5, 16 * Math.pow(Math.sin(v), 3) * Math.cos(u) * 2.5)

      temp.push({ pos1, pos2, pos3, pos4, pos5, offset: Math.random() * Math.PI * 2 })
    }
    return temp
  },[])

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const p = animState.current.progress
    const time = clock.getElapsedTime()

    meshRef.current.rotation.y = time * 0.15
    meshRef.current.rotation.z = Math.sin(time * 0.08) * 0.15

    let stage = 0, localP = 0
    if (p < 0.25) { stage = 0; localP = p / 0.25; }
    else if (p < 0.5) { stage = 1; localP = (p - 0.25) / 0.25; }
    else if (p < 0.75) { stage = 2; localP = (p - 0.5) / 0.25; }
    else { stage = 3; localP = Math.min((p - 0.75) / 0.25, 1); }

    const ease = localP < 0.5 ? 2 * localP * localP : -1 + (4 - 2 * localP) * localP
    const colors =['#C9A84C', '#FFF5E6', '#6a82a8', '#ffaa00', '#ff2a4d']
    const currentColor = new THREE.Color(colors[stage]).lerp(new THREE.Color(colors[stage + 1]), ease)

    formations.forEach((form, i) => {
      let currentPos = new THREE.Vector3()
      if (stage === 0) currentPos.lerpVectors(form.pos1, form.pos2, ease)
      else if (stage === 1) currentPos.lerpVectors(form.pos2, form.pos3, ease)
      else if (stage === 2) currentPos.lerpVectors(form.pos3, form.pos4, ease)
      else currentPos.lerpVectors(form.pos4, form.pos5, ease)

      currentPos.multiplyScalar(1 + Math.sin(time * 3 + form.offset) * 0.06) 
      dummy.position.copy(currentPos)
      dummy.scale.setScalar(stage === 3 && ease > 0.5 ? 1.8 : 1)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
      
      colorObj.copy(currentColor)
      meshRef.current.setColorAt(i, colorObj)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
    if(meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[null, null, PARTICLE_COUNT]}>
      <sphereGeometry args={[0.15, 4, 4]} />
      <meshBasicMaterial transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  )
}

function UniqueBoxEffects({ animState }) {
  const box1Ref = useRef(); const box2Ref = useRef(); const box3Ref = useRef(); const box4Ref = useRef(); const box5Ref = useRef()

  const diamonds = useMemo(() => Array.from({length: 25}, () => ({ 
    pos:[(Math.random()-0.5)*80, (Math.random()-0.5)*80, (Math.random()-0.5)*30],
    rot:[Math.random()*Math.PI, Math.random()*Math.PI, 0],
    speed: Math.random()*0.8 + 0.2, scale: Math.random() * 2 + 0.5
  })),[])

  const rings = useMemo(() => Array.from({length: 20}, (_, i) => ({ 
    z: -150 + i * 10, radius: 12 + Math.random()*8, rx: Math.random() * 0.5 - 0.25
  })),[])

  useFrame(({ clock }) => {
    const p = animState.current.progress
    const t = clock.getElapsedTime()
    const getVis = (center) => Math.max(0, 1 - Math.abs(p - center) / 0.2) 

    if(box1Ref.current) {
      const vis = getVis(0.0)
      box1Ref.current.scale.setScalar(vis * 1.5)
      box1Ref.current.rotation.x = t * 0.4
      box1Ref.current.rotation.y = t * 0.5
      box1Ref.current.visible = vis > 0.01
    }

    if(box2Ref.current) {
      const vis = getVis(0.25)
      box2Ref.current.scale.setScalar(vis * (1 + Math.sin(t)*0.1))
      box2Ref.current.rotation.y = t * 0.3
      box2Ref.current.visible = vis > 0.01
      box2Ref.current.children.forEach((child, i) => {
        child.rotation.x += diamonds[i].speed * 0.08
        child.rotation.y += diamonds[i].speed * 0.08
      })
    }

    if(box3Ref.current) {
      const vis = getVis(0.5)
      box3Ref.current.scale.setScalar(vis)
      box3Ref.current.rotation.z = t * 0.2
      box3Ref.current.visible = vis > 0.01
      box3Ref.current.children.forEach((child) => {
        child.position.z += 2.0 
        if(child.position.z > 20) child.position.z = -150
      })
    }

    if(box4Ref.current) {
      const vis = getVis(0.75)
      box4Ref.current.scale.setScalar(vis * (1 + Math.sin(t*5)*0.08))
      box4Ref.current.rotation.y = t * 0.5
      box4Ref.current.visible = vis > 0.01
    }

    if(box5Ref.current) {
      const vis = getVis(1.0)
      box5Ref.current.visible = vis > 0.01
      box5Ref.current.children.forEach((child, i) => {
        const scale = ((t * 2.5 + i * 1.5) % 4) * vis
        child.scale.setScalar(scale + 0.1)
        child.rotation.x = t * 0.2 + i
        child.rotation.y = t * 0.2 + i
        child.material.opacity = (1 - scale/4) * vis * 0.8
      })
    }
  })

  return (
    <group>
      <group ref={box1Ref}>
        <mesh><torusGeometry args={[18, 0.15, 16, 100]} /><meshBasicMaterial color="#C9A84C" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>
        <mesh rotation={[Math.PI/2, 0, 0]}><torusGeometry args={[14, 0.1, 16, 100]} /><meshBasicMaterial color="#FFF5E6" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>
        <mesh rotation={[0, Math.PI/2, 0]}><torusGeometry args={[10, 0.2, 16, 100]} /><meshBasicMaterial color="#C9A84C" wireframe transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>
        <mesh><icosahedronGeometry args={[5, 1]} /><meshBasicMaterial color="#C9A84C" wireframe transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>
      </group>

      <group ref={box2Ref}>
        {diamonds.map((d, i) => (
          <mesh key={i} position={d.pos} rotation={d.rot} scale={d.scale}>
            <octahedronGeometry args={[3, 0]} />
            <meshBasicMaterial color="#C9A84C" wireframe transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
      </group>

      <group ref={box3Ref}>
        {rings.map((r, i) => (
          <mesh key={i} position={[0, 0, r.z]} rotation={[r.rx, 0, 0]}>
            <torusGeometry args={[r.radius, 0.05, 8, 64]} />
            <meshBasicMaterial color="#82a3d9" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
      </group>

      <group ref={box4Ref} position={[20, 0, -30]}>
        <mesh>
          <sphereGeometry args={[18, 32, 32]} />
          <meshBasicMaterial color="#ffaa00" transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <mesh scale={1.2}>
          <icosahedronGeometry args={[18, 2]} />
          <meshBasicMaterial color="#ffaa00" wireframe transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      <group ref={box5Ref}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i}>
            <torusGeometry args={[20, 0.4, 16, 100]} />
            <meshBasicMaterial color="#ff2a4d" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function DynamicCamera() {
  const { camera } = useThree()
  useFrame(() => {
    const time = Date.now() * 0.001
    camera.position.lerp(new THREE.Vector3(Math.sin(time * 0.4) * 3, Math.cos(time * 0.3) * 3, 12), 0.05)
    camera.lookAt(0, 0, -40)
  })
  return null
}

// =========================================================================
// 2. ISOLATED TEXT SCENE BLOCK 
// =========================================================================
function TextSceneBlock({ data, index }) {
  const blockRef = useRef(null)
  const titleWrapperRef = useRef(null)

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      const words = titleWrapperRef.current.querySelectorAll('.word-inner, .char-inner')
      const subText = blockRef.current.querySelectorAll('.sub-text')
      
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: blockRef.current,
          start: 'top 90%',
          end: 'bottom 20%',
          scrub: 1.5,
        }
      })

      if (data.animType === 'rise') {
        tl.fromTo(words, { y: 150, opacity: 0, filter: 'blur(30px)', scale: 0.6, rotateZ: 5 }, { y: 0, opacity: 1, filter: 'blur(0px)', scale: 1, rotateZ: 0, duration: 2.5, stagger: 0.08, ease: 'power4.out' }, 0)
      } else if (data.animType === 'flyIn') {
        tl.fromTo(words, { x: -200, opacity: 0, skewX: 60, skewY: 10, filter: 'blur(15px)' }, { x: 0, opacity: 1, skewX: 0, skewY: 0, filter: 'blur(0px)', duration: 2.5, stagger: 0.04, ease: 'back.out(1.4)' }, 0)
      } else if (data.animType === 'flip') {
        tl.fromTo(words, { rotateX: -120, y: 100, opacity: 0, transformOrigin: '50% 100% -50px' }, { rotateX: 0, y: 0, opacity: 1, duration: 2.5, stagger: 0.06, ease: 'power3.out' }, 0)
      } else if (data.animType === 'scale') {
        tl.fromTo(words, { scale: 4, opacity: 0, filter: 'blur(25px)', letterSpacing: '0.5em' }, { scale: 1, opacity: 1, filter: 'blur(0px)', letterSpacing: 'normal', duration: 2.5, stagger: 0.1, ease: 'expo.out' }, 0)
      } else if (data.animType === 'float') {
        tl.fromTo(words, { y: -150, opacity: 0, scale: 0.5, rotateY: 45 }, { y: 0, opacity: 1, scale: 1, rotateY: 0, duration: 3, stagger: 0.1, ease: 'elastic.out(1, 0.5)' }, 0)
      }

      tl.fromTo(subText, { opacity: 0, y: 60, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 2, stagger: 0.3, ease: 'power3.out' }, 0.5)

    }, blockRef)
    return () => ctx.revert()
  }, [data])

  const alignClass = data.align === 'center' ? 'items-center text-center' : data.align === 'left' ? 'items-start text-left pl-6 md:pl-[10vw]' : 'items-end text-right pr-6 md:pr-[10vw]'

  return (
    <div ref={blockRef} className={`relative min-h-[160vh] py-32 w-full flex flex-col justify-center overflow-visible ${alignClass}`}>
      
      {/* HTML Content */}
      <div className="relative z-10 max-w-5xl">
        {data.preTitle && <p className="sub-text text-lg md:text-2xl text-[#C9A84C] tracking-[0.8em] uppercase mb-8 font-bold text-glow drop-shadow-xl">{data.preTitle}</p>}
        
        <div ref={titleWrapperRef}>
          <SplitText 
            text={data.title} type={data.type} 
            className={`text-[clamp(3.5rem,8vw,8rem)] font-light italic leading-tight drop-shadow-2xl ${data.align === 'center' ? 'justify-center' : data.align === 'right' ? 'justify-end' : ''}`} 
            style={{ fontFamily: '"Cormorant Garamond", serif', color: data.titleColor, textShadow: `0 0 50px ${data.glowColor}` }} 
          />
        </div>

        {data.desc && <p className="sub-text text-lg md:text-3xl font-light text-[#d4d4d4] tracking-widest leading-relaxed mt-12 max-w-3xl drop-shadow-lg">{data.desc}</p>}
        {data.postDesc && <p className="sub-text text-2xl md:text-6xl font-black text-[#ff2a4d] tracking-[0.4em] mt-24 text-glow-crimson uppercase drop-shadow-2xl">{data.postDesc}</p>}
      </div>
    </div>
  )
}

// =========================================================================
// 3. MAIN EXPORT
// =========================================================================
export default function EpicStorySection() {
  const containerRef = useRef(null)
  const animState = useRef({ progress: 0 })

 const storyData =[
  { align: 'center', type: 'words', animType: 'rise', preTitle: '2024. And somehow, it became ours.', title: 'Everyday things, but with you.', titleColor: '#FFF5E6', glowColor: 'rgba(201,168,76,0.8)' },

  { align: 'left', type: 'chars', animType: 'flyIn', title: 'Random snaps, random talks.', desc: 'And yet, they somehow became the best parts of my day.', titleColor: '#FFF5E6', glowColor: 'rgba(201,168,76,0.6)' },

  { align: 'right', type: 'words', animType: 'flip', title: 'Time just passed with you.', desc: "Nothing dramatic, nothing planned, just moments that stayed.", titleColor: '#82a3d9', glowColor: 'rgba(106,130,168,0.8)' },

  { align: 'left', type: 'words', animType: 'scale', title: 'And now here you are.', desc: 'Exams in a couple of days, still showing up and doing your best like you always do.', titleColor: '#ffaa00', glowColor: 'rgba(255,170,0,0.7)' },

  { align: 'center', type: 'chars', animType: 'float', preTitle: 'Somewhere in all of this.', title: 'I fell for you.', postDesc: 'And I still do, just as simply as that.', titleColor: '#FFF5E6', glowColor: 'rgba(255,42,77,0.8)' }
]

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      gsap.to(animState.current, {
        progress: 1, ease: 'none', scrollTrigger: { trigger: containerRef.current, start: 'top top', end: 'bottom bottom', scrub: 0.1 }
      })
    }, containerRef)
    return () => ctx.revert()
  },[])

  return (
    <div ref={containerRef} id="story" className="relative w-full bg-[#030108]">
      
      {/* PERFECTLY CLEAN 3D ENVIRONMENT */}
      <div className="absolute inset-0 z-0 pointer-events-none" style={{ clipPath: 'inset(0 0 0 0)' }}>
        <div className="fixed top-0 left-0 w-full h-[100dvh] overflow-hidden">
          <Canvas gl={{ antialias: true, alpha: true }} dpr={[1, 1.5]}>
            <DynamicCamera />
            <GlobalFireflies animState={animState} />
            <MasterMorphingSystem animState={animState} />
            <UniqueBoxEffects animState={animState} />
          </Canvas>
          <div className="absolute inset-0 bg-gradient-to-b from-[#030108] via-transparent to-[#030108] pointer-events-none opacity-40" />
        </div>
      </div>

      {/* HTML CONTENT SCROLL BLOCKS */}
      <div className="relative z-10 w-full text-white pointer-events-none pt-[15vh] pb-[15vh] overflow-visible">
        {storyData.map((data, i) => <TextSceneBlock key={i} data={data} index={i} />)}
      </div>
    </div>
  )
}