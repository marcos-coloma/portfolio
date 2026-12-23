import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail, Phone } from 'lucide-react'
import { useCopy } from '../app/i18n'
import { links } from '../content/profile'
import { Section } from './Shared'
import styles from './Contact.module.css'

const profiles = links.filter(({ kind }) => kind !== 'email' && kind !== 'phone')
const direct = links.filter(({ kind }) => kind === 'email' || kind === 'phone')

function CopyEmail({ address }: { address: string }) {
  const { t } = useCopy()
  const [state, setState] = useState<'idle' | 'pending' | 'copied' | 'manual'>('idle')
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (state !== 'copied') return
    const timer = window.setTimeout(() => setState('idle'), 2500)
    return () => window.clearTimeout(timer)
  }, [state])

  async function copy() {
    if (state === 'pending') return
    setState('pending')
    try {
      await navigator.clipboard.writeText(address)
      setState('copied')
    } catch {
      // The field may already be mounted if the API is unavailable on a repeated attempt.
      field.current?.focus()
      setState('manual')
    }
  }

  return (
    <>
      <div className={styles.copy}>
        <button type="button" onClick={copy} aria-label={t('copyEmail')} title={t('copyEmail')}>
          {state === 'copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </button>
        <span role="status">{state === 'copied' ? t('copied') : ''}</span>
      </div>
      {state === 'manual' && (
        <div className={styles.manual}>
          <p id="copy-help">{t('manualCopy')}</p>
          <input
            ref={field}
            autoFocus
            readOnly
            value={address}
            aria-label={t('emailAddress')}
            aria-describedby="copy-help"
            onFocus={(event) => event.currentTarget.select()}
            onClick={(event) => event.currentTarget.select()}
          />
        </div>
      )}
    </>
  )
}

export function Contact() {
  const { t } = useCopy()
  const profileLinks = profiles.length > 0 && (
    <div className={styles.profiles}>
      {profiles.map(({ kind, href, label }) => (
        <a key={kind} href={href}>
          {label}
          <ArrowUpRight aria-hidden="true" />
        </a>
      ))}
    </div>
  )
  return (
    <Section id="contacto" title={t('contact')}>
      <div className={styles.contact}>
        <div>
          <h3>{t('contactTitle')}</h3>
          {direct.length > 0 && profileLinks}
        </div>
        {direct.length ? (
          <div>
            {direct.map(({ kind, href, label }) => {
              const email = kind === 'email'
              const Icon = email ? Mail : Phone
              return (
                <div className={styles.method} key={kind}>
                  <a href={href}>
                    <span className={styles.action}>
                      <Icon aria-hidden="true" />
                      {t(email ? 'sendEmail' : 'call')}
                    </span>
                    <span className={styles.value}>{label}</span>
                  </a>
                  {email && <CopyEmail address={label} />}
                </div>
              )
            })}
          </div>
        ) : (
          profileLinks
        )}
      </div>
    </Section>
  )
}
