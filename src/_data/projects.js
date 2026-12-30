/**
 * The doors of trust.dance. A new project is one new entry here, nothing else.
 *
 * Needed:   name, url, who (the visitor, in the first person), what (one or two
 *           plain sentences), state (what is true today), floor (its color)
 * Optional: floorDark  the color in dark mode
 *           font       a package of @fontsource-variable, and its weight
 *           shoes      sneaker, leather, heel, or bare     (lib/steps.js)
 *           dance      turn, box, side, or walk            (lib/steps.js)
 *           help       where a question about it goes
 * Text on a floor is white, and the check refuses a floor that is too light.
 */
const projects = [
  {
    name: 'Attention',
    url: 'https://attention.trust.dance/',
    who: 'I use X, and I want to know whom to believe.',
    what: 'A browser extension. Beside an account or a post on X, it shows what the people you trust think of it.',
    state: 'Version 0.1.0, not in the Chrome Web Store yet.',
    floor: '#0b7a70',
    floorDark: '#0a5a53',
    font: ['gabarito', 800],
    shoes: 'sneaker',
    dance: 'turn',
    help: { text: 'Help with Attention', url: 'https://attention.trust.dance/help/' },
  },
  {
    name: 'Digital Trust Protocol',
    url: 'https://dtp.trust.dance/',
    who: 'I build apps, or I want to know how it works.',
    what: 'DTP is the open format beneath Attention. People write down whom they trust and sign it, and any app can read it.',
    state: 'Still a draft.',
    floor: '#0a1f44',
    floorDark: '#112c5e',
    font: ['stix-two-text', 500],
    shoes: 'leather',
    dance: 'box',
    help: { text: 'Questions about DTP', url: 'https://github.com/DigitalTrustProtocol/dtp-website/issues' },
  },
]

// TRIAL=5 fills up with invented projects, to see how the page looks with more doors.
const invented = [
  { name: 'Quarantine', who: 'I get mail from strangers.', what: 'An invented project, only here to try the page with more doors.', state: 'Invented.', floor: '#7a3b12', floorDark: '#5e2e10' },
  { name: 'Second Opinion', who: 'I read the news, and I want to know who stands behind it.', what: 'An invented project, only here to try the page with more doors.', state: 'Invented.', floor: '#5a2a6e', floorDark: '#47225a' },
  { name: 'Doorbell', who: 'Somebody rings, and I do not know them.', what: 'An invented project, only here to try the page with more doors.', state: 'Invented.', floor: '#8a2440', floorDark: '#691d33' },
].map((p) => ({ ...p, url: 'https://trust.dance/' }))

export default process.env.TRIAL ? [...projects, ...invented].slice(0, Number(process.env.TRIAL)) : projects
