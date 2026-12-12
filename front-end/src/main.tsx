import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Remove o token persistido pela versão anterior; a sessão agora vive em cookie HttpOnly.
localStorage.removeItem('@TodoApp:token')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
