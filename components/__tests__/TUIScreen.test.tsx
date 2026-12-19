import { fireEvent, render, screen } from '@testing-library/react'
import TUIScreen from '../TUIScreen'

describe('TUIScreen', () => {
  it('shows a real terminal prompt and ready status', () => {
    render(<TUIScreen onExitInteractive={jest.fn()} />)

    expect(screen.getByText('hubert@lumicode:~')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('ready')
  })

  it('runs local commands immediately and recalls them from history', () => {
    render(<TUIScreen onExitInteractive={jest.fn()} />)
    const input = screen.getByRole('textbox')

    fireEvent.change(input, { target: { value: '/about' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(screen.getByText(/Hello! I'm Hubert/)).toBeInTheDocument()
    expect(input).not.toBeDisabled()

    fireEvent.keyDown(input, { key: 'ArrowUp' })
    expect(input).toHaveValue('/about')
  })

  it('filters slash suggestions and lets visitors select them by keyboard or click', () => {
    render(<TUIScreen onExitInteractive={jest.fn()} />)
    const input = screen.getByRole('textbox')

    fireEvent.change(input, { target: { value: '/re' } })
    expect(screen.getByRole('option', { name: /resume/i })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /about/i })).not.toBeInTheDocument()
    fireEvent.keyDown(input, { key: 'Tab' })

    expect(input).toHaveValue('/resume')
    fireEvent.change(input, { target: { value: '/pro' } })
    fireEvent.click(screen.getByRole('option', { name: /projects/i }))
    expect(input).toHaveValue('/projects')
  })

  it('clears terminal output with Control+L', () => {
    render(<TUIScreen onExitInteractive={jest.fn()} />)
    const input = screen.getByRole('textbox')

    expect(screen.getByText(/Welcome to lumicode/)).toBeInTheDocument()
    fireEvent.keyDown(input, { key: 'l', ctrlKey: true })

    expect(screen.queryByText(/Welcome to lumicode/)).not.toBeInTheDocument()
    expect(input).toHaveFocus()
  })
})
