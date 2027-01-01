import '@fontsource-variable/onest/index.css'
import '@fontsource-variable/unbounded/index.css'
import './kit/kit.css'
import './app.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { NotFound } from './kit/NotFound.tsx'
import { Zero } from './Lost.tsx'
import './lost.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NotFound
      siteName="Heavier"
      headline="There’s nothing on the scale"
      note="This page weighs exactly zero. Let’s go back to the heavy things."
      act="Lift the weight"
      zero={<Zero />}
    />
  </StrictMode>,
)
