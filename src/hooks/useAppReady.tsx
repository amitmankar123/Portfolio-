import { createContext, useContext, useState, type ReactNode } from 'react'

/** `ready` flips to true once the preloader has finished, so the hero can animate in. */
type ReadyCtx = { ready: boolean; setReady: (v: boolean) => void }

const Ctx = createContext<ReadyCtx>({ ready: false, setReady: () => {} })

export function AppReadyProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  return <Ctx.Provider value={{ ready, setReady }}>{children}</Ctx.Provider>
}

export const useAppReady = () => useContext(Ctx)
