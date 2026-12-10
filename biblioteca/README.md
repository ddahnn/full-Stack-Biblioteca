# Biblioteca — React + TypeScript + Vite

## Executar
Com o backend FastAPI em execução na porta 8000 e PostgreSQL configurado, execute nesta pasta:
```powershell
npm ci
npm run dev
```
Acesse http://localhost:5173. A URL da API pode ser configurada em .env.local com VITE_API_URL (veja .env.example).

## Telas
- Catálogo: busca e retirada de livros reais.
- Login, cadastro e meus empréstimos.
- Gerenciar livros: cadastrar autores, criar, listar, editar e excluir livros.
- Gerenciar pessoas: criar, listar, editar e excluir clientes.
- Registro de empréstimos: registrar retirada, listar todos os ativos e devolver livros (prazo e atraso).

As operações usam fetch assíncrono (async/await), com tratamento de falhas e atualização das listas.
As regras de empréstimo continuam no backend. A API atual não oferece histórico de devolvidos, redefinição de senha ou autorização administrativa. A exclusão de registros com vínculos pode ser recusada pelo PostgreSQL. Este frontend acadêmico não implementa segurança administrativa; não exponha publicamente sem corrigir o backend.

## Popular banco local
Com a API rodando:
```powershell
npm run popular:banco
```
Cria/conferirá 5 autores, 10 livros, 8 clientes fictícios e registra até 3 empréstimos de demonstração. A senha dos novos clientes demo é BibliotecaDemo123. Não apaga registros. Imprime as matrículas no terminal. Reexecutar não duplica cadastros; pode recriar empréstimos demo que já foram devolvidos. Para outra API, configure a variável API_URL no terminal antes do comando.

## Testes
```powershell
npm run build
npm run lint
npm test
```
