import { smokeTest } from '../smoke/smoke.ts'

smokeTest('v1', 'v1', {
  skip: [
    'index.html', // a plain list of links to the other pages, not an app page
    'picker/dict.html', // ~17,000 lines of options; slow, to be checked by its own story later
  ],
})
