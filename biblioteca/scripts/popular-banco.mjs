// Carga acadêmica via API: não acessa nem altera diretamente o banco.
const base = (process.env.API_URL || 'http://localhost:8000').replace(/\/+$/, '');
async function api(rota, method = 'GET', dados) {
  const r = await fetch(base + rota, { method, ...(dados ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) } : {}) });
  if (!r.ok) throw new Error(method + ' ' + rota + ': ' + r.status + ' ' + await r.text());
  return r.json();
}
const autores = [
  { nome: 'Machado de Assis', pais_origem: 'Brasil', livros: [['Dom Casmurro', 1899], ['Memórias Póstumas de Brás Cubas', 1881], ['Quincas Borba', 1891]] },
  { nome: 'Clarice Lispector', pais_origem: 'Brasil', livros: [['A Hora da Estrela', 1977], ['Perto do Coração Selvagem', 1943]] },
  { nome: 'George Orwell', pais_origem: 'Reino Unido', livros: [['1984', 1949], ['A Revolução dos Bichos', 1945]] },
  { nome: 'Mary Shelley', pais_origem: 'Reino Unido', livros: [['Frankenstein', 1818]] },
  { nome: 'Lima Barreto', pais_origem: 'Brasil', livros: [['Triste Fim de Policarpo Quaresma', 1915], ['Clara dos Anjos', 1948]] },
];
const pessoas = Array.from({ length: 8 }, (_, i) => ({ nome: 'Cliente Demo ' + String(i + 1).padStart(2, '0'), telefone: '000000000' + String(i + 1).padStart(2, '0'), senha: 'BibliotecaDemo123' }));
async function popular() {
  const [existentes, catalogo, clientes, ativos] = await Promise.all([api('/autores/listar'), api('/livros/listar'), api('/cliente/listar'), api('/emprestimos/ativos')]);
  const livrosDemo = [];
  for (const a of autores) {
    let autor = existentes.find(x => x.nome === a.nome && x.pais_origem === a.pais_origem);
    if (!autor) { autor = await api('/autores/criar/', 'POST', { nome: a.nome, pais_origem: a.pais_origem }); existentes.push(autor); }
    for (const [titulo, ano_publicacao] of a.livros) {
      let livro = catalogo.find(x => x.titulo === titulo && x.autor_id === autor.id);
      if (!livro) { livro = await api('/livros/criar/', 'POST', { titulo, ano_publicacao, editora: 'Edição demo', autor_id: autor.id, disponivel: true }); catalogo.push(livro); }
      livrosDemo.push(livro);
    }
  }
  const clientesDemo = [];
  for (const dados of pessoas) {
    let cliente = clientes.find(x => x.nome === dados.nome && x.telefone === dados.telefone);
    if (!cliente) { cliente = await api('/cliente/criar', 'POST', dados); clientes.push(cliente); }
    clientesDemo.push(cliente);
    console.log(cliente.nome + ' — matrícula ' + cliente.matricula);
  }
  // Só cria empréstimos de teste em livros/contas demo, sem substituir os existentes.
  for (let i = 0; i < 3; i++) {
    const cliente = clientesDemo[i], livro = livrosDemo[i];
    if (!livro.disponivel || ativos.some(e => e.cliente_id === cliente.matricula && e.livro_id === livro.isbn) || ativos.filter(e => e.cliente_id === cliente.matricula).length >= 3) continue;
    // Não retira edições preexistentes que não pertencem à carga de demonstração.
    if (livro.editora !== 'Edição demo') continue;
    ativos.push(await api('/emprestimos/retirar', 'POST', { cliente_id: cliente.matricula, livro_id: livro.isbn }));
  }
  console.log('Carga concluída: 5 autores, 10 livros e 8 clientes demo conferidos. Senha dos novos clientes demo: BibliotecaDemo123');
}
popular().catch(e => { console.error(e.message); process.exitCode = 1; });
