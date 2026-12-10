import styles from "./CardLivro.module.css";
import type { Livro } from "../../services/api";

interface CardLivroProps {
  livro: Livro;
  autor: string;
  onRetirar: () => void;
  ocupado: boolean;
}

export default function CardLivro({ livro, autor, onRetirar, ocupado }: CardLivroProps) {
  return (
    <div className={styles.card}>
      <h2>{livro.titulo}</h2>
      <p>Autor: {autor}</p>
      <p>Ano: {livro.ano_publicacao}</p>
      <p>Editora: {livro.editora}</p>
      <p>ISBN: {livro.isbn}</p>
      <p>{livro.disponivel ? 'Disponível' : 'Indisponível'}</p>
      <button disabled={!livro.disponivel || ocupado} onClick={onRetirar}>Retirar livro</button>
    </div>
  );
}
