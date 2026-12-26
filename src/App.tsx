import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

const initialAccounts = [
  { id: 'current', en: 'Current Account', de: 'Girokonto', balance: 1245080 },
  { id: 'savings', en: 'Savings Account', de: 'Sparkonto', balance: 850000 },
  { id: 'reserve', en: 'Reserve Account', de: 'Reservekonto', balance: 250000 },
]

type Transaction = {
  id: string
  from: string
  to: string
  amount: number
  date: string
}

type Status = 'invalid' | 'same' | 'zero' | 'insufficient' | 'success' | 'reset'

const messages: Record<Status, [string, string]> = {
  invalid: ['Enter a valid amount.', 'Bitte geben Sie einen gültigen Betrag ein.'],
  same: ['Choose different accounts.', 'Bitte wählen Sie unterschiedliche Konten.'],
  zero: ['Amount must exceed zero.', 'Der Betrag muss größer als null sein.'],
  insufficient: ['Insufficient funds.', 'Nicht genügend Guthaben.'],
  success: ['Transfer completed successfully.', 'Überweisung erfolgreich abgeschlossen.'],
  reset: ['Simulation reset.', 'Simulation zurückgesetzt.'],
}

function App() {
  const [language, setLanguage] = useState<'en' | 'de'>('en')
  const [accounts, setAccounts] = useState(initialAccounts)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [from, setFrom] = useState('current')
  const [to, setTo] = useState('savings')
  const [amount, setAmount] = useState('')
  const [status, setStatus] = useState<Status | null>(null)

  const t = (en: string, de: string) => language === 'de' ? de : en
  const locale = language === 'de' ? 'de-DE' : 'en-IE'

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const currency = (cents: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
    }).format(cents / 100)

  const accountName = (id: string) =>
    accounts.find(account => account.id === id)?.[language] ?? id

  const total = accounts.reduce((sum, account) => sum + account.balance, 0)

  function transfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const value = amount.trim().replace(',', '.')

    if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) {
      setStatus('invalid')
      return
    }

    const [whole, fraction = ''] = value.split('.')
    const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))

    const source = accounts.find(account => account.id === from)
    const destination = accounts.find(account => account.id === to)

    if (!source || !destination) {
      setStatus('invalid')
      return
    }

    if (from === to) {
      setStatus('same')
      return
    }

    if (cents <= 0) {
      setStatus('zero')
      return
    }

    if (cents > source.balance) {
      setStatus('insufficient')
      return
    }

    setAccounts(accounts.map(account => ({
      ...account,
      balance: account.balance
        + (account.id === to ? cents : 0)
        - (account.id === from ? cents : 0),
    })))

    setTransactions([{
      id: crypto.randomUUID(),
      from,
      to,
      amount: cents,
      date: new Date().toISOString(),
    }, ...transactions])

    setAmount('')
    setStatus('success')
  }

  function reset() {
    setAccounts(initialAccounts)
    setTransactions([])
    setFrom('current')
    setTo('savings')
    setAmount('')
    setStatus('reset')
  }

  return (
    <>
      <div className="flag-line" />

      <header>
        <a className="brand" href="#">
          <span className="brand-symbol">R</span>
          RHEIN<span className="accent">BANK</span>
        </a>

        <nav aria-label={t('Navigation', 'Navigation')}>
          <a href="#demo">{t('Banking Demo', 'Banking-Demo')}</a>
          <a href="#engineering">{t('Engineering', 'Architektur')}</a>
          <a href="#contact">{t('Contact', 'Kontakt')}</a>
        </nav>

        <div className="languages">
          <button aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
          <button aria-pressed={language === 'de'} onClick={() => setLanguage('de')}>DE</button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">
              {t('INDEPENDENT FINTECH ENGINEERING', 'UNABHÄNGIGES FINTECH-ENGINEERING')}
            </p>

            <h1 key={language}>
              {t('Banking.', 'Banking.')}
              <span>{t('Reimagined.', 'Neu gedacht.')}</span>
            </h1>

            <p className="intro">
              {t(
                'Explore digital banking, resilient cloud infrastructure and financial governance in one interactive engineering portfolio.',
                'Entdecken Sie digitales Banking, resiliente Cloud-Infrastruktur und Finanzprozesse in einem interaktiven Engineering-Portfolio.'
              )}
            </p>

            <div className="actions">
              <a className="button" href="#demo">
                {t('Launch banking demo', 'Banking-Demo starten')} ↗
              </a>
              <a className="button secondary" href="#engineering">
                {t('Explore architecture', 'Architektur entdecken')}
              </a>
            </div>

            <p className="notice">
              <span className="status-dot" />
              {t('Interactive simulation · No real money', 'Interaktive Simulation · Kein echtes Geld')}
            </p>
          </div>

          <div className="hero-visual">
            <div className="visual-top">
              <span>RHEINBANK</span>
              <span className="chip">EUR</span>
            </div>

            <p>{t('Simulated portfolio balance', 'Simuliertes Gesamtguthaben')}</p>

            <strong className="hero-balance">{currency(total)}</strong>

            <div className="distribution">
              {accounts.map(account => (
                <div
                  key={account.id}
                  className={account.id}
                  style={{ width: `${account.balance / total * 100}%` }}
                />
              ))}
            </div>

            {accounts.map(account => (
              <div className="visual-account" key={account.id}>
                <span>
                  <i className={account.id} />
                  {account[language]}
                </span>
                <strong key={account.balance} className="animated-balance">{currency(account.balance)}</strong>
              </div>
            ))}

            <div className="visual-footer">
              <span className="status-dot" />
              {t('Sandbox session active', 'Sandbox-Sitzung aktiv')}
            </div>
          </div>
        </section>

        <section id="demo">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t('INTERACTIVE SANDBOX', 'INTERAKTIVE SANDBOX')}</p>
              <h2>{t('Your banking workspace', 'Ihr Banking-Bereich')}</h2>
            </div>
            <button className="secondary" onClick={reset}>
              {t('Reset demo', 'Demo zurücksetzen')}
            </button>
          </div>

          <p className="muted">
            {t(
              'Transfer funds between fictional accounts. Changes are temporary and remain in your browser.',
              'Überweisen Sie Beträge zwischen fiktiven Konten. Änderungen bleiben temporär in Ihrem Browser.'
            )}
          </p>

          <div className="balance">
            <span>{t('Total simulated balance', 'Simuliertes Gesamtguthaben')}</span>
            <strong>{currency(total)}</strong>
          </div>

          <div className="accounts">
            {accounts.map(account => (
              <article className={`account account-${account.id}`} key={account.id}>
                <span>{account[language]}</span>
                <strong key={account.balance} className="animated-balance">{currency(account.balance)}</strong>
                <small>EUR · {t('Demo account', 'Demokonto')}</small>
              </article>
            ))}
          </div>

          <div className="workspace">
            <article className="panel">
              <h3>{t('Transfer funds', 'Geld überweisen')}</h3>

              <form onSubmit={transfer}>
                <label>
                  {t('From account', 'Von Konto')}
                  <select value={from} onChange={e => setFrom(e.target.value)}>
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a[language]}</option>
                    ))}
                  </select>
                </label>

                <label>
                  {t('To account', 'Auf Konto')}
                  <select value={to} onChange={e => setTo(e.target.value)}>
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a[language]}</option>
                    ))}
                  </select>
                </label>

                <label>
                  {t('Amount (EUR)', 'Betrag (EUR)')}
                  <input
                    inputMode="decimal"
                    placeholder={t('100.00', '100,00')}
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    required
                  />
                </label>

                <button type="submit">
                  {t('Simulate transfer', 'Überweisung simulieren')} →
                </button>

                {status && (
                  <p key={`${status}-${transactions.length}`} role="status" className={
                    status === 'success' || status === 'reset' ? 'success' : 'error'
                  }>
                    {messages[status][language === 'de' ? 1 : 0]}
                  </p>
                )}
              </form>
            </article>

            <article className="panel">
              <h3>{t('Transaction history', 'Transaktionsverlauf')}</h3>

              {transactions.length === 0 ? (
                <p className="muted">
                  {t('No transfers yet. Try your first transaction.',
                     'Noch keine Überweisungen. Starten Sie Ihre erste Transaktion.')}
                </p>
              ) : (
                <div className="history">
                  {transactions.map(transaction => (
                    <div className="transaction" key={transaction.id}>
                      <strong>{currency(transaction.amount)}</strong>
                      <span>{accountName(transaction.from)} → {accountName(transaction.to)}</span>
                      <small>{new Date(transaction.date).toLocaleString(locale)}</small>
                      <small className="success">
                        {t('Completed · Simulated', 'Abgeschlossen · Simuliert')}
                      </small>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </div>
        </section>

        <section id="engineering">
          <p className="eyebrow">{t('ORIGINAL CLOUD PROJECT', 'URSPRÜNGLICHES CLOUD-PROJEKT')}</p>
          <h2>{t('Engineering behind the bank', 'Die Technik hinter der Bank')}</h2>

          <p className="muted">
            {t(
              'The original platform was deployed on Google Cloud. This public sandbox is an independent frontend simulation.',
              'Die ursprüngliche Plattform wurde auf Google Cloud bereitgestellt. Diese öffentliche Sandbox ist eine unabhängige Frontend-Simulation.'
            )}
          </p>

          <div className="metrics">
            {[
              ['5', t('Application roles', 'Anwendungsrollen')],
              ['28', t('Database migrations', 'Datenbankmigrationen')],
              ['601', t('Baseline requests without failures', 'Fehlerfreie Baseline-Anfragen')],
              ['3', t('Configured alert policies', 'Konfigurierte Alarmregeln')],
            ].map(([value, label]) => (
              <article className="metric" key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </article>
            ))}
          </div>

          <article className="panel architecture">
            <h3>{t('Cloud architecture', 'Cloud-Architektur')}</h3>

            <div className="pipeline">
              <span>HTTPS / Cloud Armor</span>
              <span>GKE / Kubernetes</span>
              <span>React / FastAPI</span>
              <span>Cloud SQL / PostgreSQL</span>
            </div>

            <p className="muted">
              Terraform · Helm · Docker · Jenkins · Trivy ·
              Managed Prometheus · Cloud Monitoring
            </p>

            <h3>{t('Reliability and security', 'Zuverlässigkeit und Sicherheit')}</h3>

            <ul className="engineering-list">
              <li>Horizontal Pod Autoscaling / Pod Disruption Budgets</li>
              <li>{t('Automatic pod recovery verified', 'Automatische Pod-Wiederherstellung verifiziert')}</li>
              <li>{t('Role-based access and dual control', 'Rollenbasierter Zugriff und Vier-Augen-Prinzip')}</li>
              <li>{t('Database backup and recovery', 'Datenbanksicherung und Wiederherstellung')}</li>
              <li>{t('Automated CI, operator-assisted delivery', 'Automatisierte CI, betreibergeführte Bereitstellung')}</li>
            </ul>

            <small>
              {t(
                'Controlled portfolio validation, not a production SLA or regulatory certification.',
                'Kontrollierte Portfolio-Validierung, keine Produktions-SLA oder regulatorische Zertifizierung.'
              )}
            </small>
          </article>
        </section>

        <section id="contact">
          <div className="contact-panel">
            <p className="eyebrow">{t('THE ENGINEER', 'DER ENGINEER')}</p>
            <h2>Abdul Raheman</h2>
            <p>DevOps · Cloud Engineering · Banking Technology</p>
            <div className="actions">
              <a className="button"
                 href="https://www.linkedin.com/in/abdul-raheman/"
                 target="_blank" rel="noreferrer">LinkedIn ↗</a>

              <a className="button secondary"
                 href="https://forms.gle/karxZYyjL7htzSbK9"
                 target="_blank" rel="noreferrer">
                {t('Request guided demonstration', 'Geführte Demo anfragen')}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        © 2026 Abdul Raheman · RheinBank Portfolio.
        {' '}
        {t('Educational simulation. Not a financial institution.',
           'Bildungssimulation. Kein Finanzinstitut.')}
      </footer>
    </>
  )
}

export default App
