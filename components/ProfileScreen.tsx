'use client'

import * as Slider from '@radix-ui/react-slider'
import { animate, motionValue } from 'motion'
import Image from 'next/image'
import Link from 'next/link'
import { Fragment, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import GameOfLife from '@/components/GameOfLife'
import GoldenDots from '@/components/GoldenDots'
import OrbCharacter from '@/components/OrbCharacter'
import { profile } from '@/lib/profile'
import styles from './ProfileScreen.module.css'

type Props = {
  animateEntrance?: boolean
  onEnterInteractive: () => void
}

const PROFILE_LINKS = [
  { label: 'GitHub', href: profile.links.github, icon: 'github', newTab: true },
  { label: 'LinkedIn', href: profile.links.linkedin, icon: 'linkedin', newTab: true },
  { label: 'X', href: profile.links.x, icon: 'twitter-x', newTab: true },
  { label: 'Résumé', href: '/Hubert_Xu_Resume.pdf', newTab: true },
  { label: 'Contact', href: `mailto:${profile.links.email}`, newTab: false },
]

const CELL_SIZES = [8, 12, 18]
const STEP_DELAYS = [900, 520, 220]
const GLOW_STRENGTHS = [0.55, 1, 1.5]
const DOT_SIZES = [0.7, 1, 1.4]
const DOT_SPEEDS = [0.6, 1, 1.6]

type LifeSliderProps = {
  id: string
  label: string
  value: number
  options: readonly [string, string, string]
  disabled?: boolean
  describedBy?: string
  reducedMotion: boolean
  onChange: (value: number) => void
}

function LifeSlider({ id, label, value, options, disabled, describedBy, reducedMotion, onChange }: LifeSliderProps) {
  const [dragPosition, setDragPosition] = useState<number | null>(null)
  const pointerStartX = useRef<number | null>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const [thumbPosition] = useState(() => motionValue(value))
  const currentPosition = dragPosition ?? value
  const currentOption = options[Math.round(currentPosition)]

  useEffect(() => {
    const thumb = thumbRef.current
    if (!thumb) return
    const paint = (position: number) => { thumb.style.transform = `translateX(${position * 50}%)` }
    paint(thumbPosition.get())
    const unsubscribe = thumbPosition.on('change', paint)
    return () => {
      unsubscribe()
      thumbPosition.stop()
    }
  }, [thumbPosition])

  const settleAt = (position: number) => {
    pointerStartX.current = null
    thumbPosition.stop()
    setDragPosition(null)
    if (reducedMotion) thumbPosition.jump(position)
    else animate(thumbPosition, position, { type: 'spring', stiffness: 520, damping: 41 })
    onChange(position)
  }

  const moveByKey = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return
    let next: number
    switch (event.key) {
      case 'Home':
      case 'PageDown':
        next = 0
        break
      case 'End':
      case 'PageUp':
        next = 2
        break
      case 'ArrowLeft':
      case 'ArrowDown':
        next = Math.max(0, value - 1)
        break
      case 'ArrowRight':
      case 'ArrowUp':
        next = Math.min(2, value + 1)
        break
      default:
        return
    }
    event.preventDefault()
    settleAt(next)
  }

  return (
    <div className={styles.lifeSettingRow}>
      <span id={id}>{label}</span>
      <span className={styles.lifeValue} aria-hidden="true">{currentOption}</span>
      <Slider.Root
        className={styles.lifeSlider}
        value={[currentPosition]}
        max={2}
        step={0.01}
        disabled={disabled}
        onPointerDown={event => { pointerStartX.current = event.clientX }}
        onPointerMove={event => {
          const startX = pointerStartX.current
          if (startX !== null && Math.abs(event.clientX - startX) >= 3) pointerStartX.current = null
        }}
        onPointerUp={() => { pointerStartX.current = null }}
        onValueChange={([position]) => {
          // Track taps glide to the committed stop. Only drags move the thumb directly.
          if (pointerStartX.current === null) thumbPosition.jump(position)
          setDragPosition(position === value ? null : position)
        }}
        onValueCommit={([position]) => settleAt(Math.round(position))}
        onPointerCancel={() => settleAt(value)}
        onKeyDown={moveByKey}
      >
        <Slider.Track className={styles.lifeSliderTrack}>
          <span className={styles.lifeSliderTicks} aria-hidden="true"><i /><i /><i /></span>
          <span ref={thumbRef} className={styles.lifeSliderHandle} aria-hidden="true" />
        </Slider.Track>
        <Slider.Thumb
          className={styles.lifeSliderThumb}
          aria-labelledby={id}
          aria-valuetext={currentOption}
          aria-describedby={describedBy}
        />
      </Slider.Root>
    </div>
  )
}

export default function ProfileScreen({ animateEntrance = false, onEnterInteractive }: Props) {
  const [background, setBackground] = useState('Golden Dots')
  const dots = background === 'Golden Dots'
  const bioRef = useRef<HTMLDivElement>(null)
  const [cellSize, setCellSize] = useState(1)
  const [density, setDensity] = useState(1)
  const [speed, setSpeed] = useState(1)
  const [glow, setGlow] = useState(1)
  const [refresh, setRefresh] = useState(0)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const settingsRef = useRef<HTMLDivElement>(null)
  const settingsTriggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest('a, button, input, textarea, select, [role="slider"]')) return
      if (event.key === '/' || event.key === 'Enter') onEnterInteractive()
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onEnterInteractive])

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) return
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!settingsOpen) return

    const closeOnOutside = (event: PointerEvent) => {
      if (!settingsRef.current?.contains(event.target as Node)) setSettingsOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (settingsRef.current?.contains(document.activeElement)) settingsTriggerRef.current?.focus()
      setSettingsOpen(false)
    }

    window.addEventListener('pointerdown', closeOnOutside)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('pointerdown', closeOnOutside)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [settingsOpen])

  return (
    <section className={animateEntrance ? `${styles.screen} ${styles.arrival}` : styles.screen} aria-labelledby="profile-name">
      {dots ? (
        <GoldenDots
          bioRef={bioRef} density={density} size={DOT_SIZES[cellSize]} speed={DOT_SPEEDS[speed]}
          glow={GLOW_STRENGTHS[glow]} refresh={refresh}
        />
      ) : (
        <GameOfLife
          cellSize={CELL_SIZES[cellSize]}
          stepDelay={STEP_DELAYS[speed]}
          glowStrength={GLOW_STRENGTHS[glow]}
          refresh={refresh}
        />
      )}

      <div className={styles.profile}>
        <OrbCharacter />

        <div className={styles.bio} ref={bioRef}>
          <div className={styles.identity}>
            <h1 id="profile-name">{profile.name}</h1>
            <nav className={styles.links} aria-label="Profile links">
              {PROFILE_LINKS.map(({ label, href, icon, newTab }) => (
                <a
                  key={label}
                  href={href}
                  target={newTab ? '_blank' : undefined}
                  rel={newTab ? 'noreferrer' : undefined}
                  className={icon ? styles.iconLink : styles.textLink}
                  aria-label={icon ? label : undefined}
                  title={icon ? label : undefined}
                >
                  {icon ? <Image src={`/icons/profile/${icon}.svg`} alt="" width={16} height={16} /> : label}
                </a>
              ))}
            </nav>
          </div>

          <dl className={styles.details}>
            <div className={styles.row}>
              <dt>Experience</dt>
              <dd>
                <button
                  type="button"
                  className={styles.companyFan}
                  aria-label={`Show experience: ${profile.companies
                    .map(company => `${company.name}, ${company.role}`)
                    .join('; ')}`}
                >
                  {profile.companies.map(company => (
                    <span className={styles.companyBadge} key={company.name}>
                      <Image
                        className={styles.companyLogo}
                        src={company.logo}
                        alt={`${company.name} logo`}
                        width={22}
                        height={22}
                      />
                      <span className={styles.companyCopy}>
                        <span className={styles.companyName}>{company.name}</span>
                        <span className={styles.companyRole}>{company.role}</span>
                      </span>
                    </span>
                  ))}
                </button>
              </dd>
            </div>

            <div className={`${styles.row} ${styles.projectsRow}`}>
              <dt>Projects</dt>
              <dd>
                <Link className={styles.projectsLink} href="/projects">
                  See what I&apos;ve been working on :){' '}
                  <span className={styles.projectsArrow} aria-hidden="true">→</span>
                </Link>
              </dd>
            </div>

            <div className={styles.row}>
              <dt>School</dt>
              <dd>
                <button type="button" className={styles.schoolReveal} aria-label="Show education details">
                  <span className={styles.schoolLogo} aria-hidden="true">
                    <Image src="/logos/uoft.svg" alt="" width={429} height={159} />
                  </span>
                  <span className={styles.schoolName}>{profile.school}</span>
                  <span className={styles.schoolDetail}>Computer Science · 2027</span>
                </button>
              </dd>
            </div>

            <div className={styles.row}>
              <dt>Hobbies</dt>
              <dd>
                <span className={styles.hobbyList}>
                  {profile.hobbies.map((hobby, hobbyIndex) => (
                    <Fragment key={hobby}>
                      {hobbyIndex > 0 && <span className={styles.hobbySeparator} aria-hidden="true">·</span>}
                      <button
                        type="button"
                        className={styles.hobbyWord}
                        data-hobby={hobby}
                        aria-label={`Animate ${hobby}`}
                      >
                        {Array.from(hobby).map((character, characterIndex) => (
                          <span
                            className={styles.hobbyGlyph}
                            key={`${character}-${characterIndex}`}
                            style={{ '--character-index': characterIndex } as CSSProperties}
                          >
                            {character}
                          </span>
                        ))}
                      </button>
                    </Fragment>
                  ))}
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div ref={settingsRef} className={styles.lifeSettings}>
        <div className={styles.lifeSurface} data-open={settingsOpen ? '' : undefined}>
          <div className={styles.lifeHeader}>
            <select
              aria-label="Background" value={background} className={styles.lifeTitle}
              disabled={!settingsOpen} onChange={event => setBackground(event.target.value)}
            >
              <option>Golden Dots</option>
              <option>Game of Life</option>
            </select>
            <button
              ref={settingsTriggerRef}
              type="button"
              className={styles.lifeSettingsTrigger}
              aria-label={settingsOpen ? 'Close background settings' : 'Background settings'}
              aria-controls="life-settings"
              aria-expanded={settingsOpen}
              title={settingsOpen ? 'Close settings' : 'Background settings'}
              onClick={() => setSettingsOpen(open => !open)}
            >
              <span className={styles.lifeGridIcon} aria-hidden="true">
                {Array.from({ length: 9 }, (_, index) => <span key={index} />)}
              </span>
              <span className={styles.lifeCloseIcon} aria-hidden="true" />
            </button>
          </div>
          <div
            id="life-settings"
            className={styles.lifePanelClip}
            role="group"
            aria-label={`${background} settings`}
            aria-hidden={!settingsOpen}
            inert={!settingsOpen}
          >
            <div className={styles.lifePanelBody}>
              <div className={styles.lifePanel}>
                {dots && (
                  <LifeSlider
                    id="dot-density" label="Density" value={density} reducedMotion={reducedMotion}
                    options={['Sparse', 'Normal', 'Dense']} onChange={setDensity}
                  />
                )}
                <LifeSlider
                  id="life-cell-size" label={dots ? 'Dot size' : 'Cell size'} value={cellSize} reducedMotion={reducedMotion}
                  options={['Small', 'Normal', 'Large']} onChange={setCellSize}
                />
                <LifeSlider
                  id="life-speed" label="Speed" value={speed} reducedMotion={reducedMotion}
                  options={['Slow', 'Normal', 'Fast']} onChange={setSpeed}
                  disabled={reducedMotion} describedBy={reducedMotion ? 'life-motion-note' : undefined}
                />
                {reducedMotion && <p id="life-motion-note" className={styles.lifeMotionNote}>Motion is off in your device settings.</p>}
                <LifeSlider
                  id="life-glow" label="Glow" value={glow} reducedMotion={reducedMotion}
                  options={['Low', 'Normal', 'Bright']} onChange={setGlow}
                />
                <button className={styles.lifeShuffle} type="button" onClick={() => setRefresh(value => value + 1)}>
                  <span aria-hidden="true">↻</span>
                  Shuffle pattern
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className={styles.footer}>
        <span className={styles.footerPrompt}>Want to learn more?</span>
        <button type="button" className={styles.enterButton} onClick={onEnterInteractive}>
          <kbd>/</kbd>
          <span>Enter lumicode</span>
        </button>
      </footer>
    </section>
  )
}
