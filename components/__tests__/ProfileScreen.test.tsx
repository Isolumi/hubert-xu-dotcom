import { fireEvent, render, screen, within } from '@testing-library/react'
import ProfileScreen from '../ProfileScreen'

const mockOnEnterInteractive = jest.fn()

jest.mock('../GameOfLife', () => function MockGameOfLife({
  cellSize, stepDelay, glowStrength, refresh,
}: { cellSize: number, stepDelay: number, glowStrength: number, refresh: number }) {
  return <div data-testid="game-of-life" data-cell-size={cellSize} data-step-delay={stepDelay} data-glow={glowStrength} data-refresh={refresh} />
})

jest.mock('../OrbCharacter', () => function MockOrbCharacter() {
  return <div data-testid="orb-character" />
})

describe('ProfileScreen', () => {
  beforeEach(() => {
    mockOnEnterInteractive.mockClear()
  })

  it('renders real company logos and interactive detail rows', () => {
    render(<ProfileScreen onEnterInteractive={mockOnEnterInteractive} />)

    expect(screen.getByText('Amazon')).toBeInTheDocument()
    expect(screen.getByText('MedMe')).toBeInTheDocument()
    expect(screen.getByText('UofTHacks')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Amazon logo' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'MedMe logo' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'UofTHacks logo' })).toBeInTheDocument()
    expect(screen.getByText('University of Toronto')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show education details' })).toBeInTheDocument()
  })

  it('pairs each company with its role in the experience fan', () => {
    render(<ProfileScreen onEnterInteractive={mockOnEnterInteractive} />)

    const amazonCard = screen.getByText('Amazon').parentElement
    const medMeCard = screen.getByText('MedMe').parentElement
    const uofthacksCard = screen.getByText('UofTHacks').parentElement

    expect(amazonCard).not.toBeNull()
    expect(medMeCard).not.toBeNull()
    expect(uofthacksCard).not.toBeNull()
    expect(within(amazonCard!).getByText('SDE')).toBeInTheDocument()
    expect(within(medMeCard!).getByText('SWE')).toBeInTheDocument()
    expect(within(uofthacksCard!).getByText('President')).toBeInTheDocument()
  })

  it('makes each lowercase hobby its own text animation target', () => {
    render(<ProfileScreen onEnterInteractive={mockOnEnterInteractive} />)

    const basketball = screen.getByRole('button', { name: 'Animate basketball' })
    const building = screen.getByRole('button', { name: 'Animate building' })
    const dillyDallying = screen.getByRole('button', { name: 'Animate dilly-dallying' })

    expect(basketball).toHaveTextContent('basketball')
    expect(building).toHaveTextContent('building')
    expect(dillyDallying).toHaveTextContent('dilly-dallying')
    expect(screen.queryByRole('button', { name: 'Animate hobbies' })).not.toBeInTheDocument()
  })

  it('renders the five profile links below the name', () => {
    render(<ProfileScreen onEnterInteractive={mockOnEnterInteractive} />)

    const identity = screen.getByRole('heading', { name: 'Hubert Xu' }).parentElement!
    const links = within(within(identity).getByRole('navigation', { name: 'Profile links' }))

    expect(links.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/isolumi')
    expect(links.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/~hx/')
    expect(links.getByRole('link', { name: 'X' })).toHaveAttribute('href', 'https://x.com/Isolumi')
    expect(links.getByRole('link', { name: 'Résumé' })).toHaveAttribute('href', '/Hubert_Xu_Resume.pdf')
    expect(links.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', 'mailto:hubertx98@gmail.com')
  })

  it('links to Projects between Experience and School', () => {
    render(<ProfileScreen onEnterInteractive={mockOnEnterInteractive} />)

    const row = screen.getByText('Projects', { selector: 'dt' }).parentElement!
    expect(row.previousElementSibling).toHaveTextContent('Experience')
    expect(row.nextElementSibling).toHaveTextContent('School')
    const projectsLink = within(row).getByRole('link', { name: "See what I've been working on :)" })
    expect(projectsLink).toHaveAttribute('href', '/projects')
  })

  it('enters lumicode from the button or keyboard', () => {
    render(<ProfileScreen onEnterInteractive={mockOnEnterInteractive} />)

    expect(screen.getByText('Want to learn more?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Enter lumicode/i }))
    fireEvent.keyDown(window, { key: '/' })
    fireEvent.keyDown(window, { key: 'Enter' })

    expect(mockOnEnterInteractive).toHaveBeenCalledTimes(3)
  })

  it('makes the company fan keyboard focusable', () => {
    render(<ProfileScreen onEnterInteractive={mockOnEnterInteractive} />)

    const fan = screen.getByRole('button', { name: /Show experience/i })
    fan.focus()

    expect(fan).toHaveFocus()
  })

  it('moves the background sliders between their named options with the keyboard', () => {
    render(<ProfileScreen onEnterInteractive={mockOnEnterInteractive} />)

    const trigger = screen.getByRole('button', { name: 'Background settings' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(trigger)

    expect(screen.getByRole('slider', { name: 'Dot size' })).toBeInTheDocument()
    fireEvent.change(screen.getByRole('combobox', { name: 'Background' }), { target: { value: 'Game of Life' } })
    const panel = screen.getByRole('group', { name: 'Game of Life settings' })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')

    const background = screen.getByTestId('game-of-life')
    const cellSize = within(panel).getByRole('slider', { name: 'Cell size' })
    expect(background).toHaveAttribute('data-cell-size', '12')
    fireEvent.keyDown(cellSize, { key: 'End' })
    expect(cellSize).toHaveAttribute('aria-valuenow', '2')
    expect(cellSize).toHaveAttribute('aria-valuetext', 'Large')
    expect(background).toHaveAttribute('data-cell-size', '18')

    const speed = within(panel).getByRole('slider', { name: 'Speed' })
    fireEvent.keyDown(speed, { key: 'ArrowRight' })
    expect(speed).toHaveAttribute('aria-valuetext', 'Fast')
    expect(background).toHaveAttribute('data-step-delay', '220')

    const glow = within(panel).getByRole('slider', { name: 'Glow' })
    fireEvent.keyDown(glow, { key: 'Home' })
    expect(glow).toHaveAttribute('aria-valuetext', 'Low')
    expect(background).toHaveAttribute('data-glow', '0.55')

    fireEvent.click(within(panel).getByRole('button', { name: 'Shuffle pattern' }))
    expect(background).toHaveAttribute('data-refresh', '1')
    glow.focus()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('group', { name: 'Game of Life settings' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})
