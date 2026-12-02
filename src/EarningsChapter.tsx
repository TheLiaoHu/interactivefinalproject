import { useEffect, useRef, useState, type FormEvent } from 'react'
import './earnings.css'

const model = {
  grossPerHour: 27.083333,
  weeklyRental: 320,
  gasPerGallon: 4.15,
  milesPerGallon: 25,
  milesPerHour: 18,
  otherWeeklyCosts: 50,
  hoursPerWeek: 168,
}

const defaultSchedule = { days: 6, hours: 12 }
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const disclaimer = 'Illustrative estimates based on reported earnings targets and assumed operating costs. Actual earnings vary. Taxes and unlisted expenses are excluded.'

export function EarningsChapter({ title, spending, onSpendingChange }: {
  title: string
  spending: number | null
  onSpendingChange: (value: number) => void
}) {
  const [schedule, setSchedule] = useState(defaultSchedule)
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)
  const showEstimate = spending !== null && !editing

  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    heading.current?.focus()
  }, [showEstimate])

  function saveSpending(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const estimate = Number(draft)
    if (draft.trim() === '' || !Number.isFinite(estimate) || estimate < 0) {
      setError(true)
      event.currentTarget.querySelector('input')?.focus()
      return
    }
    moveFocus.current = true
    onSpendingChange(estimate)
    setEditing(false)
    setError(false)
  }

  if (!showEstimate) return <>
    <h2 ref={heading} tabIndex={-1}>How much does it cost to live your life?</h2>
    <p>Estimate your weekly spending, including rent, food, bills and other personal expenses.</p>
    <form className="spending-form" onSubmit={saveSpending} noValidate>
      <label htmlFor="weekly-spending">Weekly personal spending</label>
      <div className="spending-input">
        <span aria-hidden="true">$</span>
        <input id="weekly-spending" type="number" inputMode="decimal" min="0" step="any" required value={draft}
          aria-invalid={error} aria-describedby={error ? 'spending-note spending-error' : 'spending-note'}
          onChange={event => { setDraft(event.target.value); setError(false) }} />
        <span aria-hidden="true">/ week</span>
      </div>
      <p id="spending-note" className="note">A rough estimate is enough. Exclude work-related driving costs.</p>
      {error && <p id="spending-error" className="spending-error" role="alert">Enter a weekly amount of $0 or more.</p>}
      <div className="spending-actions">
        <button type="submit" className="spending-submit">{editing ? "Save estimate" : "Continue →"}</button>
        {editing && <button type="button" className="budget-action" onClick={() => { moveFocus.current = true; setEditing(false) }}>Cancel</button>}
      </div>
    </form>
  </>

  const weeklyHours = schedule.days * schedule.hours
  const gross = weeklyHours * model.grossPerHour
  const fuel = (weeklyHours * model.milesPerHour / model.milesPerGallon) * model.gasPerGallon
  const net = gross - (model.weeklyRental + fuel + model.otherWeeklyCosts)
  const balance = net - spending
  const outside = model.hoursPerWeek - weeklyHours
  const coverage = spending === 0 ? Number(net >= 0) : Math.min(1, Math.max(0, net / spending))
  const balanceLabel = balance < 0 ? 'Weekly shortfall' : balance > 0 ? 'Weekly surplus' : 'Weekly balance'
  const breakdown = [
    ['Gross weekly earnings', gross],
    ['Vehicle rental', model.weeklyRental],
    ['Fuel expenses', fuel],
    ['Other work costs', model.otherWeeklyCosts],
    ['Personal spending', spending],
    ['Remaining balance', balance],
  ] as const

  return <>
    <h2 ref={heading} tabIndex={-1}>{title}</h2>
    <div className="schedule-model">
      <section className="budget-result" aria-label="Weekly estimate" data-balance={balance < 0 ? 'negative' : balance > 0 ? 'positive' : 'even'}>
        <div aria-live="polite" aria-atomic="true">
          <p className="note">Estimated weekly earnings after driving expenses</p>
          <p className="budget-amount">{dollars.format(net)}</p>
          <p className="budget-balance">{balanceLabel} <strong>{dollars.format(Math.abs(balance))}</strong> <span>before taxes</span></p>
        </div>
        <progress className="budget-coverage" max={1} value={coverage} aria-label="Share of weekly spending covered by earnings" />
        <div className="budget-target">
          <span>Weekly spending target <strong>{dollars.format(spending)}</strong></span>
          <button type="button" className="budget-action" aria-label="Edit weekly spending" onClick={() => {
            moveFocus.current = true
            setDraft(String(spending))
            setError(false)
            setEditing(true)
          }}>Edit</button>
        </div>
      </section>
      <div className="budget-sliders">
        <div className="budget-slider">
          <label htmlFor="schedule-days">Working days per week</label><span aria-hidden="true">{schedule.days}</span>
          <input id="schedule-days" type="range" min="1" max="7" value={schedule.days} aria-valuetext={schedule.days + ' days'}
            onChange={event => setSchedule({ ...schedule, days: event.target.valueAsNumber })} />
        </div>
        <div className="budget-slider">
          <label htmlFor="schedule-hours">Working hours per day</label><span aria-hidden="true">{schedule.hours}</span>
          <input id="schedule-hours" type="range" min="1" max="15" value={schedule.hours} aria-valuetext={schedule.hours + ' hours'}
            onChange={event => setSchedule({ ...schedule, hours: event.target.valueAsNumber })} />
        </div>
        <button type="button" className="budget-action" onClick={() => setSchedule(defaultSchedule)}>Reset Schedule</button>
      </div>
    </div>
    <dl className="budget-time">
      <div><dt>Working per week</dt><dd>{weeklyHours} hours</dd></div>
      <div><dt>Outside work per week</dt><dd>{outside} hours</dd></div>
    </dl>
    <p className="note">Time outside work includes sleep and other personal obligations.</p>
    <details className="budget-breakdown">
      <summary>How is this calculated?</summary>
      <dl>{breakdown.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{dollars.format(value)}</dd></div>)}</dl>
      <p className="note">The hourly baseline of ${model.grossPerHour} uses the midpoint of Jiang’s reported weekly target of $1,800–$2,100 divided by an assumed 72-hour week. His hourly income is unverified.</p>
      <p className="note">Provisional assumptions include ${model.weeklyRental} in weekly rental, ${model.gasPerGallon.toFixed(2)} per gallon of Chicago gasoline, {model.milesPerGallon} MPG, {model.milesPerHour} miles per working hour and ${model.otherWeeklyCosts} in other weekly work costs. The model scales earnings with hours. Actual pay can vary with each trip and time spent waiting.</p>
    </details>
    <p className="note">{disclaimer}</p>
    <p className="budget-reflection">Would you be willing to spend {weeklyHours} hours a week behind the wheel to sustain your current lifestyle?</p>
  </>
}
