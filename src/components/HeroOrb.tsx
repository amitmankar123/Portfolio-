import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial } from '@react-three/drei'
import { useEffect, useRef, useState } from 'react'
import type { Mesh } from 'three'
import { cssVar } from '../lib/device'

type Palette = { a1: string; a2: string; a3: string; light: boolean }

const readPalette = (): Palette => ({
  a1: cssVar('--a1') || '#7c5cff',
  a2: cssVar('--a2') || '#00e5ff',
  a3: cssVar('--a3') || '#ff4d9d',
  light: document.documentElement.classList.contains('light'),
})

// Pointer position shared across the page (-1..1), not just over the canvas
const pointer = { x: 0, y: 0 }

function Blob({ palette }: { palette: Palette }) {
  const mesh = useRef<Mesh>(null)
  useFrame((_, dt) => {
    const m = mesh.current
    if (!m) return
    const k = 1 - Math.pow(0.04, dt) // smooth, frame-rate independent
    m.rotation.y += dt * 0.18
    m.rotation.x += (pointer.y * 0.5 - m.rotation.x) * k
    m.rotation.z += (-pointer.x * 0.3 - m.rotation.z) * k
    m.position.x += (pointer.x * 0.35 - m.position.x) * k
    m.position.y += (pointer.y * 0.25 - m.position.y) * k
  })
  return (
    <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
      <mesh ref={mesh} scale={1.55}>
        <icosahedronGeometry args={[1, 48]} />
        <MeshDistortMaterial
          color={palette.light ? '#ffffff' : '#c9c2ff'}
          distort={0.42}
          speed={1.8}
          roughness={0.12}
          metalness={palette.light ? 0.05 : 0.35}
        />
      </mesh>
    </Float>
  )
}

/** Floating, distorting iridescent blob lit by the theme accents. Reacts to the mouse. */
export default function HeroOrb() {
  const [palette, setPalette] = useState<Palette>(readPalette)
  const [visible, setVisible] = useState(true)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onTheme = () => setPalette(readPalette())
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('themechange', onTheme)
    window.addEventListener('pointermove', onMove, { passive: true })
    // Pause rendering when the hero is off-screen
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    if (wrap.current) io.observe(wrap.current)
    return () => {
      window.removeEventListener('themechange', onTheme)
      window.removeEventListener('pointermove', onMove)
      io.disconnect()
    }
  }, [])

  const i = palette.light ? 0.85 : 1

  return (
    <div ref={wrap} className="h-full w-full" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={visible ? 'always' : 'never'}
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={palette.light ? 0.9 : 0.25} />
        <directionalLight position={[2, 3, 4]} intensity={palette.light ? 1.2 : 0.6} />
        <pointLight position={[-3, 2, 3]} intensity={40 * i} color={palette.a1} />
        <pointLight position={[3, -1.5, 2.5]} intensity={34 * i} color={palette.a2} />
        <pointLight position={[0.5, 3, -2]} intensity={30 * i} color={palette.a3} />
        <Blob palette={palette} />
      </Canvas>
    </div>
  )
}
