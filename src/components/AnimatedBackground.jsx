import React, { useEffect, useRef } from 'react'

export default function AnimatedBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrameId
    
    let stars =[]
    let shootingStars =[]

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      initStars()
    }

    const initStars = () => {
      stars =[]
      const starCount = window.innerWidth > 768 ? 400 : 200
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 1.5,
          opacity: Math.random(),
          speed: (Math.random() * 0.05) + 0.01,
          twinkleDir: Math.random() > 0.5 ? 1 : -1,
          color: Math.random() > 0.8 ? '#C9A84C' : '#FFFFFF'
        })
      }
    }

    const createShootingStar = () => {
      if (Math.random() > 0.98) {
        shootingStars.push({
          x: Math.random() * canvas.width * 1.5,
          y: -10,
          length: Math.random() * 80 + 30,
          speed: Math.random() * 10 + 15,
          opacity: 1,
          thickness: Math.random() * 2 + 0.5
        })
      }
    }

    const draw = () => {
      // Create trailing effect for shooting stars
      ctx.fillStyle = 'rgba(3, 1, 8, 0.3)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // Draw standard stars
      stars.forEach(star => {
        star.opacity += star.speed * star.twinkleDir
        if (star.opacity >= 1) star.twinkleDir = -1
        if (star.opacity <= 0.1) star.twinkleDir = 1

        ctx.beginPath()
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        ctx.fillStyle = star.color === '#C9A84C' 
          ? `rgba(201, 168, 76, ${star.opacity})` 
          : `rgba(255, 255, 255, ${star.opacity * 0.6})`
        ctx.fill()
      })

      // Update and draw shooting stars
      createShootingStar()
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        let s = shootingStars[i]
        s.x -= s.speed
        s.y += s.speed * 0.6
        s.opacity -= 0.015

        if (s.opacity <= 0) {
          shootingStars.splice(i, 1)
          continue
        }

        const gradient = ctx.createLinearGradient(s.x, s.y, s.x + s.length, s.y - s.length * 0.6)
        gradient.addColorStop(0, `rgba(255, 255, 255, ${s.opacity})`)
        gradient.addColorStop(0.3, `rgba(201, 168, 76, ${s.opacity * 0.8})`)
        gradient.addColorStop(1, 'rgba(3, 1, 8, 0)')

        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(s.x + s.length, s.y - s.length * 0.6)
        ctx.lineWidth = s.thickness
        ctx.strokeStyle = gradient
        ctx.stroke()
      }

      animationFrameId = requestAnimationFrame(draw)
    }

    window.addEventListener('resize', resize)
    resize()
    draw()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationFrameId)
    }
  },[])

  return (
    <div className="absolute inset-0 z-[-1] pointer-events-none bg-[#030108]">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,10,40,0.2)_0%,transparent_100%)]" />
    </div>
  )
}