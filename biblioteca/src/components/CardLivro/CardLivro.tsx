import styles from "./CardLivro.module.css";

interface CardLivroProps {
  titulo: string;
  autor: string;
  ano?: number;
  capa?: string;
  isbn: string;
  descricao?: string;
  imagem?: string;
}

function CardLivro(props: CardLivroProps) {
  const imagem = props.capa ?? props.imagem;

  return (
    <div className={styles.card}>
      {imagem && <img src={imagem} alt={`Capa do livro ${props.titulo}`} />}
      <h2>{props.titulo}</h2>
      <p>Autor: {props.autor}</p>
      {props.ano !== undefined && <p>Ano: {props.ano}</p>}
      {props.descricao && <p>{props.descricao}</p>}
      <p>ISBN: {props.isbn}</p>
    </div>
  );
}

export default CardLivro;