import { useLocation, useNavigate, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { ArchitectureDiagram } from '../components/ArchitectureDiagram'
import { Metadata, PageLink, ProjectList, Tags } from '../components/Shared'
import { sharedElement } from '../app/transitions'
import type { Project } from '../content/types'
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
const projectOrigins = new Map([
  ['home', { to: projectsTarget, label: 'backProjects' }],
  ['catalog', { to: '/projects', label: 'backCatalog' }],
  ['skills', { to: '/#conocimientos', label: 'backSkills' }],
] as const)

function ProjectReturn() {
  const { t } = useCopy()
  const { state } = useLocation()
  const navigate = useNavigate()
  const origin = projectOrigins.get(state?.projectList)
  return (
    <PageLink
      className="inline"
      to={origin?.to ?? '/projects'}
      onClick={(event) => {
        // Only pop a known in-app entry. Keep native link behavior for new tabs.
        if (
          !origin ||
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
      {t(origin?.label ?? 'seeCatalog')}
    </PageLink>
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
        <PageLink
          id="next-project"
          className={styles.next}
          to={'/projects/' + next.slug}
          state={{ ...origin, previousDetailKey: key }}
        >
          <span>{t('nextProject')}</span>
          {translate(next.title)}
          <ArrowRight />
        </PageLink>
      )}
    </div>
  )
}
export function Detail() {
  const { t, translate } = useCopy()
  const { state } = useLocation()
  const project = findProject(useParams().slug)
  if (!project || project.details === 'upcoming') return <NotFound />
  const { repository, demo } = project.links
  const fromCard = state?.focusId === 'project-' + project.slug && !state.listDistance
  return (
    <article
      className={'container ' + styles.page + ' ' + styles.detail}
      data-share={fromCard ? sharedElement(project, state.projectList) : undefined}
    >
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
      <div className={styles.category}>
        {project.collaborative && t('collaborative') + ' · '}
        {translate(project.category)}
      </div>
      <h1>
        <span className={styles.title}>{translate(project.title)}</span>
      </h1>
      {project.details === 'preview' ? (
        <>
          <p className={styles.summary}>{translate(project.summary)}</p>
          <Tags items={project.cardTechnologies} />
          {project.highlight?.screenshot && (
            <img className={styles.preview} src={project.highlight.screenshot.src} alt="" />
          )}
          <p className={styles.notice}>{t('preview')}</p>
        </>
      ) : (
        <TechnicalDetails project={project} details={project.details} />
      )}
      <DetailNavigation slug={project.slug} />
    </article>
  )
}

function TechnicalDetails({
  project,
  details,
}: {
  project: Project
  details: Exclude<Project['details'], string>
}) {
  const { t, translate } = useCopy()
  const { context, stack, features, architecture, diagram, decisions } = details
  const [primary, ...others] = decisions
  return (
    <>
      <p className={styles.summary}>{translate(context)}</p>
      <section className={styles.primary}>
        <div>
          <h2>{translate(primary.title)}</h2>
          <p>{translate(primary.body)}</p>
        </div>
        {project.highlight?.illustration && (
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
        {diagram && <ArchitectureDiagram diagram={diagram} />}
      </section>
    </>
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
      <PageLink to="/" className="button">
        <ArrowLeft />
        {t('back')}
      </PageLink>
    </div>
  )
}
