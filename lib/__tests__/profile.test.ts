import { profile } from '../profile'

describe('profile', () => {
  it('matches the current resume', () => {
    expect(profile.links.email).toBe('hubertx98@gmail.com')
    expect(profile.skills).toEqual(expect.arrayContaining(['C++', 'Rust', 'CUDA', 'Triton', 'K8s']))
    expect(profile.resumeHighlights.experience).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Amazon'),
        expect.stringContaining('77%'),
        expect.stringContaining('MedMe Health'),
        expect.stringContaining('43%'),
        expect.stringContaining('4,000+'),
      ]),
    )
    expect(profile.projects.map(project => project.name)).toEqual([
      'Meshy',
      'MiniLLM',
      'UofTHacks',
      'npm',
      'lumicode',
      'Kasli OS',
      'Paced Reader',
      'Coooda',
    ])
  })
})
