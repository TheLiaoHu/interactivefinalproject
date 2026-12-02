import { useEffect, type Dispatch } from 'react'
import './closing-chapters.css'

const messages = [
  { driver: 'A', text: 'Has anyone heard about the immigration enforcement activity at the airport today?' },
  { driver: 'B', text: 'I’ve heard reports. Is anyone able to confirm what happened?' },
  { driver: 'C', text: 'Please share verified information. Some drivers may need legal assistance.' },
  { driver: 'A', text: 'Let’s keep everyone informed.' },
] as const

const detentionConsequences = [
  'Immediate loss of income',
  'Separation from family',
  'Prolonged immigration detention',
  'Transfer to an out-of-state detention facility',
  'Thousands of dollars in potential legal expenses',
  'Immigration court proceedings',
  'Possible deportation',
]

export type MessageScene =
  | { stage: 'introduction' }
  | { stage: 'notification' }
  | { stage: 'chat'; shown: number; paused: boolean }
  | { stage: 'consequences' }

type MessageEvent =
  | { type: 'notify' | 'dismiss' | 'show-message' | 'show-all' | 'pause-resume' | 'back' | 'reset' }
  | { type: 'open'; revealImmediately: boolean }

export const initialMessageScene: MessageScene = { stage: 'introduction' }

export function messageSceneReducer(scene: MessageScene, event: MessageEvent): MessageScene {
  switch (event.type) {
    case 'notify':
      return scene.stage === 'introduction' ? { stage: 'notification' } : scene
    case 'open':
      return scene.stage === 'notification'
        ? { stage: 'chat', shown: event.revealImmediately ? messages.length : 1, paused: false }
        : scene
    case 'dismiss':
      return scene.stage === 'notification' ? { stage: 'consequences' } : scene
    case 'show-message':
      return scene.stage === 'chat' && !scene.paused && scene.shown < messages.length
        ? { ...scene, shown: scene.shown + 1 }
        : scene
    case 'show-all':
      return scene.stage === 'chat' ? { ...scene, shown: messages.length } : scene
    case 'pause-resume':
      return scene.stage === 'chat' ? { ...scene, paused: !scene.paused } : scene
    case 'back':
      return scene.stage === 'chat' || scene.stage === 'consequences' ? { stage: 'notification' } : scene
    case 'reset':
      return initialMessageScene
  }
}

export function messageSceneAction(scene: MessageScene) {
  if (scene.stage === 'chat' && scene.shown === messages.length) return 'continue'
  if (scene.stage === 'consequences') return 'continue'
  return null
}

export function MessageChapter({ scene, dispatch, active, onOpenSources }: {
  scene: MessageScene
  dispatch: Dispatch<MessageEvent>
  active: boolean
  onOpenSources: () => void
}) {
  useEffect(() => {
    if (!active) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')

    if (scene.stage === 'introduction') {
      const timer = window.setTimeout(() => dispatch({ type: 'notify' }), motion.matches ? 0 : 1450)
      return () => window.clearTimeout(timer)
    }

    if (scene.stage === 'chat' && !scene.paused && scene.shown < messages.length) {
      const finishForReducedMotion = () => {
        if (motion.matches) dispatch({ type: 'show-all' })
      }
      const timer = window.setTimeout(() => {
        dispatch({ type: motion.matches ? 'show-all' : 'show-message' })
      }, motion.matches ? 0 : 1300)
      motion.addEventListener('change', finishForReducedMotion)
      return () => {
        window.clearTimeout(timer)
        motion.removeEventListener('change', finishForReducedMotion)
      }
    }
  }, [active, dispatch, scene])

  if (scene.stage === 'chat') {
    return <>
      <h2 className="chapter-title-quiet" tabIndex={-1}>Driver Community <span className="chat-chinese" lang="zh-Hans">司机互助群</span></h2>
      <p className="simulation-label">Illustrative group-chat simulation. These messages are fictional and are not an actual recovered conversation.</p>
      <div className="chat-thread" role="log" aria-label="Fictional driver messages">
        <ol className="chat-messages" role="list">
          {messages.slice(0, scene.shown).map(({ driver, text }) => <li className="chat-message" key={text}>
            <span className="chat-avatar" aria-hidden="true">{driver}</span>
            <div className="chat-message-body"><span className="chat-driver">Driver {driver}</span><p>{text}</p></div>
          </li>)}
        </ol>
      </div>
      {scene.shown < messages.length
        ? <div className="choices chat-controls" role="group" aria-label="Message playback">
          <button type="button" onClick={() => dispatch({ type: 'pause-resume' })}>{scene.paused ? 'Resume messages' : 'Pause messages'}</button>
          <button type="button" onClick={() => dispatch({ type: 'show-all' })}>Show all messages</button>
        </div>
        : <p>For a driver working alone, access to timely information can make a difference. A group chat can become more than a place to exchange advice. It can connect workers who would otherwise face uncertainty on their own.</p>}
    </>
  }

  if (scene.stage === 'consequences') {
    return <>
      <h2 className="chapter-title-quiet" tabIndex={-1}>When a Working Day Ends in Detention</h2>
      <p className="note detention-source">Illustrative scenario</p>
      <p>For immigrant rideshare drivers, an arrest can mean:</p>
      <ul className="detention-consequences" role="list">
        {detentionConsequences.map((consequence, index) => <li key={consequence} style={{ animationDelay: `${index * 140}ms` }}>{consequence}</li>)}
      </ul>
      <p className="note detention-source">
        <a href="#reporting-and-sources" onClick={event => { event.preventDefault(); onOpenSources() }}>Based on documented experiences during Operation Midway Blitz and immigration court procedures.</a> Individual outcomes vary.
      </p>
    </>
  }

  return (
    <div className="notification-banner" data-arrived={scene.stage === 'notification'}>
      <div className="sim-notification" role="status">
        {scene.stage === 'notification' && <>
          <div className="notification-meta editorial-strip">
            <span className="notification-icon" aria-hidden="true" />
            <span>Simulated message</span>
            <span className="notification-age" aria-hidden="true">now</span>
          </div>
          <p className="notification-title">Driver Community — <span lang="zh-Hans">司机互助群</span></p>
          <p>1 new message</p>
        </>}
      </div>
      {scene.stage === 'notification' && <div className="notification-choices" role="group" aria-label="Simulated notification choices">
        <button type="button" onClick={() => dispatch({ type: 'open', revealImmediately: matchMedia('(prefers-reduced-motion: reduce)').matches })}>Open message</button>
        <button type="button" onClick={() => dispatch({ type: 'dismiss' })}>Dismiss</button>
      </div>}
    </div>
  )
}

const communityTopics = [
  ['Traffic', 'Updates about traffic and road conditions.'],
  ['Safety', 'A place to share and check safety information.'],
  ['Vehicle repairs', 'Advice about keeping a car on the road.'],
  ['Mutual support', 'Someone to ask when a problem comes up.'],
  ['Labor connections', 'A way to learn about organizing and meet other drivers.'],
] as const

export function CommunityChapter({ title }: { title: string }) {
  return <>
    <h2 className="chapter-title" tabIndex={-1}>{title}</h2>
    <aside className="editorial-context" aria-labelledby="midway-verification-title">
      <h3 className="section-title editorial-strip" id="midway-verification-title">Reporting in progress · Midway</h3>
      <p>A reporting lead points to October 18, 2025, at the Midway Airport rideshare lot and a possible connection to Operation Midway Blitz. The date, location, agencies involved, and circumstances still need independent verification.</p>
    </aside>
    <section className="community-recollection" aria-labelledby="jiang-recollection-title">
      <h3 className="section-title" id="jiang-recollection-title">Jiang’s recollection · O’Hare</h3>
      <p>In Chugui Liao’s reporting, Qian Jiang recalled a December encounter with immigration enforcement at O’Hare International Airport. The Midway reporting lead concerns a separate event.</p>
      <figure className="reporting-quote">
        <blockquote>“But in this line of work, nobody can really make it out of a place like that on their own.”</blockquote>
        <figcaption>Qian Jiang, interviewed by Chugui Liao</figcaption>
      </figure>
      <p>Jiang began setting up WeChat groups where Chinese rideshare drivers could exchange information about traffic, safety, and vehicle repairs.</p>
      <figure className="reporting-quote">
        <blockquote>“We just needed someone to take the first step. The cultural connection was already there.”</blockquote>
        <figcaption>Yu, a rideshare driver interviewed by Chugui Liao</figcaption>
      </figure>
      <p>Jiang hopes more Chinese drivers will join SEIU Local 1 and build relationships beyond their immediate social and family circles.</p>
    </section>
    <section className="community-messaging" aria-labelledby="community-topics-title">
      <h3 className="section-title editorial-strip" id="community-topics-title">What drivers share</h3>
      <p className="note">Illustrated topics from driver networks.</p>
      <ul role="list">
        {communityTopics.map(([topic, description]) => <li key={topic}><strong>{topic}</strong><span>{description}</span></li>)}
      </ul>
    </section>
    <p className="community-conclusion">Drivers still face the demands of gig work. A group gives them someone to turn to when they have to make decisions on their own.</p>
  </>
}
