import { useEffect, useReducer, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { DrivingScene } from './DrivingScene'
import { Timeline, RideOffer } from './interactives'
import { EarningsChapter, spendingFormId, type EarningsStep } from './EarningsChapter'
import './typography.css'
import './style.css'
import { SourcesAndMethods } from './SourcesAndMethods'
import { CommunityChapter, MessageChapter, initialMessageScene, messageSceneAction, messageSceneReducer } from './ClosingChapters'

const chapters = [
  { app: 'Driver dashboard', title: 'A Better Living?' },
  { app: 'Navigation', title: 'Waiting Is Work' },
  { app: 'Ride request', title: 'Would You Take This Ride?' },
  { app: 'Earnings wallet', title: 'Can You Make a Living?' },
  { app: 'Navigation', title: 'Driver message notification' },
  { app: 'Community', title: 'No One Drives Alone' },
]

const bodies = [
  <><p>Qian Jiang went from delivering food to driving rideshare in Chicago. His 2009 vehicle did not qualify, so he rents a car to drive.</p>
    <dl className="dashboard-stats"><div><dt className="component-label">Weekly earnings target</dt><dd className="data-type">$1,800–$2,100</dd></div><div><dt className="component-label">Weekly rental, including insurance</dt><dd className="data-type">$260</dd></div></dl>
    <p className="note">Jiang’s reported target and rental expense. His actual weekly earnings are unverified here.</p>
    <p className="source-gap">Source verification pending for the vehicle eligibility rule and Jiang’s exact words comparing the car rental to renting another apartment.</p></>,
  <><p>Jiang prefers two windows for airport reservations. Waiting between rides is part of his workday.</p><Timeline /></>,
  <><p>Jiang completed this documented Lyft trip in Hyde Park. Make a hypothetical choice using its figures. The screen is a recreation.</p><RideOffer /></>,
]

function App() {
  const [chapter, setChapter] = useState(-1)
  const [session, setSession] = useState(0)
  const [earningsStep, setEarningsStep] = useState<EarningsStep>(1)
  const [messageScene, dispatchMessage] = useReducer(messageSceneReducer, initialMessageScene)
  const [sceneryPaused, setSceneryPaused] = useState(false)
  const [sceneryAvailable, setSceneryAvailable] = useState(false)
  const panels = useRef<HTMLDivElement>(null)
  const sourcesDialog = useRef<HTMLDialogElement>(null)
  const openSources = () => sourcesDialog.current?.showModal()
  const opening = useRef<HTMLHeadingElement>(null)
  const closing = useRef<HTMLQuoteElement>(null)
  const previous = useRef(-1)
  const reading = chapter >= 0 && chapter < chapters.length
  const ending = chapter === chapters.length
  const inEarnings = chapter === 3
  const enteringSpending = inEarnings && earningsStep === 1
  const choosingSchedule = inEarnings && earningsStep === 2
  const inMessage = chapter === 4
  const messageAction = inMessage ? messageSceneAction(messageScene) : null
  const inConsequences = inMessage && messageScene.stage === 'consequences'
  const inChat = inMessage && messageScene.stage === 'chat'
  const notificationShot = inMessage && (messageScene.stage === 'introduction' || messageScene.stage === 'notification')
  const tone = inMessage ? (inConsequences ? 'isolated' : 'quiet') : chapter === 5 ? 'connected' : undefined
  const shot = notificationShot ? 'notification' : reading ? 'reader' : 'windshield'
  const sceneryControl = sceneryAvailable && <button type="button" className="scenery-control"
    onClick={() => setSceneryPaused(value => !value)}>{sceneryPaused ? 'Resume scenery' : 'Pause scenery'}</button>

  useEffect(() => {
    if (chapter === -1 && previous.current === -1) return
    previous.current = chapter
    if (reading) {
      if (panels.current) panels.current.scrollTop = 0
      const panel = panels.current?.querySelector<HTMLElement>('[data-active="true"]')
      const target = notificationShot ? panel : panel?.querySelector<HTMLElement>('h2')
      target?.focus({ preventScroll: true })
    } else {
      (ending ? closing : opening).current?.focus({ preventScroll: true })
    }
  }, [chapter, earningsStep, ending, inChat, notificationShot, reading, inConsequences])

  function goBack() {
    if (inEarnings && earningsStep !== 1) {
      setEarningsStep(earningsStep === 3 ? 2 : 1)
    } else if (inChat || inConsequences) {
      dispatchMessage({ type: 'back' })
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
    dispatchMessage({ type: 'reset' })
    setChapter(-1)
  }

  return <main className="documentary" data-reading={reading} data-opening={chapter === -1} data-story-tone={tone} data-notification-shot={notificationShot}>
    <div className="environment"><DrivingScene shot={shot} paused={sceneryPaused} onAvailable={setSceneryAvailable} /></div>
    <div className="scene-shade" aria-hidden="true" />
    <div className="film-shade" aria-hidden="true" />
    <section className="opening cinema-copy" data-visible={chapter === -1} inert={chapter !== -1} aria-labelledby="story-title">
      <div className="opening-title-block">
        <h1 id="story-title" className="hero-title" ref={opening} tabIndex={-1}><span>No One</span>{' '}<span>Drives Alone</span></h1>
        <p className="deck">A Chinese Immigrant Rideshare Driver Story</p>
        <p className="byline">By <strong>Chugui Liao</strong></p>
      </div>
      {chapter === -1 && <p className="start-hint">Click <strong>Start ride</strong> to begin the story.</p>}
    </section>
    <span className="scene-credit" data-visible={!reading}>Illustrated Chicago neighborhood</span>
    {!reading && <div className="scenery-control-exterior">{sceneryControl}</div>}
    <div className="phone">
      <div className="phone-screen">
        {chapter === -1 ? <div className="ride-start-screen">
          <p className="editorial-strip">New Ride Request</p>
          <div className="ride-start-map" aria-hidden="true"><span /></div>
          <button type="button" onClick={() => setChapter(0)}>Start ride</button>
        </div> : <div className="ambient-screen" aria-hidden="true">
          <div className="ambient-road" /><span>Chicago</span>
        </div>}
        <div className="reader" inert={!reading}>
          <div className="phone-status"><span>Chicago</span><i aria-hidden="true" />{reading && sceneryControl}</div>
          <div className="panels" ref={panels} key={session}>
            {chapters.map((item, index) => {
              const app = index === 4 && inChat ? 'Group chat' : item.app
              const notificationPanel = index === 4 && notificationShot
              return <article key={item.title} data-active={chapter === index} hidden={chapter !== index} className={'app-panel app-' + index}
                tabIndex={notificationPanel ? -1 : undefined} aria-label={notificationPanel ? item.title : undefined}>
                {!notificationPanel && !(index === 4 && inConsequences) && <p className="eyebrow">{app}{index === 3 && <> · Step <span className="data-type">{earningsStep}</span> of <span className="data-type">3</span></>}</p>}
                {index < 3 && <><h2 className="chapter-title" tabIndex={-1}>{item.title}</h2>{bodies[index]}</>}
                {index === 3 && <EarningsChapter title={item.title} step={earningsStep} onSpendingConfirmed={() => setEarningsStep(2)} onSkip={goForward} />}
                {index === 4 && <MessageChapter scene={messageScene} dispatch={dispatchMessage} active={inMessage} onOpenSources={openSources} />}
                {index === 5 && <CommunityChapter title={item.title} />}
              </article>
            })}
          </div>
          <footer className="phone-controls">
            <div className="chapter-progress" role="progressbar" aria-label="Narrative progress" aria-valuemin={1} aria-valuemax={chapters.length} aria-valuenow={Math.max(1, Math.min(chapter + 1, chapters.length))}>
              {chapters.map((item, index) => <span aria-hidden="true" key={item.title} className={index <= chapter ? 'filled' : ''} />)}
            </div>
            <div className="pager">
              <button type="button" onClick={goBack}>← <span>{chapter === 0 ? 'Opening' : 'Back'}</span></button>
              <span className="data-type" aria-hidden="true">{chapter + 1} / {chapters.length}</span>
              {inMessage && !messageAction
                ? <span className="pager-spacer" aria-hidden="true" />
                : enteringSpending
                ? <button key="submit-spending" className="next" type="submit" form={spendingFormId}>Continue →</button>
                : <button key="advance" className="next" type="button" onClick={goForward}>
                  {chapter === chapters.length - 1 ? 'Closing scene' : choosingSchedule ? 'See results' : 'Continue'} →
                </button>}
            </div>
          </footer>
        </div>
      </div>
    </div>
    <section className="ending cinema-copy" data-visible={ending} inert={!ending} aria-labelledby="closing-title">
      <figure className="closing-quote">
        <blockquote ref={closing} tabIndex={-1}>“We need to be in the same group. And if one group isn't enough, we'll create more.”</blockquote>
        <figcaption>— Qian Jiang</figcaption>
      </figure>
      <div className="closing-reveal">
        <h2 id="closing-title" className="closing-title">No One Drives Alone</h2>
        <p className="byline">By <strong>Chugui Liao</strong></p>
        <div className="ending-actions">
          <button className="cinema-action" onClick={restart}>Restart the journey ↻</button>
          <button type="button" className="back-to-community sources-trigger" onClick={openSources}>Sources &amp; Methods</button>
          <button className="back-to-community" onClick={() => setChapter(chapters.length - 1)}>← Back to community</button>
        </div>
      </div>
    </section>
    <SourcesAndMethods dialogRef={sourcesDialog} />
  </main>
}

createRoot(document.getElementById('root')!).render(<App />)
