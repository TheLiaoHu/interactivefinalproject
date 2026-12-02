import { useState } from 'react'

const stages = [
  { time: '9–11 a.m.', activity: 'Airport reservations' },
  { time: 'Around 1 p.m.', activity: 'Lunch, then rest if possible' },
  { time: '3–7 p.m.', activity: 'Airport reservations' },
  { time: 'Around 8 p.m.', activity: 'End of shift' },
]

export function Timeline() {
  return <div className="timeline">
    <ol className="timeline-stops" role="list" aria-label="Jiang’s typical workday">
      {stages.map(({ time, activity }) => <li key={time}>
        <span className="timeline-time data-type">{time}</span>
        <span>{activity}</span>
      </li>)}
    </ol>
    <p className="note">Typical schedule reconstructed from interviews.</p>
  </div>
}

export function RideOffer() {
  const [decision, setDecision] = useState<'accept' | 'wait' | null>(null)
  return <div className="interactive ride">
    <div className="ride-header"><span className="component-label">Simulated Lyft request</span><span className="note">Hyde Park, Chicago</span></div>
    <div className="ride-price financial-metric">$2.06</div>
    <dl className="ride-facts"><div><dt className="component-label">Duration</dt><dd><span className="data-type">9</span> minutes</dd></div><div><dt className="component-label">Distance</dt><dd><span className="data-type">1.26</span> miles</dd></div></dl>
    <div className="choices" role="group" aria-label="Choose what to do with the ride">
      <button type="button" aria-pressed={decision === 'accept'} onClick={() => setDecision('accept')}>Accept the ride</button>
      <button type="button" aria-pressed={decision === 'wait'} onClick={() => setDecision('wait')}>Wait for another ride</button>
    </div>
    <div className="ride-result" aria-live="polite">{decision === 'accept'
      ? <>At the quoted duration, <span className="data-type">$2.06</span> works out to <span className="data-type">$13.73</span> per ride-hour before expenses and unpaid waiting time.</>
      : decision === 'wait'
        ? 'Passing earns nothing from this offer. The wait for another request adds working time, and the next offer’s payout and timing are unknown.'
        : 'Choose how you would respond to this offer.'}</div>
  </div>
}
