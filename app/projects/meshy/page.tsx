import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { projects } from '@/lib/projects'
import styles from '../projects.module.css'

const title = 'Meshy | Hubert Xu'
const description = 'How I built a home voice assistant with Wi-Fi satellites, a Raspberry Pi hub, and a web dashboard.'
const path = '/projects/meshy'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    title,
    description,
    url: path,
    type: 'article',
    images: [{ url: '/projects/meshy-hub.jpg', width: 1440, height: 1080, alt: 'Meshy’s Raspberry Pi hub prototype' }],
  },
  twitter: { title, description, card: 'summary_large_image', images: ['/projects/meshy-hub.jpg'] },
}

export default function MeshyPage() {
  return (
    <main className={styles.page}>
      <header className={`${styles.intro} ${styles.storyIntro}`}>
        <Link className={styles.back} href="/projects"><span aria-hidden="true">←</span> All projects</Link>
        <h1>Meshy</h1>
        <p>{projects.meshy.description}</p>
        <a className={styles.projectLink} href={projects.meshy.url}>
          Visit Meshy <span aria-hidden="true">↗</span>
        </a>
      </header>

      <div className={styles.buildGallery}>
        <figure>
          <Image
            src="/projects/meshy-enclosure.jpg"
            alt="The Raspberry Pi and display cable fitted inside the open printed hub enclosure"
            width={750}
            height={1000}
            unoptimized
          />
          <figcaption>The Raspberry Pi fitted inside the printed enclosure</figcaption>
        </figure>
        <figure>
          <Image
            src="/projects/meshy-hub-cad.jpg"
            alt="CAD rendering of the hub with a touchscreen, ears, and a stand"
            width={1000}
            height={800}
            unoptimized
          />
          <figcaption>CAD assembly of the hub enclosure and its stand</figcaption>
        </figure>
      </div>

      <section className={styles.storySection}>
        <h2>How Meshy fits together</h2>
        <ol className={styles.signalPath} role="list">
          <li><h3>Wi-Fi satellite</h3><p>A small microphone captures room audio and streams it to the hub.</p></li>
          <li><h3>Raspberry Pi hub</h3><p>The Rust service processes speech and opens a voice session when it hears its name.</p></li>
          <li><h3>Web dashboard</h3><p>Shows saved activity and hub status so I can see what the device heard.</p></li>
        </ol>
      </section>

      <section className={styles.storySection}>
        <h2>Deciding when to start a conversation</h2>
        <p>I wanted to be able to address Meshy from across the room. The Pi uses Whisper locally to listen for its name. A chime confirms the wake, and a cloud voice session handles the conversation until it times out after 30 seconds of inactivity.</p>
      </section>
    </main>
  )
}
