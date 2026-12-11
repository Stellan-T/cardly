import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import './styles/components.css'
import App from './App'
import { applyAppChrome } from './lib/appChrome'

// The theme is already on the page (index.html sets it); match the icons to it.
applyAppChrome()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
