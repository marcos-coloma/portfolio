import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation, useNavigationType } from 'react-router'
import {
  ArrowUp,
  BriefcaseBusiness,
  CodeXml,
  Globe,
  House,
  Layers,
  Mail,
  Menu,
  UserRound,
  X,
} from 'lucide-react'
import { useCopy } from '../app/i18n'
import { usePageTransitions } from '../app/transitions'
import { visibleSections, projectsTarget } from '../app/sections'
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

function Navigation() {
  const { pathname, hash } = useLocation()
  const [current, setCurrent] = useState('')
  const [showHeader, setShowHeader] = useState(false)
  useLayoutEffect(() => {
    if (pathname !== '/') return
    const hero = document.getElementById('inicio')
    const elements = visibleSections
      .map((section) => document.getElementById(section.id))
      .filter((el) => el !== null)
    const anchor = elements.find((el) => '#' + el.id === hash)
    const landscape = window.matchMedia('(orientation: landscape)')
    let wasLandscape = landscape.matches
    let aligned = false
    let frame = 0
    function update() {
      frame = 0
      // Keep a section aligned across rotation only while the reader is still at its anchor.
      if (anchor) {
        if (wasLandscape !== landscape.matches && aligned) anchor.scrollIntoView()
        wasLandscape = landscape.matches
        const margin = parseFloat(getComputedStyle(anchor).scrollMarginTop)
        aligned = Math.abs(anchor.getBoundingClientRect().top - margin) <= 1
      }
      setShowHeader(!hero || hero.getBoundingClientRect().bottom <= window.innerHeight * 0.25)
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
    const observer = new ResizeObserver(requestUpdate)
    if (hero) observer.observe(hero)
    window.addEventListener('scroll', requestUpdate)
    window.addEventListener('resize', requestUpdate)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [pathname, hash])
  if (pathname === '/') {
    return showHeader ? (
      <Header active={current} contextual />
    ) : (
      <div className={'container ' + styles.floating}>
        <LanguageSwitch />
      </div>
    )
  }
  const active =
    pathname === '/projects' ||
    (/^\/projects\/[^/]+\/?$/.test(pathname) && findProject(pathname.split('/')[2]))
      ? 'proyectos'
      : ''
  return <Header active={active} />
}

function LanguageSwitch() {
  const { t, lang, switchLanguage } = useCopy()
  return (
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
      <Globe size={16} aria-hidden="true" />
      <span aria-hidden="true" className={lang === 'es' ? styles.selected : ''}>
        ES
      </span>
      <span aria-hidden="true">/</span>
      <span aria-hidden="true" className={lang === 'en' ? styles.selected : ''}>
        EN
      </span>
    </button>
  )
}

function Header({ active, contextual = false }: { active: string; contextual?: boolean }) {
  const { t } = useCopy()
  const animate = usePageTransitions() && !contextual
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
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
    <header className={styles.header} data-contextual={contextual} ref={header}>
      <div className={'container ' + styles.bar}>
        <Link
          to="/#inicio"
          viewTransition={animate}
          className={styles.homeLink}
          onClick={() => setOpen(false)}
        >
          <House size={19} />
          {t('home')}
        </Link>
        <LanguageSwitch />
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
                viewTransition={animate}
                to={key === 'projects' ? projectsTarget : '/#' + id}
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

function Footer() {
  const location = useLocation()
  const { t } = useCopy()
  const [scrollable, setScrollable] = useState(false)
  useLayoutEffect(() => {
    function update() {
      setScrollable(document.documentElement.scrollHeight > document.documentElement.clientHeight)
    }
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])
  return (
    <footer className={'container ' + styles.footer} data-home={location.pathname === '/'}>
      <span>
        © {new Date().getFullYear()} {fullName}
      </span>
      {scrollable && (
        <Link to="#main" replace state={location.state}>
          {t('top')} <ArrowUp size={18} aria-hidden="true" />
        </Link>
      )}
    </footer>
  )
}

export function Layout() {
  const location = useLocation()
  const previous = useRef(location)
  const action = useNavigationType()
  const { t } = useCopy()
  useEffect(() => {
    const origin = previous.current.state
    previous.current = location
    // ScrollRestoration handles the position. Restore focus only to the matching history entry.
    let id = location.hash.slice(1) || 'main'
    if (action === 'POP') {
      if (origin?.previousDetailKey === location.key) id = 'next-project'
      else if (origin?.sourceKey === location.key) id = origin.focusId
      else return
    }
    document.getElementById(id)?.focus({ preventScroll: true })
  }, [action, location])
  return (
    <>
      <Link to="#main" className={styles.skip} replace state={location.state}>
        {t('skip')}
      </Link>
      <Navigation />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </>
  )
}
