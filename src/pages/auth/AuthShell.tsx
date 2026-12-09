import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Brand, LangToggle } from '../../components/ui'

/** Classroom photos from the prototype's sign-in wall. */
const PHOTOS = ['p02', 'p16', 'p30', 'p03', 'p18', 'p57', 'p04', 'p31', 'p17', 'p08', 'p24', 'p09', 'p14', 'p19', 'p20']
const COLS = [0, 1, 2].map((c) => PHOTOS.filter((_, i) => i % 3 === c))

export default function AuthShell({ children, bubble }: { children: ReactNode; bubble?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="auth">
      <div className="wall" aria-hidden="true">
        {COLS.map((col, i) => (
          <div className="col" key={i}>
            {[...col, ...col].map((p, j) => <img key={j} src={`/img/${p}.webp`} alt="" loading="lazy" style={{ ['--ar' as string]: j % 2 ? '4/5' : '4/3' }} />)}
          </div>
        ))}
      </div>
      <section className="auth-form">
        <div className="auth-card">
          <div className="auth-top"><Brand sub={t('app.tagline')} /><LangToggle className="btn ghost small" /></div>
          {bubble}
          {children}
          <p className="foot-note">Accelerated Learning for All</p>
        </div>
      </section>
    </div>
  )
}
