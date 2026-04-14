import React, { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  const linksRef = useRef([])
  const bgRef = useRef(null)

  const navItems =[
    { num: '01', title: 'Our Genesis', subtitle: 'Where it began', href: '#globe' },
    { num: '02', title: 'The Journey', subtitle: 'Through time & space', href: '#story' },
    { num: '03', title: 'The Promise', subtitle: 'Forever & always', href: '#proposal' },
  ]

  useEffect(() => {
    if (!menuRef.current) return

    if (isOpen) {
      document.body.style.overflow = 'hidden'
      
      // Lightning fast menu expansion
      gsap.to(menuRef.current, { 
        clipPath: 'circle(150% at 100% 0%)', 
        duration: 0.6, 
        ease: 'power3.inOut',
        display: 'flex'
      })
      
      // Fast staggered link reveal
      gsap.fromTo(linksRef.current, 
        { y: 50, opacity: 0, rotateX: 10 },
        { y: 0, opacity: 1, rotateX: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out', delay: 0.2 }
      )

      if(bgRef.current) {
        gsap.fromTo(bgRef.current, 
          { opacity: 0, scale: 0.8 }, 
          { opacity: 0.15, scale: 1, duration: 1, ease: 'power2.out' }
        )
      }
    } else {
      document.body.style.overflow = ''
      gsap.to(menuRef.current, { 
        clipPath: 'circle(0% at 100% 0%)', 
        duration: 0.5, 
        ease: 'power3.inOut',
        onComplete: () => { if (menuRef.current) menuRef.current.style.display = 'none' }
      })
    }
  }, [isOpen])

  const handleNav = (href) => {
    setIsOpen(false)
    setTimeout(() => {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
    }, 500) 
  }

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-[9999] flex items-center justify-between px-6 md:px-12 py-8 pointer-events-none mix-blend-difference">
        <div className="text-2xl md:text-3xl text-[#C9A84C] italic font-semibold tracking-[0.2em] pointer-events-auto cursor-pointer select-none" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
          D & P
        </div>
        
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="pointer-events-auto flex items-center gap-4 cursor-pointer group p-4 -mr-4 bg-transparent"
        >
          <span className="text-xs md:text-sm uppercase tracking-[0.3em] text-[#C9A84C] font-semibold transition-all duration-300">
            {isOpen ? 'Close' : 'Menu'}
          </span>
          <div className="flex flex-col gap-[6px] relative w-10 h-5 justify-center">
            <div className={`w-full h-[2px] bg-[#C9A84C] transition-all duration-300 absolute ${isOpen ? 'rotate-45' : '-translate-y-2'}`} />
            <div className={`h-[2px] bg-[#C9A84C] transition-all duration-300 absolute right-0 ${isOpen ? 'w-0 opacity-0' : 'w-full opacity-100 group-hover:w-1/2'}`} />
            <div className={`w-full h-[2px] bg-[#C9A84C] transition-all duration-300 absolute ${isOpen ? '-rotate-45' : 'translate-y-2'}`} />
          </div>
        </button>
      </nav>

      {/* FULLSCREEN OVERLAY */}
      <div 
        ref={menuRef}
        className="fixed inset-0 z-[9000] bg-[#030108]/98 backdrop-blur-3xl hidden flex-col justify-center px-6 md:px-32"
        style={{ clipPath: 'circle(0% at 100% 0%)' }}
      >
        <div ref={bgRef} className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
          <div className="w-[80vw] h-[80vw] md:w-[40vw] md:h-[40vw] bg-[#C9A84C] blur-[200px] rounded-full" />
        </div>

        <div className="flex flex-col gap-8 md:gap-16 relative z-10 w-full max-w-7xl mx-auto">
          {navItems.map((item, i) => (
            <div key={item.num} onClick={() => handleNav(item.href)} className="group cursor-pointer flex flex-col items-start w-fit">
              <div className="overflow-hidden p-2">
                <div ref={el => linksRef.current[i] = el} className="flex items-end gap-6 md:gap-12 origin-bottom-left">
                  <span className="text-[#C9A84C] text-sm md:text-xl tracking-[0.4em] font-light opacity-50 group-hover:opacity-100 transition-opacity duration-300 mb-2 md:mb-6">
                    {item.num}
                  </span>
                  <div className="relative">
                    <span className="block text-white text-5xl md:text-8xl lg:text-[9rem] leading-none italic transition-all duration-500 group-hover:text-[#C9A84C] group-hover:translate-x-4" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
                      {item.title}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}