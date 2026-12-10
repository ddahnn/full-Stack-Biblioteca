import style from "./Nav.module.css";
import { clienteAtual, sair } from "../../services/sessao";

export default function Nav() {
  const cliente = clienteAtual();
  return (
    <nav>
      <ul>
        <li><a className={style.link} href="/">Home</a></li>
        <li><a className={style.link} href="/biblioteca">Biblioteca</a></li>
        {cliente ? <>
          <li><a className={style.link} href="/emprestimos">Meus empréstimos</a></li>
          <li><button onClick={sair}>Sair ({cliente.nome})</button></li>
        </> : <li><a className={style.link} href="/login">Login</a></li>}
        <li><a className={style.link} href="/gestao/livros">Gerenciar livros</a></li>
        <li><a className={style.link} href="/gestao/pessoas">Gerenciar pessoas</a></li>
        <li><a className={style.link} href="/gestao/emprestimos">Registro de empréstimos</a></li>
        <li><form action="/biblioteca" method="get">
          <input type="search" name="busca" aria-label="Buscar livro" placeholder="Encontre seu livro🔍" defaultValue={new URLSearchParams(window.location.search).get('busca') || ''} />
          <button type="submit">Buscar</button>
        </form></li>
      </ul>
    </nav>
  );
}
