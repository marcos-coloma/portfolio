import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { ArrowUpRight, Database, Layers, RadioTower } from 'lucide-react'
import { useCopy } from '../app/i18n'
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
        if (!entry.isIntersecting) return
        element.dataset.entered = 'true'
        observer.disconnect()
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
export function Tags({ items }: { items: string[] }) {
  return (
    <ul className={styles.tags}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}
export function ProjectList({
  entries,
  heading: Heading = 'h3',
}: {
  entries: Project[]
  heading?: 'h2' | 'h3'
}) {
  const { translate } = useCopy()
  const location = useLocation()
  return (
    <div className={styles.grid}>
      {entries.map((project) => {
        const Icon =
          project.icon === 'database' ? Database : project.icon === 'network' ? RadioTower : Layers
        return (
          <Link
            className={styles.card}
            key={project.slug}
            id={'project-' + project.slug}
            to={'/projects/' + project.slug}
            state={{
              sourceKey: location.key,
              focusId: 'project-' + project.slug,
              projectList: location.pathname === '/' ? 'home' : 'catalog',
            }}
          >
            <Icon className={styles.icon} />
            <div>
              <Heading>{translate(project.title)}</Heading>
              <p>{translate(project.summary)}</p>
              <Tags items={project.technologies.slice(0, 4)} />
            </div>
            <ArrowUpRight className={styles.arrow} />
          </Link>
        )
      })}
    </div>
  )
}
