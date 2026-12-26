import { useEffect, useRef, type ReactNode } from 'react'
import { Link, NavLink, useLocation, type LinkProps } from 'react-router'
import {
  ArrowUpRight,
  Database,
  GraduationCap,
  Orbit,
  RadioTower,
  UsersRound,
  Wallet,
} from 'lucide-react'
import { useCopy } from '../app/i18n'
import { sharedElement, usePageTransitions } from '../app/transitions'
import { fullName, profile } from '../content/profile'
import type { Project } from '../content/types'
import { Ambient } from './scene/Ambient'
import styles from './Shared.module.css'

export function Metadata({ title, description }: { title?: string; description?: string }) {
  const { translate } = useCopy()
  const summary = description ?? translate(profile.intro)
  useEffect(() => {
    document.title = title ? title + ' · ' + fullName : fullName + ' · ' + profile.role
    document.querySelector('meta[name="description"]')?.setAttribute('content', summary)
  }, [title, summary])
  return null
}
export function Section({
  id,
  title,
  children,
  action,
}: {
  id: string
  title: string
  children: ReactNode
  action?: ReactNode
}) {
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    const element = section.current!
    if (
      !('IntersectionObserver' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const observer = new IntersectionObserver(
      ([entry]) => {
        element.dataset.entered = String(entry.isIntersecting)
        if (entry.isIntersecting) observer.disconnect()
      },
      { rootMargin: '0px 0px -32px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <section
      ref={section}
      id={id}
      tabIndex={-1}
      aria-labelledby={id + '-title'}
      className={'container ' + styles.section}
    >
      <Ambient id={id} />
      <div className={styles.heading}>
        <h2 id={id + '-title'}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
export function PageLink(props: LinkProps) {
  return <Link {...props} viewTransition={usePageTransitions()} />
}

export function Tags({ items }: { items: string[] }) {
  return (
    <ul className={styles.tags}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}
const cardIcons = { database: Database, network: RadioTower, orbit: Orbit, wallet: Wallet }

export function ProjectList({
  entries,
  variant,
}: {
  entries: Project[]
  variant: 'featured' | 'catalog'
}) {
  const { t, translate } = useCopy()
  const location = useLocation()
  const featured = variant === 'featured'
  const origin = featured ? 'home' : 'catalog'
  const animate = usePageTransitions()
  const Heading = featured ? 'h3' : 'h2'
  const className = featured ? styles.card + ' ' + styles.featured : styles.card
  return (
    <div className={styles.grid}>
      {entries.map((project) => {
        const highlight = featured ? project.highlight : undefined
        const id = 'project-' + project.slug
        const Icon = project.icon && cardIcons[project.icon]
        const upcoming = project.details === 'upcoming'
        const Kind = project.collaborative ? UsersRound : GraduationCap
        const content = (
          <>
            {featured ? (
              <span className={styles.illustration}>
                {upcoming ? (
                  <span className={styles.upcoming}>{t('upcoming')}</span>
                ) : (
                  <img
                    className={highlight?.screenshot ? styles.screenshot : undefined}
                    src={highlight?.screenshot?.src ?? highlight?.illustration}
                    style={{ backgroundColor: highlight?.screenshot?.background }}
                    alt=""
                  />
                )}
              </span>
            ) : (
              Icon && <Icon className={styles.icon} aria-hidden="true" />
            )}
            <div>
              <span className={styles.kind}>
                <Kind size={16} aria-hidden="true" />
                {t(project.collaborative ? 'collaborative' : 'academic')}
              </span>
              <Heading>
                <span className={styles.title}>{translate(project.title)}</span>
                {featured && !upcoming && (
                  <ArrowUpRight className={styles.arrow} aria-hidden="true" />
                )}
              </Heading>
              <p>{translate(highlight?.description ?? project.summary)}</p>
              {upcoming ? (
                <span className={styles.status}>
                  {translate(project.category)}
                  {!featured && ' · ' + t('upcoming')}
                </span>
              ) : (
                <Tags items={project.cardTechnologies} />
              )}
            </div>
            {!featured && !upcoming && <ArrowUpRight className={styles.arrow} aria-hidden="true" />}
          </>
        )
        return upcoming ? (
          <article className={className} key={project.slug} id={id}>
            {content}
          </article>
        ) : (
          <NavLink
            className={className}
            viewTransition={animate}
            data-share={sharedElement(project, origin)}
            key={project.slug}
            id={id}
            to={'/projects/' + project.slug}
            state={{
              sourceKey: location.key,
              focusId: id,
              projectList: origin,
            }}
          >
            {content}
          </NavLink>
        )
      })}
    </div>
  )
}
