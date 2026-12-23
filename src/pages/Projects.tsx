import { Fragment } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, ArrowLeftRight, ArrowUpRight } from 'lucide-react'
import { Metadata, ProjectList } from '../components/Shared'
import { useCopy } from '../app/i18n'
import { projectsTarget, published } from '../app/sections'
import { findProject, nextProject } from '../content/projects'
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
        void navigate(-(state.listDistance ?? 1))
      }}
    >
      <ArrowLeft />
      {t(fromHome ? 'backProjects' : fromCatalog ? 'backCatalog' : 'seeCatalog')}
    </Link>
  )
}
function DetailNavigation({ slug }: { slug: string }) {
  const { t, translate } = useCopy()
  const { key, state } = useLocation()
  const next = nextProject(slug)
  // Each detail adds a history entry. Keep the original list key and focused card.
  const origin = state?.projectList
    ? { ...state, listDistance: (state.listDistance ?? 1) + 1 }
    : null
  return (
    <div className={styles.navigation}>
      <ProjectReturn />
      {next && (
        <Link
          id="next-project"
          className={styles.next}
          to={'/projects/' + next.slug}
          state={{ ...origin, previousDetailKey: key }}
        >
          <span>{t('nextProject')}</span>
          {translate(next.title)}
          <ArrowRight />
        </Link>
      )}
    </div>
  )
}
export function Detail() {
  const { t, translate } = useCopy()
  const project = findProject(useParams().slug)
  if (!project) return <NotFound />
  const { context, stack, features, architecture, flows, decisions } = project.details
  const [primary, ...others] = decisions
  const { repository, demo } = project.links
  return (
    <article className={'container ' + styles.page + ' ' + styles.detail}>
      <Metadata title={translate(project.title)} description={translate(project.summary)} />
      <div className={styles.actions}>
        <ProjectReturn />
        {repository && (
          <a className="inline" href={repository}>
            {t('repo')}
            <ArrowUpRight />
          </a>
        )}
        {demo && (
          <a className="inline" href={demo}>
            {t('demo')}
            <ArrowUpRight />
          </a>
        )}
      </div>
      <div className={styles.category}>{translate(project.category)}</div>
      <h1>{translate(project.title)}</h1>
      <p className={styles.summary}>{translate(context)}</p>
      <section className={styles.primary}>
        <div>
          <h2>{translate(primary.title)}</h2>
          <p>{translate(primary.body)}</p>
        </div>
        {project.highlight && (
          <img src={project.highlight.illustration} alt="" width="520" height="184" />
        )}
      </section>
      {project.image && <img src={project.image.src} alt={translate(project.image.alt)} />}
      {others.length > 0 && (
        <section>
          <h2>{t('decisions')}</h2>
          {others.map(({ title, body }) => (
            <div className={styles.decision} key={title.es}>
              <h3>{translate(title)}</h3>
              <p>{translate(body)}</p>
            </div>
          ))}
        </section>
      )}
      <div className={styles.overview}>
        <section>
          <h2>{t('features')}</h2>
          <ul className={styles.features}>
            {features.map((feature) => (
              <li key={feature.es}>{translate(feature)}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>{t('stack')}</h2>
          <dl className={styles.stack}>
            {stack.map(({ group, items }) => (
              <div key={group.es}>
                <dt>{translate(group)}</dt>
                <dd>{items.map((item) => item.replaceAll(' ', '\u00a0')).join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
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
      <DetailNavigation slug={project.slug} />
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
