import { act, render } from '@testing-library/react'
import GameOfLife from '../GameOfLife'

describe('GameOfLife display settings', () => {
  const context = {
    clearRect: jest.fn(),
    fillRect: jest.fn(),
    setTransform: jest.fn(),
    fillStyle: '',
  }

  beforeEach(() => {
    jest.useFakeTimers()
    jest.spyOn(Math, 'random').mockReturnValue(0.9)
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(context as unknown as CanvasRenderingContext2D)
    jest.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 0, y: 0, left: 0, top: 0, right: 120, bottom: 120,
      width: 120, height: 120, toJSON: () => ({}),
    })
    context.clearRect.mockClear()
    context.fillRect.mockClear()
    context.setTransform.mockClear()
  })

  afterEach(() => {
    jest.restoreAllMocks()
    jest.useRealTimers()
  })

  it('morphs a blinker continuously through a speed change and leaves its center steady', () => {
    let index = 0
    jest.mocked(Math.random).mockImplementation(() => [43, 44, 45].includes(index++) ? 0.9 : 0)
    const { rerender } = render(
      <GameOfLife cellSize={12} stepDelay={512} glowStrength={1} refresh={0} />,
    )
    expect(context.fillRect).toHaveBeenCalledWith(49, 49, 10, 10)
    context.fillRect.mockClear()
    act(() => { jest.advanceTimersByTime(128) })
    rerender(<GameOfLife cellSize={12} stepDelay={256} glowStrength={1} refresh={0} />)
    expect(index).toBe(100)

    // At half a generation, the horizontal and vertical arms are equally visible.
    act(() => { jest.advanceTimersByTime(64) })
    expect(context.fillRect).toHaveBeenCalledWith(49.5, 37.5, 9, 9)
    expect(context.fillRect).toHaveBeenCalledWith(37.5, 49.5, 9, 9)
    act(() => { jest.advanceTimersByTime(128) })
    expect(context.fillRect).toHaveBeenCalledWith(49, 37, 10, 10)
    expect(context.fillRect).not.toHaveBeenCalledWith(49, 49, 10, 10)
  })

  it('starts a new pattern when cell size changes or a new pattern is requested', () => {
    const { rerender } = render(
      <GameOfLife cellSize={12} stepDelay={520} glowStrength={1} refresh={0} />,
    )
    const initialSeeds = (Math.random as jest.Mock).mock.calls.length

    rerender(<GameOfLife cellSize={18} stepDelay={520} glowStrength={1} refresh={0} />)
    const sizeSeeds = (Math.random as jest.Mock).mock.calls.length
    expect(sizeSeeds).toBeGreaterThan(initialSeeds)

    rerender(<GameOfLife cellSize={18} stepDelay={520} glowStrength={1} refresh={1} />)
    expect((Math.random as jest.Mock).mock.calls.length).toBeGreaterThan(sizeSeeds)
  })
})
