import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Nav from './pages/Nav/Nav.tsx'
import Biblioteca from './pages/Biblioteca/Biblioteca.tsx'
import Login from './pages/Login/Login.tsx'

import Emprestimos from './pages/Emprestimos/Emprestimos.tsx'
import Livros from './pages/Gestao/Livros'
import Pessoas from './pages/Gestao/Pessoas'
import RegistroEmprestimos from './pages/Gestao/RegistroEmprestimos'
import { clienteAtual } from './services/sessao'

const cliente = clienteAtual()
const caminho = window.location.pathname.replace(/\/$/, '')
const pagina = caminho === '/gestao/livros' ? <Livros /> : caminho === '/gestao/pessoas' ? <Pessoas /> : caminho === '/gestao/emprestimos' ? <RegistroEmprestimos /> : caminho === '/login' ? <Login /> : caminho === '/emprestimos' ? (cliente ? <Emprestimos cliente={cliente} /> : <Login />) : <Biblioteca />

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Nav />
    {pagina}
  </StrictMode>,
)
