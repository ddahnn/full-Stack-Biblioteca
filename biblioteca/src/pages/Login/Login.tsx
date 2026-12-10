import { useState } from "react";
import type { FormEvent } from "react";
import styles from "./Login.module.css";

import { bibliotecaApi } from '../../services/api';
import { entrar } from '../../services/sessao';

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
      if (modoCadastro) {
        const resultado = await bibliotecaApi.cadastro({ nome: nome.trim(), telefone: telefone.trim(), senha });
        if (!resultado.matricula) {
          throw new Error("A API não retornou a matrícula do cliente cadastrado.");
        }
        setMatricula(String(resultado.matricula));
        setModoCadastro(false);
        setMensagem(`Cadastro realizado. Sua matrícula é ${resultado.matricula}. Entre com sua senha.`);
        setSenha("");
      } else {
        const resultado = await bibliotecaApi.login({ matricula: Number(matricula), senha });
        entrar(resultado.cliente);
        window.location.assign("/biblioteca");
      }
    } catch (error: unknown) {
      setErro(
        error instanceof Error ? error.message : "Ocorreu um erro inesperado.",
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
              maxLength={50}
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
              maxLength={11}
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
              step="1"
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
          disabled={carregando}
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