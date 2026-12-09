import style from "./Nav.module.css";

export default function Nav() {
  return (
    <nav>
      <ul>
        <li><a className={style.link} href="/">Home</a></li>
        <li><a className={style.link} href="/biblioteca">Biblioteca</a></li>
        <li><a className={style.link} href="/login">Login</a></li>
        <li><input type="search" placeholder="Encontre seu livro🔍" /></li>
      </ul>
    </nav>
  );
}