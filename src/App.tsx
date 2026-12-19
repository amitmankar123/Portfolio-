import { AnimatePresence, LayoutGroup, MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes, useMatch } from 'react-router'
import { ThemeProvider } from './hooks/useTheme'
import { LenisProvider } from './hooks/useLenis'
import { AppReadyProvider } from './hooks/useAppReady'
import { ToastProvider } from './components/Toast'
import { projects } from './data/projects'

import LiquidCursor from './components/cursor/LiquidCursor'
import Preloader from './components/Preloader'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import ProjectModal from './components/ProjectModal'

import Hero from './sections/Hero'
import About from './sections/About'
import Work from './sections/Work'
import Skills from './sections/Skills'
import Services from './sections/Services'
import Experience from './sections/Experience'
import Testimonials from './sections/Testimonials'
import Contact from './sections/Contact'
import Footer from './sections/Footer'

function Home() {
  const match = useMatch('/work/:slug')
  const slug = match?.params.slug
  const project = slug ? projects.find((p) => p.slug === slug) : undefined
  if (slug && !project) return <Navigate to="/" replace />

  return (
    <LayoutGroup>
      <Preloader />
      <ScrollProgress />
      <Navbar />

      <main id="main" aria-hidden={project ? true : undefined}>
        <Hero />
        <About />
        <Work />
        <Skills />
        <Services />
        <Experience />
        <Testimonials />
        <Contact />
      </main>
      <Footer />

      <AnimatePresence>{project && <ProjectModal key="case-study" project={project} />}</AnimatePresence>
    </LayoutGroup>
  )
}

export default function App() {
  return (
    // reducedMotion="user" → Framer Motion skips transform animations when the OS asks for less motion
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <LenisProvider>
          <AppReadyProvider>
            <ToastProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="*" element={<Home />} />
                </Routes>
              </BrowserRouter>
              <LiquidCursor />
              <div className="grain" aria-hidden="true" />
            </ToastProvider>
          </AppReadyProvider>
        </LenisProvider>
      </ThemeProvider>
    </MotionConfig>
  )
}
