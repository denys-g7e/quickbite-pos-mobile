import React from 'react'
import ReactDOM from 'react-dom/client'
import { initDatabase } from './lib/db'
import App from './App'
import './index.css'

async function startApp() {
  await initDatabase()
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
}

startApp()
