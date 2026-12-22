import { Link } from 'react-router'
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CodeXml,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Network,
  Phone,
  Rocket,
  Server,
  ShieldCheck,
  UserRound,
  GitBranch,
} from 'lucide-react'
import { useCopy } from '../app/i18n'
import { isVisible, featured } from '../app/sections'
import { Metadata, Section, ProjectList } from '../components/Shared'
import { HeroScene } from '../components/scene/HeroScene'
import { experience, education, fullName, links, profile } from '../content/profile'
import { interests, skills } from '../content/skills'
import styles from './Home.module.css'

const interestIcons = [Server, ShieldCheck, BrainCircuit]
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
            {t('student', { degree: translate(university.degree) })} · {university.shortName}
          </p>
        )}
        <p className={styles.intro}>{translate(profile.intro)}</p>
        <div className={styles.actions}>
          {isVisible('projects') && (
            <Link to={featured.length ? '/#proyectos' : '/projects'} className="button primary">
              <Rocket />
              {t('projects')}
              <ArrowRight />
            </Link>
          )}
          {isVisible('skills') && (
            <Link to="/#conocimientos" className="button">
              <CodeXml />
              {t('skills')}
            </Link>
          )}
          {isVisible('about') && (
            <Link to="/#sobre-mi" className="button">
              <UserRound />
              {t('about')}
            </Link>
          )}
        </div>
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
    </section>
  )
}

export function Home() {
  const { t, translate } = useCopy()
  return (
    <>
      <Metadata />
      <Hero />
      {featured.length > 0 && (
        <Section
          id="proyectos"
          title={t('featured')}
          action={
            <Link className="inline" to="/projects">
              {t('all')}
              <ArrowRight />
            </Link>
          }
        >
          <ProjectList entries={featured} />
        </Section>
      )}
      {isVisible('skills') && (
        <Section id="conocimientos" title={t('skills')}>
          <dl className={styles.skills}>
            {skills.map(({ area, items, learning }) => (
              <div key={area.es}>
                <dt>
                  {translate(area)}
                  {learning && <span>{t('learning')}</span>}
                </dt>
                <dd>{typeof items === 'string' ? items : translate(items)}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      {isVisible('about') && (
        <Section id="sobre-mi" title={t('about')}>
          <div className={styles.about}>
            <div>
              <p>
                <strong>{t('introduction', { name: fullName })}</strong> {translate(profile.bio)}
              </p>
              {profile.location && (
                <p className={styles.location}>
                  <MapPin />
                  {profile.location}
                </p>
              )}
            </div>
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
                      {entry.institution} · {entry.shortName}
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
    </>
  )
}
