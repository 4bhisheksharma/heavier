import * as sound from '../sound.ts'
import type { Versus } from './rooms/game.ts'
import { SameScale } from './SameScale.tsx'

export const game: Versus = {
  id: 'heavier',
  name: 'Heavier',
  title: 'Who knows their weights?',
  says: 'You both get the same question. Be right, and be quick about it.',
  how: (
    <>
      <p>There are eight questions, and each one is harder than the last. You have nine seconds to tap the heavier side, or press the left or right arrow key.</p>
      <p>The right answer is worth two points. If you’re both right, whoever was slower gets one.</p>
      <p>Neither of you can see the other’s pick until you’ve both made one. Each clock runs on its own device, so a slow connection doesn’t cost you anything.</p>
    </>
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
