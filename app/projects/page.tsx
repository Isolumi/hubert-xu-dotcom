import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { profile } from '@/lib/profile'
import { projects, type Project } from '@/lib/projects'
import styles from './projects.module.css'

const title = 'Projects | Hubert Xu'
const description = 'See what Hubert Xu has been building, from a home voice assistant to a GPU inference engine.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/projects' },
  openGraph: { title, description, url: '/projects', type: 'website' },
  twitter: { title, description },
}

const moreProjects = [projects.npm, projects.kasli, projects.pacedReader]

const throughput = [
  { requests: 1, tokensPerSecond: 146.2 },
  { requests: 4, tokensPerSecond: 425.9 },
  { requests: 8, tokensPerSecond: 618.5 },
]
const maxThroughput = Math.max(...throughput.map(result => result.tokensPerSecond))

function ProjectLink({ project }: { project: Project }) {
  return (
    <Link className={styles.projectLink} href={project.url}>
      {project.linkLabel}
    </Link>
  )
}

type EntryProps = {
  name: string
  teaser: string
  preview: ReactNode
  children: ReactNode
}

function JournalEntry({ name, teaser, preview, children }: EntryProps) {
  return (
    <details name="project-journal" className={styles.entry}>
      <summary className={styles.entrySummary}>
        <span className={styles.preview} aria-hidden="true">{preview}</span>
        <span className={styles.entryCopy}>
          <span className={styles.entryTitle}>{name}</span>
          <span className={styles.entryTeaser}>{teaser}</span>
        </span>
        <span className={styles.entryIndicator} aria-hidden="true" />
      </summary>
      <div className={styles.entryBody}>{children}</div>
    </details>
  )
}

export default function ProjectsPage() {
  const { meshy, minillm, uofthacks } = projects

  return (
    <main className={`${styles.page} ${styles.journal}`}>
      <header className={`${styles.intro} ${styles.indexIntro}`}>
        <Link className={styles.back} href="/"><span aria-hidden="true">←</span> Home</Link>
        <h1 className="sr-only">Projects</h1>
      </header>

      <section className={styles.journalEntries} aria-labelledby="featured-projects">
        <h2 id="featured-projects">Featured projects</h2>
        <JournalEntry
          name={meshy.name}
          teaser="An AI companion that’s always got your back :)"
          preview={
            <Image className={styles.hubRender} src="/projects/meshy-hub-cad.jpg" alt="" width={1000} height={800} loading="eager" unoptimized />
          }
        >
          <div className={styles.prototypePhotos}>
            <Image
              className={styles.hubPhoto}
              src="/projects/meshy-hub.jpg"
              alt="The Raspberry Pi, cooler, and wiring mounted behind Meshy’s touchscreen"
              width={1440}
              height={1080}
              unoptimized
            />
            <Image
              className={styles.enclosurePhoto}
              src="/projects/meshy-enclosure.jpg"
              alt="The Raspberry Pi fitted inside the open printed hub enclosure"
              width={750}
              height={1000}
              unoptimized
            />
          </div>
          <p className={styles.summary}>
            The Pi uses Whisper locally to listen for Meshy’s name. When it hears it, the hub plays a chime and starts a cloud voice session. I designed and printed the enclosure around the Pi and touchscreen.
          </p>
          <div className={styles.actions}>
            <Link className={styles.projectLink} href="/projects/meshy">How I built Meshy</Link>
            <ProjectLink project={meshy} />
          </div>
        </JournalEntry>

        <JournalEntry
          name={minillm.name}
          teaser="An LLM inference engine optimized for the RTX 5090."
          preview={
            <Image src="/projects/minillm.svg" alt="" width={192} height={120} unoptimized />
          }
        >
          <p className={styles.summary}>{minillm.description}</p>
          <figure className={styles.benchmarkFigure}>
            <figcaption>Total output on one RTX 5090</figcaption>
            <dl className={styles.benchmark}>
              {throughput.map(({ requests, tokensPerSecond }) => (
                <div key={requests} className={styles.benchmarkRow}>
                  <dt>{requests} at once</dt>
                  <dd>
                    <span className={styles.barScale} aria-hidden="true">
                      <span style={{ width: `${tokensPerSecond / maxThroughput * 100}%` }} />
                    </span>
                    <span className={styles.benchmarkValue}>{tokensPerSecond} <small>tok/s</small></span>
                  </dd>
                </div>
              ))}
            </dl>
          </figure>
          <div className={styles.actions}>
            <ProjectLink project={minillm} />
            <a className={styles.projectLink} href={`${minillm.url}#rtx-5090-numbers`}>Benchmark setup</a>
          </div>
        </JournalEntry>

        <JournalEntry
          name={uofthacks.name}
          teaser="Toronto’s largest hackathon, bringing together 1000 hackers!"
          preview={
            <Image className={styles.eventLogo} src="/logos/uofthacks.svg" alt="" width={2494} height={1544} unoptimized />
          }
        >
          <p className={styles.roles}>
            Engineer <span>→</span> VP of Engineering <span>→</span> <strong>President</strong>
          </p>
          <div className={styles.actions}>
            <ProjectLink project={uofthacks} />
          </div>
        </JournalEntry>
      </section>

      <section className={styles.more} aria-labelledby="more-projects">
        <h2 id="more-projects">More projects</h2>
        <ul className={styles.projectList} role="list">
          {moreProjects.map(project => (
            <li key={project.name}>
              <div>
                <h3>{project.name}</h3>
                <p className={styles.summary}>{project.description}</p>
              </div>
              <ProjectLink project={project} />
            </li>
          ))}
        </ul>
        <a className={styles.projectLink} href={profile.links.github}>Find more on GitHub</a>
      </section>
    </main>
  )
}
