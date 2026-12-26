import { useCallback, useState } from 'react'
import { Link, useLocation } from 'react-router'
import {
  ArrowDown,
  ArrowRight,
  Compass,
  GraduationCap,
  Languages,
  Layers,
  MapPin,
  Server,
} from 'lucide-react'
import { useCopy } from '../app/i18n'
import { isVisible, featured, showAllLink, visibleSections } from '../app/sections'
import { Metadata, PageLink, Section, ProjectList } from '../components/Shared'
import { Contact } from '../components/Contact'
import { HeroScene } from '../components/scene/HeroScene'
import type { Phase } from '../components/scene/overload'
import { ClosingLandscape } from '../components/scene/ClosingLandscape'
import { experience, education, fullName, profile } from '../content/profile'
import { skills } from '../content/skills'
import { findProject } from '../content/projects'
import styles from './Home.module.css'

const skillIcons = { core: Server, supporting: Layers, interests: Compass }
const nextSection = visibleSections.find(({ key }) => key !== 'projects' || featured.length > 0)
function Hero() {
  const { t, translate } = useCopy()
  const [phase, setPhase] = useState<Phase>()
  const [noise, setNoise] = useState('')
  const onPhase = useCallback((next?: Phase) => {
    if (next === 'collapse') window.scrollTo({ top: 0, behavior: 'instant' })
    setPhase(next)
    if (next === 'burst') {
      const glyphs = '01#%/$?'
      setNoise(
        profile.lastName.replace(/o/gi, () => glyphs[Math.floor(Math.random() * glyphs.length)]),
      )
    }
  }, [])
  const university = education[0]
  const intro = translate(profile.intro)
  const corrupting = phase === 'burst' || phase === 'critical' || phase === 'recovery'
  return (
    <section
      className={styles.hero}
      id="inicio"
      tabIndex={-1}
      aria-labelledby="name"
      data-overload={phase}
    >
      <div className={'container ' + styles.content}>
        <h1 id="name">
          <span className={styles.given}>{profile.firstName}</span>{' '}
          <span className={styles.surname}>
            {profile.lastName}
            {corrupting && (
              <span className={styles.fragment} aria-hidden="true" data-noise={noise} />
            )}
          </span>
        </h1>
        <p className={styles.role}>
          <span>{profile.role}</span>
          {phase === 'burst' && (
            <span aria-hidden="true" className={styles.glitch}>
              System Overload
            </span>
          )}
          {(phase === 'critical' || phase === 'recovery') && (
            <span
              aria-hidden="true"
              className={styles.fragment}
              data-noise={profile.role.replaceAll('o', '0')}
            />
          )}
        </p>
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
        <p className={styles.intro}>
          <span>{intro}</span>
          {corrupting && (
            <span
              aria-hidden="true"
              className={styles.fragment}
              data-noise={intro.replaceAll('o', '0').replaceAll('i', '1')}
            />
          )}
        </p>
        <HeroScene onPhase={onPhase} />
        {phase && (
          <div className={styles.diagnostic} aria-hidden="true">
            <strong>[MC-01] SYSTEM OVERLOAD</strong>
            {t(phase === 'recovery' ? 'restoring' : 'overloaded')}
          </div>
        )}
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
                        <PageLink
                          id={id}
                          className="inline"
                          to={'/projects/' + example.slug}
                          state={{ sourceKey: location.key, focusId: id, projectList: 'skills' }}
                        >
                          {translate(example.label)}
                          <ArrowRight aria-hidden="true" />
                        </PageLink>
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
                <PageLink
                  className="inline"
                  id="view-projects"
                  to="/projects"
                  state={{ sourceKey: location.key, focusId: 'view-projects' }}
                >
                  {t('all')}
                  <ArrowRight />
                </PageLink>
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
              {(profile.bio.length > 0 || profile.location || profile.language) && (
                <div>
                  {profile.bio.map((paragraph, index) => (
                    <p className={styles.bio} key={paragraph.es}>
                      {index === 0 && <strong>{t('introduction', { name: fullName })} </strong>}
                      {translate(paragraph)}
                    </p>
                  ))}
                  <div className={styles.profileInfo}>
                    {profile.location && (
                      <p>
                        <MapPin aria-hidden="true" />
                        {profile.location}
                      </p>
                    )}
                    {profile.language && (
                      <p>
                        <Languages aria-hidden="true" />
                        {translate(profile.language)}
                      </p>
                    )}
                  </div>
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
        {isVisible('contact') && <Contact />}
        <ClosingLandscape />
      </div>
    </>
  )
}
