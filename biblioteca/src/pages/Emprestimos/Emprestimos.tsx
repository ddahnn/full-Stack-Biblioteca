import { useEffect, useState } from 'react';
import { bibliotecaApi } from '../../services/api';
import type { Cliente, Emprestimo, Livro } from '../../services/api';
import styles from '../Biblioteca/Biblioteca.module.css';

function dataLocal() {
  const hoje = new Date();
  return [hoje.getFullYear(), String(hoje.getMonth() + 1).padStart(2, '0'), String(hoje.getDate()).padStart(2, '0')].join('-');
}
const formatar = (data: string) => data.split('-').reverse().join('/');

export default function Emprestimos({ cliente }: { cliente: Cliente }) {
  const [lista, setLista] = useState<Emprestimo[]>([]);
  const [livros, setLivros] = useState<Livro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    Promise.all([bibliotecaApi.emprestimos(cliente.matricula), bibliotecaApi.livros()])
      .then(([emprestimos, catalogo]) => { setLista(emprestimos); setLivros(catalogo); })
      .catch(e => setErro(e instanceof Error ? e.message : 'Erro ao carregar empréstimos.'))
      .finally(() => setCarregando(false));
  }, [cliente.matricula]);

  async function devolver(id: number) {
    setOcupado(true); setErro(''); setMensagem('');
    try {
      const resultado = await bibliotecaApi.devolver(id, dataLocal());
      setMensagem(resultado.mensagem + '. Dias de atraso: ' + resultado.dias_atraso);
      setLista(anterior => anterior.filter(e => e.id !== id));
    } catch (e) { setErro(e instanceof Error ? e.message : 'Erro ao devolver livro.'); }
    finally { setOcupado(false); }
  }

  return (
    <main className={styles.biblioteca}>
      <h1>Meus empréstimos</h1>
      <p>{cliente.nome} — Matrícula {cliente.matricula}</p>
      {carregando && <p role="status">Carregando...</p>}
      {erro && <p role="alert">{erro} <button onClick={() => window.location.reload()}>Atualizar</button></p>}
      {mensagem && <p role="status">{mensagem}</p>}
      {!carregando && !erro && <p>{lista.length} de 3 empréstimos ativos.</p>}
      {!carregando && !erro && !lista.length && <p>Nenhum empréstimo ativo. <a href="/biblioteca">Ver catálogo</a></p>}
      <div className={styles.cardContainer}>
        {lista.map(e => <article className={styles.emprestimo} key={e.id}>
          <h2>{livros.find(l => l.isbn === e.livro_id)?.titulo || 'Livro ' + e.livro_id}</h2>
          <p>Retirada: {formatar(e.data_retirada)}</p>
          <p>Devolução prevista: {formatar(e.data_prevista_devolucao)}</p>
          {dataLocal() > e.data_prevista_devolucao && <p>Em atraso</p>}
          <button disabled={ocupado} onClick={() => void devolver(e.id)}>Devolver livro</button>
        </article>)}
      </div>
    </main>
  );
}
