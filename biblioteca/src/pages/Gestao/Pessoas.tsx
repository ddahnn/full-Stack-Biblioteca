import { useState } from 'react';
import type { FormEvent } from 'react';
import { gestaoApi } from '../../services/api';
import type { Pessoa } from '../../services/api';
import { useGestao } from './useGestao';
import s from './Gestao.module.css';

const vazio = { nome: '', telefone: '', senha: '' };
export default function Pessoas() {
  const g = useGestao(gestaoApi.pessoas);
  const [form, setForm] = useState(vazio);
  const [id, setId] = useState<number | null>(null);
  const [busca, setBusca] = useState('');
  const bloqueado = g.carregando || g.ocupado;
  function limpar() { setId(null); setForm(vazio); }
  function editar(p: Pessoa) { setId(p.matricula); setForm({ nome: p.nome, telefone: p.telefone, senha: '' }); }
  function salvar(e: FormEvent) {
    e.preventDefault();
    const dados = { nome: form.nome.trim(), telefone: form.telefone.trim() };
    let novaMatricula = 0;
    void g.executar(async () => {
      if (id === null) novaMatricula = (await gestaoApi.criarPessoa({ ...dados, senha: form.senha })).matricula;
      else await gestaoApi.editarPessoa(id, dados);
      limpar();
    }, () => novaMatricula ? 'Cliente cadastrado. Matrícula: ' + novaMatricula : 'Cliente atualizado.');
  }
  return <main className={s.pagina}>
    <h1>Gerenciar pessoas</h1>
    {g.erro && <p className={s.erro} role="alert">{g.erro}</p>}
    {g.mensagem && <p className={s.sucesso} role="status">{g.mensagem}</p>}
    <h2>{id === null ? 'Cadastrar cliente' : 'Editar matrícula ' + id}</h2>
    <form className={s.form} onSubmit={salvar}>
      <label>Nome<input required maxLength={50} value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })}/></label>
      <label>Telefone<input required type="tel" maxLength={11} pattern="[0-9]{10,11}" value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })}/></label>
      {id === null && <label>Senha<input required type="password" minLength={8} autoComplete="new-password" value={form.senha} onChange={e => setForm({ ...form, senha: e.target.value })}/></label>}
      <div className={s.acoes}><button disabled={bloqueado}>Salvar cliente</button>{id !== null && <button type="button" onClick={limpar}>Cancelar</button>}</div>
    </form>
    <div className={s.acoes}><input aria-label="Filtrar pessoas" placeholder="Nome ou matrícula" value={busca} onChange={e => setBusca(e.target.value)}/><button disabled={bloqueado} onClick={() => void g.carregar()}>Atualizar lista</button></div>
    {g.carregando ? <p>Carregando...</p> : <div className={s.tabela}><table><thead><tr><th>Matrícula</th><th>Nome</th><th>Telefone</th><th>Ações</th></tr></thead><tbody>
      {g.dados?.filter(p => (p.nome + ' ' + p.matricula).toLowerCase().includes(busca.toLowerCase())).map(p => <tr key={p.matricula}><td>{p.matricula}</td><td>{p.nome}</td><td>{p.telefone}</td><td><div className={s.acoes}><button disabled={bloqueado} onClick={() => editar(p)}>Editar</button><button disabled={bloqueado} onClick={() => { if (window.confirm('Excluir ' + p.nome + '?')) void g.executar(() => gestaoApi.excluirPessoa(p.matricula), 'Cliente excluído.'); }}>Excluir</button></div></td></tr>)}
    </tbody></table></div>}
  </main>;
}
