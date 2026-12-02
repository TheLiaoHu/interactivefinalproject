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
        <span className="timeline-time">{time}</span>
        <span>{activity}</span>
      </li>)}
    </ol>
    <p className="note">Typical schedule reconstructed from interviews.</p>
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
