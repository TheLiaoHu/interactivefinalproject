import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { DrivingScene } from './DrivingScene'
import { Timeline, RideOffer, Network } from './interactives'
import { EarningsChapter, spendingFormId, type EarningsStep } from './EarningsChapter'
import './style.css'

const chapters = [
  { app: 'Driver dashboard', title: 'A Better Living?' },
  { app: 'Navigation', title: 'Waiting Is Work' },
  { app: 'Ride request', title: 'Would You Take This Ride?' },
  { app: 'Earnings wallet', title: 'Can You Make a Living?' },
  { app: 'Driver’s notebook', title: 'More Than a Paycheck' },
  { app: 'Community', title: 'Finding Each Other' },
]

const bodies = [
  <><p>Qian Jiang went from delivering food to driving rideshare in Chicago. His 2009 vehicle did not qualify, so he rents a car to drive.</p>
    <dl className="dashboard-stats"><div><dt>Weekly earnings target</dt><dd>$1,800–$2,100</dd></div><div><dt>Weekly rental, including insurance</dt><dd>$260</dd></div></dl>
    <p className="note">Jiang’s reported target and rental expense. His actual weekly earnings are unverified here.</p>
    <p className="source-gap">Source verification pending for the vehicle eligibility rule and Jiang’s exact words comparing the car rental to renting another apartment.</p></>,
  <><p>A working day includes time between trips. Jiang’s usual schedule is shaped by the airport reservations he prefers and the time he sets aside to eat and rest.</p><Timeline /></>,
  <><p>Jiang completed this documented Lyft trip in Hyde Park. Make a hypothetical choice using its figures. The screen is a recreation.</p><RideOffer /></>,
  null,
  <><p>Language barriers, unfamiliar roads and complicated platform interfaces can make the work harder to navigate. Learning the roads and the apps can help with daily decisions, while some uncertainties remain outside a driver’s control.</p><div className="notebook-entry"><h3>At O’Hare</h3><p>Jiang recalled an encounter with immigration enforcement at O’Hare. His account is a recollection. Details and exact wording are pending review of the source article.</p></div></>,
  <><p>Jiang’s efforts to organize Chinese rideshare drivers start with connecting people who often work alone. In WeChat groups, drivers can exchange information about traffic, safety and vehicle repairs.</p><Network /><p>Jiang hopes more drivers will connect through SEIU Local 1.</p><p className="source-gap">Additional interview excerpts are pending review of the source article.</p></>,
]

function App() {
  const [chapter, setChapter] = useState(-1)
  const [session, setSession] = useState(0)
  const [earningsStep, setEarningsStep] = useState<EarningsStep>(1)
  const panels = useRef<HTMLDivElement>(null)
  const opening = useRef<HTMLHeadingElement>(null)
  const closing = useRef<HTMLHeadingElement>(null)
  const previous = useRef(-1)
  const reading = chapter >= 0 && chapter < chapters.length
  const ending = chapter === chapters.length
  const inEarnings = chapter === 3
  const enteringSpending = inEarnings && earningsStep === 1
  const choosingSchedule = inEarnings && earningsStep === 2

  useEffect(() => {
    if (chapter === -1 && previous.current === -1) return
    previous.current = chapter
    if (reading) {
      if (panels.current) panels.current.scrollTop = 0
      panels.current?.querySelector<HTMLElement>('[data-active="true"] h2')?.focus({ preventScroll: true })
    } else {
      (ending ? closing : opening).current?.focus({ preventScroll: true })
    }
  }, [chapter, earningsStep, ending, reading])

  function goBack() {
    if (inEarnings && earningsStep !== 1) {
      setEarningsStep(earningsStep === 3 ? 2 : 1)
    } else {
      setChapter(chapter - 1)
    }
  }

  function goForward() {
    if (choosingSchedule) {
      setEarningsStep(3)
    } else {
      setChapter(chapter + 1)
    }
  }

  function restart() {
    setSession(value => value + 1)
    setEarningsStep(1)
    setChapter(-1)
  }

  return <main className="documentary" data-reading={reading}>
    <div className="environment"><DrivingScene /></div>
    <div className="scene-shade" aria-hidden="true" />
    <div className="film-shade" aria-hidden="true" />
    <section className="opening cinema-copy" data-visible={chapter === -1} inert={chapter !== -1} aria-labelledby="story-title">
      <p className="eyebrow">Chicago · Labor &amp; Immigration</p>
      <h1 id="story-title" ref={opening} tabIndex={-1}>No One Can<br />Drive Out <em>Alone</em></h1>
      <p className="deck">Behind the wheel in Chicago, a Chinese immigrant driver navigates the uncertain economics of rideshare work and finds connection with other drivers.</p>
      <p className="byline">By <strong>Chugui Liao</strong></p>
      <button type="button" className="cinema-action" onClick={() => setChapter(0)}>Begin the journey <span aria-hidden="true">→</span></button>
    </section>
    <span className="scene-credit" data-visible={!reading}>Animated illustration · Chicago</span>
    <div className="phone">
      <div className="phone-screen">
        <div className="ambient-screen" aria-hidden="true">
          <div className="ambient-road" /><span>Chicago</span>
        </div>
        <div className="reader" inert={!reading}>
          <div className="phone-status"><span>Chicago</span><i aria-hidden="true" /><span aria-hidden="true">▴ ▰</span></div>
          <div className="panels" ref={panels} key={session}>
            {chapters.map((item, index) => <article key={item.app} data-active={chapter === index} hidden={chapter !== index} className={'app-panel app-' + index}>
              <p className="eyebrow">{item.app}{index === 3 && ` · Step ${earningsStep} of 3`}</p>
              {index === 3
                ? <EarningsChapter title={item.title} step={earningsStep} onSpendingConfirmed={() => setEarningsStep(2)} onSkip={goForward} />
                : <><h2 tabIndex={-1}>{item.title}</h2>{bodies[index]}</>}
            </article>)}
          </div>
          <footer className="phone-controls">
            <div className="chapter-progress" role="progressbar" aria-label="Narrative progress" aria-valuemin={1} aria-valuemax={chapters.length} aria-valuenow={Math.max(1, Math.min(chapter + 1, chapters.length))}>
              {chapters.map((item, index) => <span aria-hidden="true" key={item.app} className={index <= chapter ? 'filled' : ''} />)}
            </div>
            <div className="pager">
              <button type="button" onClick={goBack}>← <span>{chapter === 0 ? 'Opening' : 'Back'}</span></button>
              <span aria-hidden="true">{chapter + 1} / {chapters.length}</span>
              {enteringSpending
                ? <button key="submit-spending" className="next" type="submit" form={spendingFormId}>Continue →</button>
                : <button key="advance" className="next" type="button" onClick={goForward}>{chapter === chapters.length - 1 ? 'Closing scene' : choosingSchedule ? 'See results' : 'Continue'} →</button>}
            </div>
          </footer>
        </div>
      </div>
    </div>
    <section className="ending cinema-copy" data-visible={ending} inert={!ending} aria-labelledby="closing-title">
      <h2 id="closing-title" ref={closing} tabIndex={-1} className="eyebrow">Qian Jiang</h2>
      <blockquote>“We need to be in the same group. And if one group isn't enough, we'll create more.”</blockquote>
      <p className="byline">Reporting by <strong>Chugui Liao</strong></p>
      <p className="note">Driving scene and map are illustrations.</p>
      <div className="ending-actions">
        <button className="cinema-action" onClick={restart}>Restart the journey ↻</button>
        <button className="back-to-community" onClick={() => setChapter(chapters.length - 1)}>← Back to community</button>
      </div>
    </section>
  </main>
}

createRoot(document.getElementById('root')!).render(<App />)
