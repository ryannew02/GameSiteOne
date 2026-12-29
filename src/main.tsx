import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { ENABLED_FEATURES } from './features/registry.ts'
import { gameEngine } from './game/engine.ts'
import './styles/base.css'
import './styles/hud.css'
import './styles/overlays.css'

gameEngine.registerFeatures(ENABLED_FEATURES)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
