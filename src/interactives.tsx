import { useState } from 'react'

const stages = [
  { time: '9–11 a.m.', title: 'Morning airport reservations', copy: 'Jiang prefers this window for morning airport reservations.' },
  { time: 'Around 1 p.m.', title: 'Lunch and possible rest', copy: 'Around one, Jiang stops for lunch and may take a break.' },
  { time: '3–7 p.m.', title: 'Afternoon airport reservations', copy: 'Jiang prefers this window for afternoon airport reservations.' },
  { time: 'Around 8 p.m.', title: 'Finishing time', copy: 'Jiang typically finishes around eight in the evening.' },
]

export function Timeline() {
  const [active, setActive] = useState(0)
  return <div className="interactive timeline">
    <div className="route-map" aria-hidden="true" data-stage={active}>
      <span className="map-label airport-label">Airport</span><span className="map-label city-label">Chicago</span>
      <div className="route-line" /><div className="route-dot" />
    </div>
    <p className="note map-caption">Illustrative map and interview-based schedule reconstruction. No GPS records or continuous observation.</p>
    <div className="choices timeline-choices" role="group" aria-label="Working routine">
      {stages.map((stage, index) => <button key={stage.title} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>{stage.time}</button>)}
    </div>
    <div className="timeline-detail" aria-live="polite"><h3>{stages[active].title}</h3><p>{stages[active].copy}</p></div>
  </div>
}

export function RideOffer() {
  const [decision, setDecision] = useState<'accept' | 'wait' | null>(null)
  return <div className="interactive ride">
    <div className="ride-header"><span className="eyebrow">Simulated Lyft request</span><span className="note">Hyde Park, Chicago</span></div>
    <div className="ride-price">$2.06</div>
    <dl className="ride-facts"><div><dt>Duration</dt><dd>9 minutes</dd></div><div><dt>Distance</dt><dd>1.26 miles</dd></div></dl>
    <div className="choices" role="group" aria-label="Choose what to do with the ride">
      <button type="button" aria-pressed={decision === 'accept'} onClick={() => setDecision('accept')}>Accept the ride</button>
      <button type="button" aria-pressed={decision === 'wait'} onClick={() => setDecision('wait')}>Wait for another ride</button>
    </div>
    <div className="ride-result" aria-live="polite">{decision === 'accept'
      ? 'At the quoted duration, $2.06 works out to $13.73 per ride-hour before expenses and unpaid waiting time.'
      : decision === 'wait'
        ? 'Passing earns nothing from this offer. The wait for another request adds working time, and the next offer’s payout and timing are unknown.'
        : 'Choose how you would respond to this offer.'}</div>
  </div>
}

const fields = [
  { id: 'gross', label: 'Weekly gross driver earnings', unit: '$', value: 1800, min: 0, max: 10000, step: 1 },
  { id: 'days', label: 'Working days per week', unit: 'days', value: 6, min: 0, max: 7, step: 1 },
  { id: 'hours', label: 'Working hours per day', unit: 'hrs', value: 10, min: 0, max: 24, step: 0.25 },
  { id: 'rental', label: 'Weekly vehicle rental', unit: '$', value: 260, min: 0, max: 10000, step: 1 },
  { id: 'fuel', label: 'Weekly fuel or charging', unit: '$', value: 180, min: 0, max: 10000, step: 1 },
  { id: 'other', label: 'Other weekly operating expenses', unit: '$', value: 60, min: 0, max: 10000, step: 1 },
] as const

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const expenses = [{ id: 'rental', label: 'Rental' }, { id: 'fuel', label: 'Fuel' }, { id: 'other', label: 'Other' }] as const

export function Simulator() {
  const defaults = () => Object.fromEntries(fields.map(field => [field.id, String(field.value)]))
  const [inputs, setInputs] = useState(defaults)
  const values = Object.fromEntries(fields.map(field => {
    const value = inputs[field.id].trim() === '' ? NaN : Number(inputs[field.id])
    const valid = Number.isFinite(value) && value >= field.min && value <= field.max && (field.id !== 'days' || Number.isInteger(value))
    return [field.id, valid ? value : NaN]
  }))
  const total = values.rental + values.fuel + values.other
  const hours = values.days * values.hours
  const remaining = values.gross - total
  return <div className="interactive simulator">
    <div className="sim-inputs">
      <p className="eyebrow">Build a hypothetical week</p>
      {fields.map(field => <div className="field" key={field.id}>
        <label htmlFor={field.id}>{field.label}{field.id === 'rental' && <small>Reported starting value</small>}</label>
        <div className="input-unit"><span aria-hidden="true">{field.unit}</span><input id={field.id} type="number" min={field.min} max={field.max} step={field.step} value={inputs[field.id]}
          aria-invalid={Number.isNaN(values[field.id])} aria-describedby={Number.isNaN(values[field.id]) ? field.id + '-error' : undefined}
          onChange={event => setInputs(previous => ({ ...previous, [field.id]: event.target.value }))} /></div>
        {Number.isNaN(values[field.id]) && <small className="field-error" id={field.id + '-error'}>Enter {field.id === 'days' ? 'a whole number' : 'a number'} from {field.min} to {field.max}.</small>}
      </div>)}
      <button className="reset" type="button" onClick={() => setInputs(defaults())}>Reset inputs</button>
    </div>
    <div className="sim-output">
      <div className="sim-summary"><p className="eyebrow">Your weekly estimate</p>
      <div aria-live="polite">
        <p className="big-number">{Number.isFinite(remaining) ? money.format(remaining) : '—'}</p>
        <p className="note">Remaining after listed expenses, before taxes</p>
        <dl className="ride-facts"><div><dt>Effective hourly earnings</dt><dd>{hours > 0 && Number.isFinite(remaining) ? money.format(remaining / hours) : '—'}</dd></div><div><dt>Weekly working hours</dt><dd>{Number.isFinite(hours) ? number.format(hours) : '—'}</dd></div></dl>
      </div>
      </div>
      <div className="sim-breakdown"><h3>Expenses and remaining earnings</h3>
      <p className="note expense-total">Total operating expenses {Number.isFinite(total) ? money.format(total) : "—"}</p>
      <div className="expense-bar" aria-hidden="true">{Number.isFinite(remaining) && Math.max(total, values.gross) > 0 && expenses.map(item => <span key={item.id} className={item.id} style={{ width: (values[item.id] / Math.max(total, values.gross) * 100) + '%' }} />)}</div>
      <ul className="expense-list">{expenses.map(item => <li key={item.id}><span><i className={item.id} />{item.label}</span><span>{Number.isFinite(values[item.id]) ? money.format(values[item.id]) : '—'}</span></li>)}<li><span><i className="remaining" />Remaining</span><span>{Number.isFinite(remaining) ? money.format(remaining) : "—"}</span></li></ul></div>
    </div>
  </div>
}

const nodes = [
  { name: 'WeChat groups', description: 'A shared place for drivers to exchange information and find support.' },
  { name: 'Traffic', description: 'Drivers can share traffic information that helps others plan their trips.' },
  { name: 'Safety', description: 'A group can give drivers a place to raise safety concerns and compare experiences.' },
  { name: 'Repairs', description: 'Vehicle repair advice helps drivers share what they have learned about keeping a car on the road.' },
]

export function Network() {
  const [selected, setSelected] = useState(0)
  return <div className="interactive network">
    <p className="eyebrow">Conceptual network</p>
    <div className="network-map" role="group" aria-label="Illustrative WeChat connections">
      <div className="network-branches" aria-hidden="true"><i /><i /><i /></div>
      {nodes.map((node, index) => <button key={node.name} className={'node node-' + index} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>{node.name}</button>)}
    </div>
    <p className="network-detail" aria-live="polite">{nodes[selected].description}</p>
    <p className="note">Illustration of information sharing. The selections summarize topics and contain no private messages.</p>
  </div>
}
