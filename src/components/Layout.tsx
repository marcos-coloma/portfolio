import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation, useNavigationType } from 'react-router'
import { ArrowUp, BriefcaseBusiness, CodeXml, Layers, Mail, Menu, UserRound, X } from 'lucide-react'
import { useCopy } from '../app/i18n'
import { visibleSections, featured } from '../app/sections'
import { fullName } from '../content/profile'
import { findProject } from '../content/projects'
import styles from './Layout.module.css'

const icons = {
  projects: Layers,
  skills: CodeXml,
  about: UserRound,
  contact: Mail,
  experience: BriefcaseBusiness,
}

function useActiveSection() {
  const { pathname, hash } = useLocation()
  const [current, setCurrent] = useState('')
  useEffect(() => {
    if (pathname !== '/') return
    const elements = visibleSections
      .map((section) => document.getElementById(section.id))
      .filter((el) => el !== null)
    let frame = 0
    function update() {
      frame = 0
      const bottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const selected = elements.find(
        (el) =>
          '#' + el.id === hash &&
          el.getBoundingClientRect().top >= 0 &&
          el.getBoundingClientRect().top < window.innerHeight * 0.45,
      )
      const section = bottom
        ? (selected ?? elements.at(-1))
        : elements.findLast((el) => el.getBoundingClientRect().top <= window.innerHeight * 0.33)
      setCurrent(section?.id ?? '')
    }
    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', requestUpdate)
    window.addEventListener('resize', requestUpdate)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [pathname, hash])
  if (pathname === '/') return current
  return pathname === '/projects' ||
    (/^\/projects\/[^/]+\/?$/.test(pathname) && findProject(pathname.split('/')[2]))
    ? 'proyectos'
    : ''
}

function Header() {
  const { t, lang, switchLanguage } = useCopy()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const active = useActiveSection()
  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])
  return (
    <header className={styles.header} ref={header}>
      <div className={'container ' + styles.bar}>
        <Link to="/#inicio" className={styles.brand} onClick={() => setOpen(false)}>
          <img src="/favicon.svg" width="34" height="38" alt="" />
          MC <span>Portfolio</span>
          <small className="sr-only"> · {t('home')}</small>
        </Link>
        <button
          className={styles.language}
          type="button"
          aria-label={
            'ES/EN · ' +
            t('language') +
            (lang === 'es' ? ' · Switch to English' : ' · Cambiar a español')
          }
          onClick={switchLanguage}
        >
          <span aria-hidden="true" className={lang === 'es' ? styles.selected : ''}>
            ES
          </span>
          <span aria-hidden="true">/</span>
          <span aria-hidden="true" className={lang === 'en' ? styles.selected : ''}>
            EN
          </span>
        </button>
        <button
          className={styles.menu}
          ref={trigger}
          type="button"
          aria-label={open ? t('close') : t('menu')}
          aria-controls="main-nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" aria-label={t('nav')} className={styles.nav} data-open={open}>
          {visibleSections.map(({ key, id }) => {
            const Icon = icons[key]
            return (
              <Link
                key={id}
                to={key === 'projects' && !featured.length ? '/projects' : '/#' + id}
                onClick={() => setOpen(false)}
                aria-current={active === id ? 'location' : undefined}
              >
                <Icon />
                {t(key)}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export function Layout() {
  const location = useLocation()
  const action = useNavigationType()
  const { t } = useCopy()
  useEffect(() => {
    if (action !== 'POP') {
      const target = document.getElementById(location.hash.slice(1) || 'main')
      target?.focus({ preventScroll: true })
    }
  }, [action, location])
  return (
    <>
      <a href="#main" className={styles.skip}>
        {t('skip')}
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={'container ' + styles.footer}>
        <span>
          © {new Date().getFullYear()} {fullName}
        </span>
        <Link to={location.pathname + '#main'}>
          {t('top')} <ArrowUp size={16} />
        </Link>
      </footer>
      <ScrollRestoration />
    </>
  )
}
