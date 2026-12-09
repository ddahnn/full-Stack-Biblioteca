import { useState } from "react";
import type { FormEvent } from "react";
import styles from "./Login.module.css";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

type ApiResult = {
  detail?: string;
  matricula?: number;
  mensagem?: string;
  cliente?: { matricula: number; nome: string };
};

export default function Login() {
  const [modoCadastro, setModoCadastro] = useState(false);
  const [matricula, setMatricula] = useState("");
  const [senha, setSenha] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function enviarFormulario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMensagem("");
    setErro("");
    setCarregando(true);

    try {
      const resposta = await fetch(
        `${API_URL}/cliente/${modoCadastro ? "criar" : "login"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            modoCadastro
              ? { nome, telefone, senha }
              : { matricula: Number(matricula), senha },
          ),
        },
      );
      const resultado: ApiResult = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.detail ?? "Não foi possível concluir a solicitação.");
      }

      if (modoCadastro) {
        if (!resultado.matricula) {
          throw new Error("A API não retornou a matrícula do cliente cadastrado.");
        }
        setMatricula(String(resultado.matricula));
        setModoCadastro(false);
        setMensagem(`Cadastro realizado. Sua matrícula é ${resultado.matricula}. Entre com sua senha.`);
        setSenha("");
      } else {
        setMensagem(`Bem-vindo(a), ${resultado.cliente?.nome ?? "cliente"}!`);
      }
    } catch (error: unknown) {
      setErro(
        error instanceof TypeError
          ? `Não foi possível conectar à API em ${API_URL}. Confira se o backend está em execução.`
          : error instanceof Error
            ? error.message
            : "Ocorreu um erro inesperado ao conectar com a API.",
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className={styles.loginPage}>
      <form className={styles.form} onSubmit={enviarFormulario}>
        <h1>{modoCadastro ? "Criar conta" : "Entrar"}</h1>
        <p className={styles.descricao}>
          {modoCadastro
            ? "Cadastre-se para acessar a biblioteca."
            : "Acesse sua conta da biblioteca."}
        </p>

        {modoCadastro ? (
          <>
            <label htmlFor="nome">Nome</label>
            <input
              id="nome"
              name="nome"
              autoComplete="name"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              required
            />
            <label htmlFor="telefone">Telefone</label>
            <input
              id="telefone"
              name="telefone"
              type="tel"
              autoComplete="tel"
              value={telefone}
              onChange={(event) => setTelefone(event.target.value)}
              required
            />
          </>
        ) : (
          <>
            <label htmlFor="matricula">Matrícula</label>
            <input
              id="matricula"
              name="matricula"
              type="number"
              min="1"
              value={matricula}
              onChange={(event) => setMatricula(event.target.value)}
              autoComplete="username"
              required
            />
          </>
        )}

        <label htmlFor="senha">Senha</label>
        <input
          id="senha"
          name="senha"
          type="password"
          minLength={modoCadastro ? 8 : 1}
          autoComplete={modoCadastro ? "new-password" : "current-password"}
          value={senha}
          onChange={(event) => setSenha(event.target.value)}
          required
        />
        {modoCadastro && (
          <small className={styles.ajudaSenha}>Use pelo menos 8 caracteres.</small>
        )}

        {erro && <p className={styles.erro} role="alert">{erro}</p>}
        {mensagem && <p className={styles.sucesso} role="status">{mensagem}</p>}

        <button type="submit" disabled={carregando}>
          {carregando ? "Aguarde..." : modoCadastro ? "Criar conta" : "Entrar"}
        </button>
        <button
          className={styles.alternar}
          type="button"
          onClick={() => {
            setModoCadastro(!modoCadastro);
            setErro("");
            setMensagem("");
          }}
        >
          {modoCadastro ? "Já tenho uma conta" : "Criar uma conta"}
        </button>
      </form>
    </main>
  );
}