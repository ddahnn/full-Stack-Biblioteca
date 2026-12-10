import type { Cliente } from './api';

const CHAVE = 'biblioteca_cliente';
export function clienteAtual(): Cliente | null {
  try {
    const cliente = JSON.parse(sessionStorage.getItem(CHAVE) || 'null');
    return cliente && Number.isSafeInteger(cliente.matricula) && cliente.matricula > 0 && typeof cliente.nome === 'string' ? cliente : null;
  } catch {
    return null;
  }
}
export function entrar(cliente: Cliente) {
  sessionStorage.setItem(CHAVE, JSON.stringify({ matricula: cliente.matricula, nome: cliente.nome }));
}
export function sair() {
  sessionStorage.removeItem(CHAVE);
  window.location.assign('/login');
}
