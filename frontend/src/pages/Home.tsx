import { AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { CtaSection } from '../components/cta'
import { SectionDivider } from '../components/divider'
import { Features } from '../components/features'
import { Footer } from '../components/footer'
import { Hero } from '../components/hero'
import { Preloader } from '../components/preloader'

export default function Home() {
  const [showPreloader, setShowPreloader] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShowPreloader(false), 2800)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <AnimatePresence mode="wait">
        {showPreloader && <Preloader />}
      </AnimatePresence>
      <Hero />
      <SectionDivider label="What We're Building" />
      <Features />
      <SectionDivider label="Get Started" />
      <CtaSection />
      <Footer />
    </>
  )
}
