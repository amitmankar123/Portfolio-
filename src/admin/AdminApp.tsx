import { ExternalLink, LogOut } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { createBrowserRouter, Navigate, NavLink, Outlet, RouterProvider, useLocation } from 'react-router'
import ThemeToggle from '../components/ThemeToggle'
import { ToastProvider } from '../components/Toast'
import type { SiteData } from '../data/types'
import { ThemeProvider } from '../hooks/useTheme'
import { api, errorText, SiteContext } from './api'
import { ProjectEditor, ProjectList } from './Projects'
import { About, Experience, Headings, Password, Profile, Services, Skills, Testimonials } from './screens'
import { buttonPrimary, buttonQuiet, inputClass } from './ui'

const links = [
  { to: '/admin', label: 'Projects', end: true },
  { to: '/admin/profile', label: 'Profile' },
  { to: '/admin/about', label: 'About & numbers' },
  { to: '/admin/skills', label: 'Skills' },
  { to: '/admin/services', label: 'Services' },
  { to: '/admin/experience', label: 'Experience' },
  { to: '/admin/testimonials', label: 'Testimonials' },
  { to: '/admin/headings', label: 'Headings' },
  { to: '/admin/password', label: 'Password' },
]

function Login({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('POST', '/auth/login', { password })
      onLogin()
    } catch (err) {
      setError(errorText(err))
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-svh place-items-center p-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl border border-line bg-bg-elev p-6 md:p-8">
        <h1 className="font-display text-2xl font-semibold">Portfolio admin</h1>
        <label htmlFor="password" className="mb-1.5 mt-6 block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!error}
          aria-describedby="login-error"
          className={`${inputClass} ${error ? 'border-a3' : 'border-line-strong'}`}
        />
        <p id="login-error" role="alert" className="mt-1.5 text-sm text-a3">
          {error}
        </p>
        <button type="submit" disabled={busy || !password} className={`${buttonPrimary} mt-4 w-full`}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </main>
  )
}

function Shell() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)
  const [data, setData] = useState<SiteData | null>(null)
  const [error, setError] = useState('')
  const { pathname } = useLocation()

  useEffect(() => {
    api<{ loggedIn: boolean }>('GET', '/auth/me')
      .then((r) => setLoggedIn(r.loggedIn))
      .catch((err) => setError(errorText(err)))
  }, [])

  useEffect(() => {
    if (!loggedIn) return
    api<SiteData>('GET', '/content')
      .then(setData)
      .catch((err) => setError(errorText(err)))
  }, [loggedIn])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (error) {
    return (
      <main className="grid min-h-svh place-content-center justify-items-center gap-4 p-5 text-center">
        <p role="alert">{error}</p>
        <button type="button" className={buttonQuiet} onClick={() => window.location.reload()}>
          Try again
        </button>
      </main>
    )
  }
  if (loggedIn === false) return <Login onLogin={() => setLoggedIn(true)} />
  if (!data) return <p className="p-8 text-muted">Loading…</p>

  const logout = async () => {
    await api('POST', '/auth/logout').catch(() => {})
    window.location.assign('/admin')
  }

  return (
    <SiteContext.Provider
      value={{
        data,
        setContent: (name, value) => setData((d) => d && { ...d, content: { ...d.content, [name]: value } }),
        setProjects: (projects) => setData((d) => d && { ...d, projects }),
      }}
    >
      <div className="md:grid md:min-h-svh md:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="border-b border-line bg-bg-elev md:sticky md:top-0 md:flex md:h-svh md:flex-col md:border-b-0 md:border-r">
          <div className="flex items-center justify-between px-5 py-3 md:py-5">
            <span className="font-display text-lg font-semibold">Admin</span>
            <ThemeToggle />
          </div>
          <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-y-auto">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors ${
                    isActive || (l.end && pathname.startsWith('/admin/projects'))
                      ? 'bg-fg text-bg'
                      : 'text-muted hover:bg-[var(--card-hover)] hover:text-fg'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex gap-1 border-t border-line px-3 py-1 text-sm md:flex-col md:py-3">
            <a href="/" target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-muted hover:text-fg">
              <ExternalLink size={16} aria-hidden="true" /> View site
            </a>
            <button type="button" onClick={logout} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-muted hover:text-fg">
              <LogOut size={16} aria-hidden="true" /> Log out
            </button>
          </div>
        </aside>
        <main className="mx-auto w-full max-w-4xl px-5 pt-8 md:px-10 md:pt-10">
          <Outlet />
        </main>
      </div>
    </SiteContext.Provider>
  )
}

const router = createBrowserRouter([
  {
    path: '/admin',
    element: <Shell />,
    children: [
      { index: true, element: <ProjectList /> },
      { path: 'projects/new', element: <ProjectEditor /> },
      { path: 'projects/:slug', element: <ProjectEditor /> },
      { path: 'profile', element: <Profile /> },
      { path: 'about', element: <About /> },
      { path: 'skills', element: <Skills /> },
      { path: 'services', element: <Services /> },
      { path: 'experience', element: <Experience /> },
      { path: 'testimonials', element: <Testimonials /> },
      { path: 'headings', element: <Headings /> },
      { path: 'password', element: <Password /> },
      { path: '*', element: <Navigate to="/admin" replace /> },
    ],
  },
])

export default function AdminApp() {
  useEffect(() => {
    document.title = 'Portfolio admin'
  }, [])
  return (
    <ThemeProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </ThemeProvider>
  )
}
