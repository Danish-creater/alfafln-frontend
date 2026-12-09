import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LangToggle, Logo } from '../../components/ui'

/** The ALfA House: roof, five pillars, floor — the programme's own picture. */
function House() {
  return (
    <svg className="house" viewBox="0 0 300 220" role="img" aria-label="ALfA House">
      <path d="M150 10 290 90H10z" fill="#ed3237" />
      <g fill="#0b8a5b" stroke="#cfe6d8" strokeWidth="1.5">
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={28 + i * 50} y={98} width={38} height={82} rx={6} />)}
      </g>
      <g fill="#fce5a5" fontSize="15" fontWeight="800" textAnchor="middle">
        {[1, 2, 3, 4, 5].map((n, i) => <text key={n} x={47 + i * 50} y={145}>{n}</text>)}
      </g>
      <rect x="12" y="186" width="276" height="12" rx="4" fill="#fce5a5" />
      <rect x="12" y="202" width="136" height="12" rx="4" fill="#c2185b" />
      <rect x="152" y="202" width="136" height="12" rx="4" fill="#8cc86b" />
    </svg>
  )
}

export default function AuthShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="auth">
      <section className="auth-art">
        <span className="brand"><Logo /> ALfA FLN</span>
        <div>
          <h1>{t('app.tagline')}</h1>
          <p>Accelerated Learning for All · {t('roles.teacher')} · {t('roles.principal')} · {t('roles.student')}</p>
        </div>
        <House />
        <small className="foot" style={{ color: '#a9d4bd' }}>© ALfA</small>
      </section>
      <section className="auth-form">
        <div className="auth-card">
          <div className="auth-top"><span className="brand"><Logo /> ALfA</span><LangToggle /></div>
          {children}
        </div>
      </section>
    </div>
  )
}
