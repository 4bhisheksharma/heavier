import '@fontsource-variable/onest/index.css'
import '@fontsource-variable/unbounded/index.css'
import './kit/kit.css'
import './app.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { NotFound } from './kit/NotFound.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NotFound
      siteName="Heavier"
      headline="Nothing to weigh here"
      note="Both pans are empty at this address."
    />
  </StrictMode>,
)
