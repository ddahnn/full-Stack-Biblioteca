import { useEffect, useState } from 'react';
import styles from "./Biblioteca.module.css";
import CardLivro from "../../components/CardLivro/CardLivro";
import { bibliotecaApi } from '../../services/api';
import type { Autor, Livro } from '../../services/api';
import { clienteAtual } from '../../services/sessao';

export default function Biblioteca() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [autores, setAutores] = useState<Autor[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [busca, setBusca] = useState(new URLSearchParams(window.location.search).get('busca') || '');

  async function carregar() {
    setCarregando(true); setErro('');
    try {
      const [dados, nomes] = await Promise.all([bibliotecaApi.livros(), bibliotecaApi.autores()]);
      setLivros(dados);
      setAutores(nomes);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar catálogo.');
    } finally { setCarregando(false); }
  }
  useEffect(() => {
    let ativo = true;
    Promise.all([bibliotecaApi.livros(), bibliotecaApi.autores()])
      .then(([dados, nomes]) => { if (ativo) { setLivros(dados); setAutores(nomes); } })
      .catch(e => { if (ativo) setErro(e instanceof Error ? e.message : "Erro ao carregar catálogo."); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, []);
  const nomeAutor = (id: number) => autores.find(a => a.id === id)?.nome || 'Autor não encontrado';
  const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const filtrados = livros.filter(l => normalizar([l.titulo, nomeAutor(l.autor_id), l.editora, l.isbn].join(' ')).includes(normalizar(busca)));

  async function retirar(livro: Livro) {
    const cliente = clienteAtual();
    if (!cliente) { window.location.assign('/login'); return; }
    setOcupado(true); setErro(''); setMensagem('');
    try {
      const emprestimo = await bibliotecaApi.retirar(cliente.matricula, livro.isbn);
      setMensagem('Livro retirado! Devolução prevista: ' + emprestimo.data_prevista_devolucao.split('-').reverse().join('/'));
      setLivros(anteriores => anteriores.map(l => l.isbn === livro.isbn ? { ...l, disponivel: false } : l));
      await carregar();
    } catch (e) { setErro(e instanceof Error ? e.message : 'Erro ao retirar livro.'); }
    finally { setOcupado(false); }
  }

  return (
    <main className={styles.biblioteca}>
      <h1>Biblioteca</h1>
      <input aria-label="Filtrar catálogo" type="search" placeholder="Título, autor, editora ou ISBN" value={busca} onChange={e => setBusca(e.target.value)} />
      {mensagem && <p role="status">{mensagem} — <a href="/emprestimos">Meus empréstimos</a></p>}
      {erro && <p role="alert">{erro} <button onClick={() => void carregar()} disabled={ocupado || carregando}>Atualizar catálogo</button></p>}
      {carregando ? <p role="status">Carregando livros...</p> : <>
        {!erro && filtrados.length === 0 && <p>{livros.length ? 'Nenhum livro encontrado.' : 'Nenhum livro cadastrado.'}</p>}
        <div className={styles.cardContainer}>
          {filtrados.map(livro => <CardLivro key={livro.isbn} livro={livro} autor={nomeAutor(livro.autor_id)} ocupado={ocupado} onRetirar={() => void retirar(livro)} />)}
        </div>
      </>}
    </main>
  );
}
