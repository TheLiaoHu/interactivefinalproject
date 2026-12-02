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
      <p>This interactive feature draws on original interviews with Chinese rideshare and food delivery workers in Chicago, primarily Qian Jiang. Supporting materials include photographs, interview excerpts and a Lyft earnings screenshot provided by Jiang.</p>
      <p>Historical context on immigration enforcement during Operation Midway Blitz draws on <SourceLink href="https://news.wttw.com/2025/10/14/mayor-brandon-johnson-illinois-rideshare-group-aim-protect-drivers-after-unacceptable-o">WTTW News reporting from October 14, 2025</SourceLink> and <SourceLink href="https://www.cbsnews.com/chicago/news/rideshare-drivers-arrested-border-patrol-agents-ohare-airport-parking-lot/">CBS Chicago reporting on the October 18 O’Hare arrests</SourceLink>.</p>
      <p>The potential financial, legal and personal consequences of detention illustrated in Chapter 5 are informed by <SourceLink href="https://chicago.suntimes.com/immigration/2025/10/30/family-distraught-after-feds-detain-chicago-uber-driver-despite-protected-status-asylum-application">Chicago Sun-Times reporting on the detention of Uber driver Diego Castro</SourceLink> and <SourceLink href="https://www.justice.gov/eoir/learn-about-immigration-court">U.S. Department of Justice information on immigration court proceedings</SourceLink>. These consequences are illustrative and do not represent confirmed outcomes for every arrested driver.</p>
      <p>The October 10 and October 18, 2025 O’Hare operations were separate from Castro’s October 24 arrest while working as an Uber driver. Jiang’s December encounter at O’Hare is his personal recollection.</p>
    </section>
    <section aria-labelledby="sources-data">
      <h3 id="sources-data" className="section-title">Data and Methodology</h3>
      <p>The daily timeline reconstructs Jiang’s typical schedule from interviews. Chapter 3 uses the fare, duration and distance from an individual ride. Chapter 4 shows its earnings and operating-cost assumptions in “How is this calculated?”</p>
    </section>
    <section aria-labelledby="sources-limitations">
      <h3 id="sources-limitations" className="section-title">Limitations</h3>
      <p>The earnings calculator offers illustrative estimates with taxes and unlisted expenses excluded. The Chapter 5 notification and messages are fictional. The detention list describes possible outcomes, which vary by case.</p>
    </section>
    <section aria-labelledby="sources-credits">
      <h3 id="sources-credits" className="section-title">Production Credits</h3>
      <p>Reporting by Chugui Liao. The driving scene is a Chicago-inspired illustration.</p>
    </section>
  </dialog>
}
