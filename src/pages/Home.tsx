import { Link, useLocation } from 'react-router'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Network,
  Phone,
  Server,
  ShieldCheck,
  GitBranch,
} from 'lucide-react'
import { useCopy } from '../app/i18n'
import { isVisible, featured, showAllLink, visibleSections } from '../app/sections'
import { Metadata, Section, ProjectList } from '../components/Shared'
import { HeroScene } from '../components/scene/HeroScene'
import { ClosingLandscape } from '../components/scene/ClosingLandscape'
import { experience, education, fullName, links, profile } from '../content/profile'
import { interests, skills } from '../content/skills'
import { findProject } from '../content/projects'
import styles from './Home.module.css'

const interestIcons = [Server, ShieldCheck, BrainCircuit]
const skillIcons = { core: Server, supporting: Layers, interests: Compass }
const nextSection = visibleSections.find(({ key }) => key !== 'projects' || featured.length > 0)
const contactIcons = {
  github: GitBranch,
  linkedin: Network,
  phone: Phone,
  email: Mail,
  cv: FileText,
}
function Hero() {
  const { t, translate } = useCopy()
  const university = education[0]
  return (
    <section className={styles.hero} id="inicio" tabIndex={-1} aria-labelledby="name">
      <div className={'container ' + styles.content}>
        <h1 id="name">
          {profile.firstName} <span>{profile.lastName}</span>
        </h1>
        <p className={styles.role}>{profile.role}</p>
        {university && (
          <p className={styles.student}>
            <span className={styles.fullStudy}>
              {t('student', { degree: translate(university.degree) })} · {university.shortName}
            </span>
            <span className={styles.compactStudy}>
              {translate(university.degree)}
              <span>
                {t('studentStatus')} · {university.shortName}
              </span>
            </span>
          </p>
        )}
        <p className={styles.intro}>{translate(profile.intro)}</p>
        <HeroScene />
        <ul className={styles.interests} aria-label={t('areas')}>
          {interests.map(({ title, description }, i) => {
            const Icon = interestIcons[i]
            return (
              <li key={title.es}>
                <Icon />
                <h2>{translate(title)}</h2>
                <p>{translate(description)}</p>
              </li>
            )
          })}
        </ul>
      </div>
      {nextSection && (
        <Link
          className={styles.scrollCue}
          to={'/#' + nextSection.id}
          aria-label={t('continueTo', { section: t(nextSection.key) })}
        >
          <ArrowDown size={25} aria-hidden="true" />
        </Link>
      )}
    </section>
  )
}

function Skills() {
  const { t, translate } = useCopy()
  const location = useLocation()
  return (
    <Section id="conocimientos" title={t('skills')}>
      {skills.map(({ key, title, entries }) => {
        if (!entries.length) return null
        const Icon = skillIcons[key]
        return (
          <div key={key} className={styles.skillGroup} data-group={key}>
            <h3>
              <Icon aria-hidden="true" />
              {translate(title)}
            </h3>
            <dl className={styles.skills}>
              {entries.map(({ area, items, example }, index) => {
                const text = typeof items === 'string' ? items : translate(items)
                const id = 'skill-' + key + '-' + index
                return (
                  <div key={area.es}>
                    <dt>{translate(area)}</dt>
                    <dd>{text.replaceAll(' · ', '\u00a0· ')}</dd>
                    {example && findProject(example.slug) && (
                      <dd>
                        <Link
                          id={id}
                          className="inline"
                          to={'/projects/' + example.slug}
                          state={{ sourceKey: location.key, focusId: id, projectList: 'skills' }}
                        >
                          {translate(example.label)}
                          <ArrowRight aria-hidden="true" />
                        </Link>
                      </dd>
                    )}
                  </div>
                )
              })}
            </dl>
          </div>
        )
      })}
    </Section>
  )
}

export function Home() {
  const { t, translate } = useCopy()
  const location = useLocation()
  return (
    <>
      <Metadata />
      <Hero />
      <div className={styles.sections}>
        {featured.length > 0 && (
          <Section
            id="proyectos"
            title={t(showAllLink ? 'featured' : 'projects')}
            action={
              showAllLink && (
                <Link
                  className="inline"
                  id="view-projects"
                  to="/projects"
                  state={{ sourceKey: location.key, focusId: 'view-projects' }}
                >
                  {t('all')}
                  <ArrowRight />
                </Link>
              )
            }
          >
            <ProjectList entries={featured} variant="featured" />
          </Section>
        )}
        {isVisible('skills') && <Skills />}
        {isVisible('about') && (
          <Section id="sobre-mi" title={t('about')}>
            <div className={styles.about}>
              {(profile.bio.length > 0 || profile.location) && (
                <div>
                  {profile.bio.map((paragraph, index) => (
                    <p className={styles.bio} key={paragraph.es}>
                      {index === 0 && <strong>{t('introduction', { name: fullName })} </strong>}
                      {translate(paragraph)}
                    </p>
                  ))}
                  {profile.location && (
                    <p className={styles.location}>
                      <MapPin />
                      {profile.location}
                    </p>
                  )}
                </div>
              )}
              {education.length > 0 && (
                <div className={styles.education}>
                  <h3>
                    <GraduationCap />
                    {t('education')}
                  </h3>
                  {education.map((entry) => (
                    <div key={entry.degree.es}>
                      <strong>{translate(entry.degree)}</strong>
                      <p>
                        {entry.institution}&nbsp;· {entry.shortName}
                      </p>
                      <span>{translate(entry.status)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Section>
        )}
        {isVisible('experience') && (
          <Section id="experiencia" title={t('experience')}>
            {experience.map((job) => (
              <article key={job.organization + job.role.es}>
                <h3>
                  {translate(job.role)} · {job.organization}
                </h3>
                <p>{translate(job.summary)}</p>
              </article>
            ))}
          </Section>
        )}
        {isVisible('contact') && (
          <Section id="contacto" title={t('contact')}>
            <div className={styles.contact}>
              <h3>{t('contactTitle')}</h3>
              <div>
                {links.map(({ kind, label, href }) => {
                  const Icon = contactIcons[kind]
                  return (
                    <a key={kind} href={href}>
                      <Icon />
                      {label}
                      <ArrowUpRight />
                    </a>
                  )
                })}
              </div>
            </div>
          </Section>
        )}
        <ClosingLandscape />
      </div>
    </>
  )
}
