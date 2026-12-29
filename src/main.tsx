import React from 'react'
import ReactDOM from 'react-dom/client'
import PlatformShell from './platform/PlatformShell.tsx'
import './platform/platform.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PlatformShell />
  </React.StrictMode>,
)
