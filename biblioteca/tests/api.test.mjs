import test from 'node:test';
import assert from 'node:assert/strict';
import { bibliotecaApi, API_URL } from '../src/services/api.ts';

test('rotas, métodos e corpos correspondem aos contratos FastAPI', async (t) => {
  const chamadas = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    chamadas.push([url.replace(API_URL, ''), options.method, options.body && JSON.parse(options.body)]);
    return Response.json({ ok: true });
  });
  await bibliotecaApi.livros();
  await bibliotecaApi.autores();
  await bibliotecaApi.cadastro({ nome: 'Teste', telefone: '51999999999', senha: 'senha123' });
  await bibliotecaApi.login({ matricula: 1, senha: 'senha123' });
  await bibliotecaApi.emprestimos(1);
  await bibliotecaApi.retirar(1, 2);
  await bibliotecaApi.devolver(3, '2026-12-10');
  assert.deepEqual(chamadas, [
    ['/livros/listar', 'GET', undefined],
    ['/autores/listar', 'GET', undefined],
    ['/cliente/criar', 'POST', { nome: 'Teste', telefone: '51999999999', senha: 'senha123' }],
    ['/cliente/login', 'POST', { matricula: 1, senha: 'senha123' }],
    ['/emprestimos/cliente/1', 'GET', undefined],
    ['/emprestimos/retirar', 'POST', { cliente_id: 1, livro_id: 2 }],
    ['/emprestimos/devolver/3', 'PUT', { data_devolucao: '2026-12-10' }],
  ]);
});

test('exibe a mensagem de regra de negócio do backend', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ detail: 'Livro não disponível para empréstimo.' }, { status: 400 }));
  await assert.rejects(bibliotecaApi.retirar(1, 2), /Livro não disponível/);
});

test('exibe erro de validação FastAPI', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ detail: [{ msg: 'Campo inválido' }] }, { status: 422 }));
  await assert.rejects(bibliotecaApi.login({ matricula: 1, senha: '' }), /Campo inválido/);
});

test('exibe falha de conexão', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(bibliotecaApi.livros(), /Não foi possível conectar/);
});

test('CRUD de livros e clientes usa os métodos e campos reais', async (t) => {
  const { gestaoApi } = await import('../src/services/api.ts');
  const chamadas = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    chamadas.push([url.replace(API_URL, ''), options.method, options.body && JSON.parse(options.body)]);
    return Response.json({ ok: true });
  });
  const pessoa = { nome: 'Teste', telefone: '00000000001' };
  const livro = { titulo: 'Teste', ano_publicacao: 2020, editora: 'Teste', autor_id: 1, disponivel: true };
  await gestaoApi.pessoas();
  await gestaoApi.criarPessoa({ ...pessoa, senha: 'senha123' });
  await gestaoApi.editarPessoa(1, pessoa);
  await gestaoApi.excluirPessoa(1);
  await gestaoApi.criarAutor({ nome: 'Autor', pais_origem: 'Brasil' });
  await gestaoApi.criarLivro(livro);
  await gestaoApi.editarLivro(2, { titulo: 'Novo título' });
  await gestaoApi.excluirLivro(2);
  await gestaoApi.ativos();
  assert.deepEqual(chamadas, [
    ['/cliente/listar', 'GET', undefined],
    ['/cliente/criar', 'POST', { ...pessoa, senha: 'senha123' }],
    ['/cliente/editar/1', 'PUT', pessoa],
    ['/cliente/deletar/1', 'DELETE', undefined],
    ['/autores/criar/', 'POST', { nome: 'Autor', pais_origem: 'Brasil' }],
    ['/livros/criar/', 'POST', livro],
    ['/livros/editar/2', 'PUT', { titulo: 'Novo título' }],
    ['/livros/deletar/2', 'DELETE', undefined],
    ['/emprestimos/ativos', 'GET', undefined],
  ]);
});
