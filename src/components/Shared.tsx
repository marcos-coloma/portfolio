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
  variant,
}: {
  entries: Project[]
  variant: 'featured' | 'catalog'
}) {
  const { translate } = useCopy()
  const location = useLocation()
  const Heading = variant === 'featured' ? 'h3' : 'h2'
  return (
    <div className={styles.grid}>
      {entries.map((project) => {
        const highlight = variant === 'featured' && project.highlight
        const id = 'project-' + project.slug
        const Icon =
          project.icon === 'database' ? Database : project.icon === 'network' ? RadioTower : Layers
        return (
          <Link
            className={highlight ? styles.card + ' ' + styles.featured : styles.card}
            key={project.slug}
            id={id}
            to={'/projects/' + project.slug}
            state={{
              sourceKey: location.key,
              focusId: id,
              projectList: variant === 'featured' ? 'home' : 'catalog',
            }}
          >
            {highlight ? (
              <span className={styles.illustration}>
                <img
                  className={highlight.screenshot ? styles.screenshot : undefined}
                  src={highlight.screenshot?.src ?? highlight.illustration}
                  style={{ backgroundColor: highlight.screenshot?.background }}
                  alt=""
                />
              </span>
            ) : (
              <Icon className={styles.icon} />
            )}
            <div>
              <Heading>
                {translate(project.title)}
                {highlight && <ArrowUpRight className={styles.arrow} />}
              </Heading>
              <p>{translate(highlight ? highlight.description : project.summary)}</p>
              <Tags items={project.cardTechnologies} />
            </div>
            {!highlight && <ArrowUpRight className={styles.arrow} />}
          </Link>
        )
      })}
    </div>
  )
}
