import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Nav from './pages/Nav/Nav.tsx'
import Biblioteca from './pages/Biblioteca/Biblioteca.tsx'
import Login from './pages/Login/Login.tsx'

const pagina = window.location.pathname === '/login' ? <Login /> : <Biblioteca />

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Nav />
    {pagina}
  </StrictMode>,
)
