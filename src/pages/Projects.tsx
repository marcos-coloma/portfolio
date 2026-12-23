import { Fragment } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, ArrowLeftRight, ArrowUpRight } from 'lucide-react'
import { Metadata, ProjectList, Tags } from '../components/Shared'
import { useCopy } from '../app/i18n'
import { projectsTarget, published } from '../app/sections'
import { findProject } from '../content/projects'
import styles from './Projects.module.css'

export function Catalog() {
  const { t } = useCopy()
  if (!published.length) return <NotFound />
  return (
    <div className={'container ' + styles.page}>
      <Metadata title={t('projects')} />
      <h1>{t('projects')}</h1>
      <ProjectList variant="catalog" entries={published} />
    </div>
  )
}
function ProjectReturn() {
  const { t } = useCopy()
  const { state } = useLocation()
  const navigate = useNavigate()
  const fromHome = state?.projectList === 'home'
  const fromCatalog = state?.projectList === 'catalog'
  return (
    <Link
      className="inline"
      to={fromHome ? projectsTarget : '/projects'}
      onClick={(event) => {
        // Only pop a known in-app entry. Keep native link behavior for new tabs.
        if (
          (!fromHome && !fromCatalog) ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return
        event.preventDefault()
        void navigate(-1)
      }}
    >
      <ArrowLeft />
      {t(fromHome ? 'backProjects' : fromCatalog ? 'backCatalog' : 'seeCatalog')}
    </Link>
  )
}
export function Detail() {
  const { t, translate } = useCopy()
  const project = findProject(useParams().slug)
  if (!project) return <NotFound />
  const { context, features, architecture, flows, decisions } = project.details
  const { repository, demo } = project.links
  return (
    <article className={'container ' + styles.page + ' ' + styles.detail}>
      <Metadata title={translate(project.title)} description={translate(project.summary)} />
      <ProjectReturn />
      <div className={styles.category}>{translate(project.category)}</div>
      <h1>{translate(project.title)}</h1>
      <p className={styles.summary}>{translate(project.summary)}</p>
      <p>{translate(context)}</p>
      <div className={styles.actions}>
        {repository && (
          <a className="button primary" href={repository}>
            {t('repo')}
            <ArrowUpRight />
          </a>
        )}
        {demo && (
          <a className="button" href={demo}>
            {t('demo')}
            <ArrowUpRight />
          </a>
        )}
      </div>
      {project.image && <img src={project.image.src} alt={translate(project.image.alt)} />}
      <section>
        <h2>{t('stack')}</h2>
        <Tags items={project.technologies} />
      </section>
      <section>
        <h2>{t('features')}</h2>
        <ul className={styles.features}>
          {features.map((feature) => (
            <li key={feature.es}>{translate(feature)}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{t('architecture')}</h2>
        <p>{translate(architecture)}</p>
        <figure className={styles.diagram} aria-label={t('flow')}>
          {flows.map(({ nodes, twoWay }, i) => {
            const Arrow = twoWay ? ArrowLeftRight : ArrowRight
            return (
              <div key={i}>
                {nodes.map((node, index) => (
                  <Fragment key={index}>
                    {index > 0 && (
                      <>
                        <Arrow />
                        <span className="sr-only">{t(twoWay ? 'both' : 'to')}</span>
                      </>
                    )}
                    <span className={styles.node}>{translate(node)}</span>
                  </Fragment>
                ))}
              </div>
            )
          })}
        </figure>
      </section>
      <section>
        <h2>{t('decisions')}</h2>
        {decisions.map(({ title, body }) => (
          <div className={styles.decision} key={title.es}>
            <h3>{translate(title)}</h3>
            <p>{translate(body)}</p>
          </div>
        ))}
      </section>
      <ProjectReturn />
    </article>
  )
}
export function NotFound() {
  const { t } = useCopy()
  return (
    <div className={'container ' + styles.page}>
      <Metadata title={'404 · ' + t('notFound')} description={t('missing')} />
      <div className={styles.category}>404</div>
      <h1>{t('notFound')}</h1>
      <p className={styles.summary}>{t('missing')}</p>
      <Link to="/" className="button">
        <ArrowLeft />
        {t('back')}
      </Link>
    </div>
  )
}
