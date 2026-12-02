import type { ReactNode, RefObject } from 'react'

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
}

export function SourcesAndMethods({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  return <dialog className="sources-dialog" ref={dialogRef} aria-labelledby="sources-title">
    <h2 id="sources-title" className="chapter-title">Sources &amp; Methods</h2>
    <form method="dialog"><button type="submit">Close</button></form>
    <section aria-labelledby="reporting-and-sources">
      <h3 id="reporting-and-sources" className="section-title">Reporting and Sources</h3>
      <p>This interactive feature draws on original interviews with Chinese rideshare and food delivery workers in Chicago, primarily Qian Jiang. Supporting materials include photographs, interview excerpts and a Lyft earnings screenshot provided by Jiang. The potential financial, legal and personal consequences of detention illustrated in Chapter 5 are informed by <SourceLink href="https://chicago.suntimes.com/immigration/2025/10/30/family-distraught-after-feds-detain-chicago-uber-driver-despite-protected-status-asylum-application">Chicago Sun-Times reporting on the detention of Uber driver Diego Castro</SourceLink> and <SourceLink href="https://www.justice.gov/eoir/learn-about-immigration-court">U.S. Department of Justice information on immigration court proceedings</SourceLink>. These consequences are illustrative and do not represent confirmed outcomes for every arrested driver.</p>
    </section>
    <section aria-labelledby="sources-data">
      <h3 id="sources-data" className="section-title">Data and Methodology</h3>
      <p>The earnings simulator derives an estimated hourly income of $27.08 from Jiang’s reported weekly earnings target of 1,800–2,100 and an assumed 72-hour working week. Operating costs incorporate a $320 weekly rental estimate informed by <SourceLink href="https://earn.uber.com/offer/jz9avh1zksfh97ekhr5zwas6v8">Uber’s Vehicle Marketplace</SourceLink>, a provisional Chicago gasoline price of $4.15 per gallon informed by <SourceLink href="https://fuelwide.com/gas-prices/usa/metro/city-of-chicago-il">FuelWide</SourceLink>, and assumed mileage, fuel efficiency and additional weekly expenses of $50.</p>
    </section>
    <section aria-labelledby="sources-limitations">
      <h3 id="sources-limitations" className="section-title">Limitations</h3>
      <p>The simulator provides illustrative estimates, not verified earnings, and excludes taxes. The working-day timeline is reconstructed from interviews. The driving environment and group-chat interactions are simulated illustrations rather than authentic footage or conversations. Hypothetical immigration enforcement outcomes do not represent confirmed individual experiences.</p>
    </section>
    <section aria-labelledby="sources-credits">
      <h3 id="sources-credits" className="section-title">Production Credits</h3>
      <p>Original reporting and editorial direction by Chugui Liao. Interactive design, coding and visualization supported by OpenAI’s ChatGPT and Codex. Website hosted on Github.</p>
    </section>
  </dialog>
}
