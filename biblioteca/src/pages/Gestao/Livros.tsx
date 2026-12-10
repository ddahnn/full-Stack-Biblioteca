import { useState } from 'react';
import type { FormEvent } from 'react';
import { bibliotecaApi, gestaoApi } from '../../services/api';
import type { Livro } from '../../services/api';
import { useGestao } from './useGestao';
import s from './Gestao.module.css';

const consultar = async () => {
  const [livros, autores] = await Promise.all([bibliotecaApi.livros(), bibliotecaApi.autores()]);
  return { livros, autores };
};
const vazio = { titulo: '', ano_publicacao: '', editora: '', autor_id: '' };
export default function Livros() {
  const g = useGestao(consultar);
  const [form, setForm] = useState(vazio);
  const [id, setId] = useState<number | null>(null);
  const [autor, setAutor] = useState({ nome: '', pais_origem: '' });
  const [busca, setBusca] = useState('');
  const bloqueado = g.carregando || g.ocupado;
  function limpar() { setId(null); setForm(vazio); }
  function editar(l: Livro) {
    setId(l.isbn); setForm({ titulo: l.titulo, ano_publicacao: String(l.ano_publicacao), editora: l.editora, autor_id: String(l.autor_id) });
  }
  function salvar(e: FormEvent) {
    e.preventDefault();
    const dados = { titulo: form.titulo.trim(), ano_publicacao: Number(form.ano_publicacao), editora: form.editora.trim(), autor_id: Number(form.autor_id) };
    void g.executar(async () => {
      if (id === null) await gestaoApi.criarLivro({ ...dados, disponivel: true });
      else await gestaoApi.editarLivro(id, dados);
      limpar();
    }, id === null ? 'Livro cadastrado.' : 'Livro atualizado.');
  }
  return <main className={s.pagina}>
    <h1>Gerenciar livros</h1>
    {g.erro && <p className={s.erro} role="alert">{g.erro}</p>}
    {g.mensagem && <p className={s.sucesso} role="status">{g.mensagem}</p>}
    <h2>Cadastrar autor</h2>
    <form className={s.form} onSubmit={e => { e.preventDefault(); void g.executar(async () => { await gestaoApi.criarAutor({ nome: autor.nome.trim(), pais_origem: autor.pais_origem.trim() }); setAutor({ nome: '', pais_origem: '' }); }, 'Autor cadastrado.'); }}>
      <label>Nome do autor<input required maxLength={100} value={autor.nome} onChange={e => setAutor({ ...autor, nome: e.target.value })} /></label>
      <label>País de origem<input required maxLength={50} value={autor.pais_origem} onChange={e => setAutor({ ...autor, pais_origem: e.target.value })} /></label>
      <div className={s.acoes}><button disabled={bloqueado}>Cadastrar autor</button></div>
    </form>
    <h2>{id === null ? 'Cadastrar livro' : 'Editar livro ' + id}</h2>
    <form className={s.form} onSubmit={salvar}>
      <label>Título<input required maxLength={100} value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} /></label>
      <label>Ano de publicação<input required type="number" step="1" value={form.ano_publicacao} onChange={e => setForm({ ...form, ano_publicacao: e.target.value })} /></label>
      <label>Editora<input required maxLength={20} value={form.editora} onChange={e => setForm({ ...form, editora: e.target.value })} /></label>
      <label>Autor<select required value={form.autor_id} onChange={e => setForm({ ...form, autor_id: e.target.value })}><option value="">Selecione</option>{g.dados?.autores.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}</select></label>
      <div className={s.acoes}><button disabled={bloqueado}>Salvar livro</button>{id !== null && <button type="button" onClick={limpar}>Cancelar</button>}</div>
    </form>
    <div className={s.acoes}><input aria-label="Filtrar livros" placeholder="Buscar livro" value={busca} onChange={e => setBusca(e.target.value)} /><button disabled={bloqueado} onClick={() => void g.carregar()}>Atualizar lista</button></div>
    {g.carregando ? <p>Carregando...</p> : <div className={s.tabela}><table><thead><tr><th>ISBN</th><th>Título</th><th>Autor</th><th>Editora / ano</th><th>Disponibilidade</th><th>Ações</th></tr></thead><tbody>
      {g.dados?.livros.filter(l => (l.titulo + ' ' + l.isbn + ' ' + (g.dados?.autores.find(a => a.id === l.autor_id)?.nome || '')).toLowerCase().includes(busca.toLowerCase())).map(l => <tr key={l.isbn}><td>{l.isbn}</td><td>{l.titulo}</td><td>{g.dados?.autores.find(a => a.id === l.autor_id)?.nome || l.autor_id}</td><td>{l.editora} / {l.ano_publicacao}</td><td>{l.disponivel ? 'Disponível' : 'Emprestado'}</td><td><div className={s.acoes}><button disabled={bloqueado} onClick={() => editar(l)}>Editar</button><button disabled={bloqueado || !l.disponivel} onClick={() => { if (window.confirm('Excluir ' + l.titulo + '?')) void g.executar(() => gestaoApi.excluirLivro(l.isbn), 'Livro excluído.'); }}>Excluir</button></div></td></tr>)}
    </tbody></table></div>}
  </main>;
}
