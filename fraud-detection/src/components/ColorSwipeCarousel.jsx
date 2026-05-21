import { useState, useEffect, useCallback } from 'react'

const SLIDES = [
  {
    name: 'Yellow',
    color: '#FACC15',
    text: '#1a1400',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=80',
    caption: 'Monitor transactions in real time',
  },
  {
    name: 'White',
    color: '#F8FAFC',
    text: '#0f172a',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=80',
    caption: 'Analyze patterns from your laptop',
  },
  {
    name: 'Red',
    color: '#EF4444',
    text: '#fff',
    image: 'https://images.unsplash.com/photo-1525547719571-a2d4ac9102ee?w=1200&q=80',
    caption: 'Stop fraud before it spreads',
  },
  {
    name: 'Blue',
    color: '#2563EB',
    text: '#fff',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80',
    caption: 'Team up on smarter detection',
  },
  {
    name: 'Purple',
    color: '#7C3AED',
    text: '#fff',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=80',
    caption: 'Press forward with confidence',
  },
]

const INTERVAL_MS = 4500

export default function ColorSwipeCarousel({ compact = false }) {
  const [index, setIndex] = useState(0)
  const [touchStart, setTouchStart] = useState(null)

  const goTo = useCallback((i) => {
    setIndex(((i % SLIDES.length) + SLIDES.length) % SLIDES.length)
  }, [])

  const next = useCallback(() => goTo(index + 1), [goTo, index])
  const prev = useCallback(() => goTo(index - 1), [goTo, index])

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length)
    }, INTERVAL_MS)
    return () => clearInterval(timer)
  }, [])

  function onTouchStart(e) {
    setTouchStart(e.touches[0].clientX)
  }

  function onTouchEnd(e) {
    if (touchStart == null) return
    const diff = touchStart - e.changedTouches[0].clientX
    if (diff > 50) next()
    else if (diff < -50) prev()
    setTouchStart(null)
  }

  const slide = SLIDES[index]

  return (
    <div
      className={`color-swipe-carousel${compact ? ' color-swipe-carousel--compact' : ''}`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ '--slide-accent': slide.color, '--slide-text': slide.text }}
    >
      <div className="color-swipe-track">
        {SLIDES.map((s, i) => (
          <div
            key={s.name}
            className={`color-swipe-slide${i === index ? ' is-active' : ''}`}
            style={{ '--slide-accent': s.color, '--slide-text': s.text }}
            aria-hidden={i !== index}
          >
            <img src={s.image} alt="" decoding="async" />
            <div className="color-swipe-overlay" />
            <div className="color-swipe-caption">
              <span className="color-swipe-badge">{s.name}</span>
              <p>{s.caption}</p>
            </div>
          </div>
        ))}
      </div>

      <button type="button" className="color-swipe-arrow color-swipe-arrow--prev" onClick={prev} aria-label="Previous slide">
        ‹
      </button>
      <button type="button" className="color-swipe-arrow color-swipe-arrow--next" onClick={next} aria-label="Next slide">
        ›
      </button>

      <div className="color-swipe-dots">
        {SLIDES.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={`color-swipe-dot${i === index ? ' is-active' : ''}`}
            style={{ '--dot-color': s.color }}
            onClick={() => goTo(i)}
            aria-label={`Go to ${s.name} slide`}
            aria-current={i === index}
          />
        ))}
      </div>
    </div>
  )
}
