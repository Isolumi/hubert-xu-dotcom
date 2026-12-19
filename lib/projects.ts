export const projects = {
  meshy: {
    name: 'Meshy',
    description: 'A voice assistant I built for my home. Wi-Fi microphones stream to a Raspberry Pi, and a web dashboard shows what it heard.',
    url: 'https://meshy.lumilumi.xyz/',
    linkLabel: 'Visit Meshy',
  },
  minillm: {
    name: 'MiniLLM',
    description: 'MiniLLM uses continuous batching, a paged KV cache, and custom Triton kernels to boost inference throughput on a single GPU.',
    url: 'https://github.com/Isolumi/minillm',
    linkLabel: 'MiniLLM source',
  },
  uofthacks: {
    name: 'UofTHacks',
    description: 'UofTHacks is a 36-hour hackathon run by students at the University of Toronto. You can show up solo on Friday and leave on Sunday with new friends and something you built together.',
    url: 'https://uofthacks.com/',
    linkLabel: 'Visit UofTHacks',
  },
  npm: {
    name: 'npm',
    description: 'My patch fixed how npm audit handles prereleases and added a test. npm merged it upstream.',
    url: 'https://github.com/npm/metavuln-calculator/pull/166',
    linkLabel: 'Read the merged npm PR',
  },
  lumicode: {
    name: 'lumicode',
    description: 'My homepage has an orb that follows your cursor, a Game of Life background, and a terminal you can poke around in.',
    url: '/',
    linkLabel: 'Explore the homepage',
  },
  kasli: {
    name: 'Kasli OS',
    description: 'A C++ daemon and CLI that give an assistant typed, read-only access to Linux system information and record what it looked up.',
    url: 'https://github.com/Isolumi/kasli-os',
    linkLabel: 'Kasli OS source',
  },
  pacedReader: {
    name: 'Paced Reader',
    description: 'A reading extension for stepping through web pages and supported PDFs at your own pace.',
    url: 'https://github.com/Isolumi/lumi-read',
    linkLabel: 'Paced Reader source',
  },
  coooda: {
    name: 'Coooda',
    description: 'A hands-on course that builds Transformer operations in C++ and CUDA, with checkpoints that compare correctness before optimization.',
    url: 'https://github.com/Isolumi/coooda',
    linkLabel: 'Browse Coooda checkpoints',
  },
} as const

export type Project = (typeof projects)[keyof typeof projects]
