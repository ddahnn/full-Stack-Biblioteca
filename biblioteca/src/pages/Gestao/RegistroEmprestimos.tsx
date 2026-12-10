import { useState } from 'react';
import { bibliotecaApi, gestaoApi } from '../../services/api';
import { useGestao } from './useGestao';
import s from './Gestao.module.css';
const consultar = async () => {
  const [ativos, livros, pessoas] = await Promise.all([gestaoApi.ativos(), bibliotecaApi.livros(), gestaoApi.pessoas()]);
  return { ativos, livros, pessoas };
};
const formatar = (d: string) => d.split('-').reverse().join('/');
function hoje() { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-'); }
export default function RegistroEmprestimos() {
  const g = useGestao(consultar);
  const [cliente, setCliente] = useState('');
  const [livro, setLivro] = useState('');
  const bloqueado = g.carregando || g.ocupado;
  return <main className={s.pagina}>
    <h1>Registro de empréstimos</h1>
    {g.erro && <p className={s.erro} role="alert">{g.erro}</p>}
    {g.mensagem && <p className={s.sucesso} role="status">{g.mensagem}</p>}
    <h2>Registrar retirada</h2>
    <form className={s.form} onSubmit={e => { e.preventDefault(); let data = ''; void g.executar(async () => { const r = await bibliotecaApi.retirar(Number(cliente), Number(livro)); data = formatar(r.data_prevista_devolucao); setLivro(''); }, () => 'Retirada registrada. Devolução prevista: ' + data); }}>
      <label>Cliente<select required value={cliente} onChange={e => setCliente(e.target.value)}><option value="">Selecione</option>{g.dados?.pessoas.map(p => <option value={p.matricula} key={p.matricula}>{p.nome} ({p.matricula})</option>)}</select></label>
      <label>Livro disponível<select required value={livro} onChange={e => setLivro(e.target.value)}><option value="">Selecione</option>{g.dados?.livros.filter(l => l.disponivel).map(l => <option value={l.isbn} key={l.isbn}>{l.titulo} ({l.isbn})</option>)}</select></label>
      <div className={s.acoes}><button disabled={bloqueado}>Registrar empréstimo</button></div>
    </form>
    <h2>Empréstimos ativos</h2>
    <button disabled={bloqueado} onClick={() => void g.carregar()}>Atualizar lista</button>
    {g.carregando ? <p>Carregando...</p> : <div className={s.tabela}><table><thead><tr><th>Cliente</th><th>Livro</th><th>Retirada</th><th>Prazo</th><th>Situação</th><th>Ação</th></tr></thead><tbody>
      {g.dados?.ativos.map(e => <tr key={e.id}><td>{g.dados?.pessoas.find(p => p.matricula === e.cliente_id)?.nome || e.cliente_id}</td><td>{g.dados?.livros.find(l => l.isbn === e.livro_id)?.titulo || e.livro_id}</td><td>{formatar(e.data_retirada)}</td><td>{formatar(e.data_prevista_devolucao)}</td><td>{hoje() > e.data_prevista_devolucao ? 'Em atraso' : 'No prazo'}</td><td><button disabled={bloqueado} onClick={() => { let atraso = 0; void g.executar(async () => { atraso = (await bibliotecaApi.devolver(e.id, hoje())).dias_atraso; }, () => 'Devolução registrada. Dias de atraso: ' + atraso); }}>Devolver</button></td></tr>)}
    </tbody></table>{g.dados?.ativos.length === 0 && <p>Nenhum empréstimo ativo.</p>}</div>}
  </main>;
}
