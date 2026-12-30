import { Steps } from '../kit/Help.tsx'
import * as sound from '../sound.ts'
import type { Versus } from './rooms/game.ts'
import { SameScale } from './SameScale.tsx'

export const game: Versus = {
  id: 'heavier',
  name: 'Heavier',
  title: 'Who knows their weights?',
  says: 'You both get the same question. Be right, and be quick about it.',
  how: (
    <Steps
      steps={[
        ['Pick', 'Tap the heavier side, or press the left or right arrow key.'],
        ['Be quick', 'There are eight questions, with nine seconds for each.'],
        ['Win', 'Right is two points. If you’re both right, the slower one gets one point.'],
        ['No peeking', 'You see each other’s pick once you’ve both made one.'],
      ]}
    />
  ),
  ending({ how, won }, _, me, other) {
    if (how === 'gone') return { title: 'Stopped halfway', text: `${other} lost the connection, so nobody won.` }
    const [a, b] = how.split(' ').map(Number)
    const [mine, theirs] = me === 'a' ? [a, b] : [b, a]
    if (won === 'draw') return { title: `${mine}–${theirs}, dead level`, text: 'The scale isn’t moving at all.' }
    if (won === me) return { title: `You won ${mine}–${theirs}`, text: mine - theirs > 5 ? 'That one wasn’t close.' : `${other} wasn’t far behind.` }
    return { title: `${other} won ${theirs}–${mine}`, text: theirs - mine > 5 ? 'The next one’s yours.' : 'You weren’t far behind.' }
  },
  Play: SameScale,
  press: sound.press,
  start: sound.startSound,
}
