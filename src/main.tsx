import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import 'lenis/dist/lenis.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './components/hero.css'
import './motion.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
import './components/exhibits.css'
import './studio.css'
import './experience.css'
import './cinema.css'
import './screening.css'
import './finishing.css'
import './gallery.css'
import './edition.css'
import './atelier.css'
import './journal.css'
import './profile.css'

import './showcase.css'
import './refinements.css'
import './phone.css'
