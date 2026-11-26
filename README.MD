Criadores: Daniel - <ddahnn@gmail.com> & Eduardo Will - <eduardowill70@gmail.com>


CRUD Biblioteca - Django
Sistema de gerenciamento de biblioteca desenvolvido com Python e Django, como parte da disciplina de Programação Web.

O projeto tem como objetivo digitalizar o controle de livros, clientes, empréstimos e devoluções, substituindo o processo manual realizado em papel por uma aplicação web simples e intuitiva.

Os dados são manipulados em memória, sem utilização de banco de dados externo.

🚀 Funcionalidades

Cadastro de livros: registro e gerenciamento dos livros disponíveis na biblioteca.

Cadastro de clientes: registro dos clientes que podem realizar empréstimos.

ranking dos mais emprestados

multa por atraso

Empréstimo de livros:

quando pesquisar o livro deve vir todas as informações, titulo, isnb, autor, editora, ano da edição e disponivel.

Cada cliente pode realizar o empréstimo de até 3 livros simultaneamente.
Só é permitido emprestar livros disponíveis.
Geração automática da data prevista para devolução.
Devolução de livros:
Atualização automática da disponibilidade do livro.
Verificação de atrasos na devolução.
Cálculo e exibição da quantidade de dias de atraso.
Listagem de livros: visualização dos livros disponíveis.
Listagem de empréstimos: acompanhamento dos empréstimos ativos.
Validações: tratamento de regras de negócio e exibição de mensagens de erro amigáveis.
🛠️ Tecnologias utilizadas
Python 3.12 – Linguagem de programação.
Django 5.2.1 – Framework para desenvolvimento web.
Bootstrap 5 – Estilização e responsividade da interface, via CDN.
Thunder Client – Ferramenta para testar requisições HTTP.
Unittest / Django TestCase – Realização de testes automatizados.
🧪 Testes automatizados
O projeto conta com 3 testes implementados para validar as regras de negócio do modelo Emprestimo:

Empréstimo realizado com sucesso: verifica se um cliente consegue emprestar um livro disponível.
Limite de empréstimos: verifica se o sistema impede que um cliente ultrapasse o limite de 3 livros emprestados.
Livro indisponível: verifica se o sistema impede o empréstimo de um livro que já está emprestado.
⚙️ Como executar o projeto
Pré-requisitos
Python 3.12 instalado.
Git instalado.

1. Clone o repositório

bash
git clone https://github.com/ddahnn/full-Stack-Biblioteca

2. Acesse a pasta do projeto

bash
cd full-stack-biblioteca

3. Crie um ambiente virtual

bash
python -m venv venv

4. Ative o ambiente virtual
Windows:


powershell
venv\Scripts\activate


5. Instale as dependências

bash
pip install -r requirements.txt

6. Execute o projeto

bash
python manage.py runserver

7. Acesse a aplicação
Abra o navegador e acesse:



text
http://127.0.0.1:8000/
📌 Regras de negócio
Um cliente pode possuir no máximo 3 empréstimos ativos.
Um livro não pode ser emprestado para mais de um cliente ao mesmo tempo.
A data de devolução é calculada automaticamente.
Ao devolver um livro, sua disponibilidade é atualizada.
O sistema identifica e informa possíveis atrasos na devolução.
🎯 Objetivo acadêmico
Este projeto foi desenvolvido com o propósito de aplicar na prática os conhecimentos adquiridos na disciplina de Programação Web, trabalhando conceitos como:

Desenvolvimento de aplicações web com Django.
Operações CRUD (Create, Read, Update e Delete).
Orientação a objetos.
Validação de dados e regras de negócio.
Testes automatizados.
Construção de interfaces com Bootstrap.
Desenvolvido como projeto acadêmico da disciplina de Programação Web.
