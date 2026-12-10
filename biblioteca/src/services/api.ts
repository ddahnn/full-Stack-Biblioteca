export const API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

export interface Autor { id: number; nome: string; pais_origem: string }
export interface Livro { isbn: number; titulo: string; ano_publicacao: number; editora: string; disponivel: boolean | null; autor_id: number }
export interface Cliente { matricula: number; nome: string }
export interface Emprestimo { id: number; cliente_id: number; livro_id: number; data_retirada: string; data_prevista_devolucao: string; data_devolucao: string | null }

export async function api<T>(rota: string, method = 'GET', dados?: unknown): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(API_URL + rota, {
      method,
      ...(dados !== undefined ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) } : {}),
    });
  } catch {
    throw new Error('Não foi possível conectar à API em ' + API_URL + '. Confira se o backend está em execução.');
  }
  const resultado = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const detail = resultado?.detail;
    throw new Error(typeof detail === 'string' ? detail : Array.isArray(detail)
      ? detail.map((item: { msg?: string }) => item.msg || 'Campo inválido').join('; ')
      : 'Erro na API (' + resposta.status + ').');
  }
  return resultado as T;
}

export const bibliotecaApi = {
  livros: () => api<Livro[]>('/livros/listar'),
  autores: () => api<Autor[]>('/autores/listar'),
  cadastro: (dados: { nome: string; telefone: string; senha: string }) => api<Cliente>('/cliente/criar', 'POST', dados),
  login: (dados: { matricula: number; senha: string }) => api<{ mensagem: string; cliente: Cliente }>('/cliente/login', 'POST', dados),
  emprestimos: (matricula: number) => api<Emprestimo[]>('/emprestimos/cliente/' + matricula),
  retirar: (matricula: number, isbn: number) => api<Emprestimo>('/emprestimos/retirar', 'POST', { cliente_id: matricula, livro_id: isbn }),
  devolver: (id: number, data: string) => api<{ mensagem: string; dias_atraso: number }>('/emprestimos/devolver/' + id, 'PUT', { data_devolucao: data }),
};

export interface Pessoa extends Cliente { telefone: string }
export type DadosLivro = Omit<Livro, 'isbn'>;
export type DadosAutor = Omit<Autor, 'id'>;

export const gestaoApi = {
  pessoas: () => api<Pessoa[]>('/cliente/listar'),
  criarPessoa: (dados: { nome: string; telefone: string; senha: string }) => api<Pessoa>('/cliente/criar', 'POST', dados),
  editarPessoa: (id: number, dados: Pick<Pessoa, 'nome' | 'telefone'>) => api<Pessoa>('/cliente/editar/' + id, 'PUT', dados),
  excluirPessoa: async (id: number) => {
    try { return await api<unknown>('/cliente/deletar/' + id, 'DELETE'); }
    catch (e) {
      if (e instanceof Error && e.message.includes('(500)')) throw new Error('O backend não conseguiu excluir o cliente. Pode haver credenciais ou empréstimos vinculados; a API não permite remover esses vínculos.');
      throw e;
    }
  },
  criarLivro: (dados: DadosLivro) => api<Livro>('/livros/criar/', 'POST', dados),
  editarLivro: (id: number, dados: Partial<DadosLivro>) => api<Livro>('/livros/editar/' + id, 'PUT', dados),
  excluirLivro: async (id: number) => {
    try { return await api<unknown>('/livros/deletar/' + id, 'DELETE'); }
    catch (e) {
      if (e instanceof Error && e.message.includes('(500)')) throw new Error('O backend não conseguiu excluir o livro. Pode haver empréstimos vinculados.');
      throw e;
    }
  },
  criarAutor: (dados: DadosAutor) => api<Autor>('/autores/criar/', 'POST', dados),
  ativos: () => api<Emprestimo[]>('/emprestimos/ativos'),
};
