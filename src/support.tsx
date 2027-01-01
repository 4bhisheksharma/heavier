import '@fontsource-variable/onest/index.css'
import '@fontsource-variable/unbounded/index.css'
import './kit/kit.css'
import './app.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Support } from './kit/Support.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Support siteName="Heavier" line="Which is heavier, one plate of momo or my thanks for it? It’s close." />
  </StrictMode>,
)
