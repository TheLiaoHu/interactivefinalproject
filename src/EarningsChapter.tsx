import { useState, type FormEvent } from 'react'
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
const maxDays = 7
const maxDailyHours = 15
const fuelPerHour = model.milesPerHour / model.milesPerGallon * model.gasPerGallon
const fixedCosts = model.weeklyRental + model.otherWeeklyCosts

export type EarningsStep = 1 | 2 | 3
export const spendingFormId = 'weekly-spending-form'

export function EarningsChapter({ title, step, onSpendingConfirmed, onSkip }: {
  title: string
  step: EarningsStep
  onSpendingConfirmed: () => void
  onSkip: () => void
}) {
  const [schedule, setSchedule] = useState(defaultSchedule)
  const [draft, setDraft] = useState('')
  const [spending, setSpending] = useState(0)
  const [error, setError] = useState(false)
  const weeklyHours = schedule.days * schedule.hours

  function saveSpending(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const estimate = Number(draft)
    if (draft.trim() === '' || !Number.isFinite(estimate) || estimate < 0) {
      setError(true)
      event.currentTarget.querySelector('input')?.focus()
      return
    }
    setSpending(estimate)
    setError(false)
    onSpendingConfirmed()
  }

  if (step === 1) return <>
    <h2 className="chapter-title" tabIndex={-1}>How much does it cost to live your life?</h2>
    <p>Estimate your weekly spending, including rent, food, bills and other personal expenses.</p>
    <form id={spendingFormId} className="spending-form" onSubmit={saveSpending} noValidate>
      <label className="component-label" htmlFor="weekly-spending">Weekly personal spending</label>
      <div className="spending-input">
        <span className="data-type" aria-hidden="true">$</span>
        <input id="weekly-spending" className="data-type" type="number" inputMode="decimal" min="0" step="any" required value={draft}
          aria-invalid={error} aria-describedby={error ? 'spending-note spending-error' : 'spending-note'}
          onChange={event => { setDraft(event.target.value); setError(false) }} />
        <span aria-hidden="true">/ week</span>
      </div>
      <p id="spending-note" className="note">A rough estimate is enough. Exclude work-related driving costs.</p>
      {error && <p id="spending-error" className="spending-error" role="alert">Enter a weekly amount of $0 or more.</p>}
      <button type="button" className="budget-action" onClick={onSkip}>Skip estimate</button>
    </form>
  </>

  if (step === 2) return <>
    <h2 className="chapter-title" tabIndex={-1}>How much would you drive?</h2>
    <p>Choose a weekly schedule. Include time spent waiting for rides.</p>
    <div className="budget-sliders">
      <div className="budget-slider">
        <label className="component-label" htmlFor="schedule-days">Working days per week</label><span className="data-type" aria-hidden="true">{schedule.days} days</span>
        <input id="schedule-days" type="range" min="1" max={maxDays} value={schedule.days} aria-valuetext={schedule.days + ' days'}
          onChange={event => setSchedule({ ...schedule, days: event.target.valueAsNumber })} />
      </div>
      <div className="budget-slider">
        <label className="component-label" htmlFor="schedule-hours">Working hours per day</label><span className="data-type" aria-hidden="true">{schedule.hours} hours</span>
        <input id="schedule-hours" type="range" min="1" max={maxDailyHours} value={schedule.hours} aria-valuetext={schedule.hours + ' hours'}
          onChange={event => setSchedule({ ...schedule, hours: event.target.valueAsNumber })} />
      </div>
      <p className="budget-schedule-total"><strong className="data-type">{weeklyHours} hours</strong> of work per week</p>
      <button type="button" className="budget-action" onClick={() => setSchedule(defaultSchedule)}>Reset schedule</button>
    </div>
  </>

  const gross = weeklyHours * model.grossPerHour
  const fuel = weeklyHours * fuelPerHour
  const net = gross - (fixedCosts + fuel)
  const balance = net - spending
  const requiredHours = Math.ceil((spending + fixedCosts) / (model.grossPerHour - fuelPerHour))
  const beyondWeek = requiredHours > model.hoursPerWeek
  const beyondSchedule = requiredHours > maxDays * maxDailyHours
  const roundedBalance = Math.round(Math.abs(balance))
  const balanceLabel = roundedBalance === 0 ? 'Weekly balance' : balance < 0 ? 'Weekly shortfall' : 'Weekly surplus'
  const breakdown = [
    ['Gross weekly earnings', gross],
    ['Vehicle rental', model.weeklyRental],
    ['Fuel expenses', fuel],
    ['Other work costs', model.otherWeeklyCosts],
    ['Personal spending', spending],
    ['Remaining balance', balance],
  ] as const

  return <>
    <h2 className="chapter-title" tabIndex={-1}>{title}</h2>
    <section className="budget-result" aria-label="Weekly estimate" data-balance={roundedBalance === 0 ? 'even' : balance < 0 ? 'negative' : 'positive'}>
      <p className="component-label">Estimated weekly earnings after driving expenses</p>
      <p className="budget-amount financial-metric">{dollars.format(net)}</p>
      <p className="note">For your <span className="data-type">{weeklyHours}</span>-hour workweek</p>
      <p className="budget-balance">{balanceLabel} <strong className="data-type">{dollars.format(roundedBalance)}</strong> <span>before taxes</span></p>
    </section>
    <p className="budget-reflection">At these rates, you’d need to drive {beyondWeek ? 'more than' : 'about'} <strong><span className="data-type">{beyondWeek ? model.hoursPerWeek : requiredHours}</span> hours a week</strong> to cover your living costs.</p>
    {beyondSchedule && <p className="note">That exceeds the longest schedule in this calculator ({maxDays * maxDailyHours} hours a week).</p>}
    <p className="note">{disclaimer}</p>
    <details className="budget-breakdown">
      <summary>How is this calculated?</summary>
      <dl>{breakdown.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="data-type">{dollars.format(value)}</dd></div>)}</dl>
      <p className="note">Your schedule leaves {model.hoursPerWeek - weeklyHours} hours outside work, including sleep and other personal obligations. The hours needed to cover living costs are rounded up to the next whole hour.</p>
      <p className="note">The hourly baseline of ${model.grossPerHour} uses the midpoint of Jiang’s reported weekly target of $1,800–$2,100 divided by an assumed 72-hour week. His hourly income is unverified.</p>
      <p className="note">Provisional assumptions include ${model.weeklyRental} in weekly rental, ${model.gasPerGallon.toFixed(2)} per gallon of Chicago gasoline, {model.milesPerGallon} MPG, {model.milesPerHour} miles per working hour and ${model.otherWeeklyCosts} in other weekly work costs. The model scales earnings with hours. Actual pay can vary with each trip and time spent waiting.</p>
    </details>
  </>
}
