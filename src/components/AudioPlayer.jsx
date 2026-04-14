import React, { useState, useRef, useEffect } from 'react'

export default function AudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false)
  const[hasInteracted, setHasInteracted] = useState(false)
  const audioRef = useRef(null)

  useEffect(() => {
    const audio = new Audio('/song.mp3') // Ensure this file exists in your public folder
    audio.loop = true
    audio.volume = 0.3 
    audioRef.current = audio
    return () => { audio.pause(); audio.src = ''; }
  },[])

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current.play()
        .then(() => { setIsPlaying(true); setHasInteracted(true); })
        .catch(err => console.error("Audio interaction required.", err))
    }
  }

  return (
    <div className="fixed bottom-8 right-8 z-[9000] group pointer-events-auto">
      {!hasInteracted && !isPlaying && (
        <div className="absolute right-20 top-1/2 -translate-y-1/2 whitespace-nowrap bg-[#030108]/90 border border-[#C9A84C]/40 text-[#C9A84C] text-xs uppercase tracking-[0.3em] px-5 py-3 rounded-full backdrop-blur-xl animate-pulse shadow-[0_0_20px_rgba(201,168,76,0.2)]">
          Play This Song
        </div>
      )}
      <div className={`absolute inset-0 rounded-full border border-[#C9A84C] transition-all duration-1000 ${isPlaying ? 'animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-40' : 'opacity-0'}`} />
      
      <button 
        onClick={togglePlay}
        className="relative flex items-center justify-center w-16 h-16 rounded-full bg-[#030108]/95 border border-[#C9A84C]/50 backdrop-blur-2xl transition-transform duration-300 hover:scale-110 shadow-[0_0_25px_rgba(201,168,76,0.3)] overflow-hidden"
      >
        <div className={`absolute inset-0 bg-gradient-to-tr from-[#C9A84C]/20 to-transparent transition-opacity duration-500 ${isPlaying ? 'opacity-100' : 'opacity-0'}`} />
        {isPlaying ? (
          <div className="relative flex items-end justify-center gap-[4px] h-6 z-10">
            <div className="w-[3px] bg-[#C9A84C] rounded-t-sm animate-[bounce_0.8s_infinite_ease-in-out]" style={{ animationDelay: '0.0s', height: '100%' }} />
            <div className="w-[3px] bg-[#C9A84C] rounded-t-sm animate-[bounce_0.8s_infinite_ease-in-out]" style={{ animationDelay: '0.2s', height: '60%' }} />
            <div className="w-[3px] bg-[#C9A84C] rounded-t-sm animate-[bounce_0.8s_infinite_ease-in-out]" style={{ animationDelay: '0.4s', height: '80%' }} />
          </div>
        ) : (
          <svg viewBox="0 0 24 24" className="relative z-10 w-7 h-7 fill-[#C9A84C] ml-1 transition-transform group-hover:scale-110"><path d="M8 5v14l11-7z" /></svg>
        )}
      </button>
    </div>
  )
}