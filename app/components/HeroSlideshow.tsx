'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'

const slides = [
  { src: '/images/slide8.jpeg', alt: 'Hair styling work 1' },
  { src: '/images/slide1.jpeg', alt: 'Hair styling work 2' },
  { src: '/images/slide2.jpeg', alt: 'Hair styling work 2' },
  { src: '/images/slide3.jpeg', alt: 'Hair styling work 3' },
  { src: '/images/slide4.jpeg', alt: 'Hair styling work 4' },
  { src: '/images/slide5.jpeg', alt: 'Hair styling work 5' },
  { src: '/images/slide6.jpeg', alt: 'Hair styling work 6' },
  { src: '/images/slide7.jpeg', alt: 'Hair styling work 7' },
]

export default function HeroSlideshow() {
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 4000) // Change slide every 4 seconds

    return () => clearInterval(timer)
  }, [])

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      <div className="relative h-80 sm:h-96 md:h-[32rem] overflow-hidden rounded-lg shadow-2xl bg-gradient-to-br from-gray-800 to-gray-900">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <Image
              src={slides[currentSlide].src}
              alt={slides[currentSlide].alt}
              width={800}
              height={600}
              className="object-contain max-w-full max-h-full rounded-lg"
              priority={currentSlide === 0}
              sizes="(max-width: 768px) 90vw, (max-width: 1200px) 80vw, 70vw"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation dots */}
      <div className="flex justify-center space-x-2 mt-4">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? 'bg-pink-500 scale-125'
                : 'bg-gray-400 hover:bg-gray-300'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="text-center mt-2">
        <span className="text-xs text-gray-400">
          {currentSlide + 1} / {slides.length}
        </span>
      </div>
    </div>
  )
}