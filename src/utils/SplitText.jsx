import React from 'react'

export const SplitText = ({ text, type = 'words', className, style }) => {
  if (type === 'chars') {
    return (
      <div className={`flex flex-wrap ${className}`} style={style}>
        {text.split(' ').map((word, wordIdx) => (
          // Removed overflow-hidden so cinematic text-shadows don't get clipped into squares!
          <span key={wordIdx} className="inline-flex pb-2 mr-[0.25em]">
            {word.split('').map((char, charIdx) => (
              <span key={charIdx} className="inline-flex pb-2">
                <span className="char-inner inline-block will-change-transform will-change-opacity">{char}</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    )
  }

  return (
    <div className={`flex flex-wrap ${className}`} style={style}>
      {text.split(' ').map((word, i) => (
        <span key={i} className="inline-flex pb-2 mr-[0.3em]">
          <span className="word-inner inline-block will-change-transform will-change-opacity">{word}</span>
        </span>
      ))}
    </div>
  )
}