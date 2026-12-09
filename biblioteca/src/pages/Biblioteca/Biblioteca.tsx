import styles from "./Biblioteca.module.css";
import CardLivro from "../../components/CardLivro/CardLivro.tsx";

export default function Biblioteca() {
  return (
    <div className={styles.biblioteca}>
        <h1>Biblioteca</h1>
        <div className={styles.cardContainer}>
            <CardLivro
            titulo="O Senhor dos Anéis"
            autor="J.R.R. Tolkien"
            descricao="Uma épica aventura na Terra-média."
            imagem="https://upload.wikimedia.org/wikipedia/en/8/8e/The_Lord_of_the_Rings_cover.gif"
            isbn="978-0-618-64015-7"
            />
            <CardLivro
                titulo="1984"
                autor="George Orwell"
                descricao="Um distopia sobre vigilância e controle."
                imagem="https://upload.wikimedia.org/wikipedia/en/5/53/1984firsteditioncover.jpg"
                isbn="978-0-452-28423-4"
            />
        </div>
    </div>
  );
}
