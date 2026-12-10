import { useCallback, useEffect, useState } from 'react';

export function useGestao<T>(buscar: () => Promise<T>) {
  const [dados, setDados] = useState<T | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const carregar = useCallback(async () => {
    setCarregando(true); setErro('');
    try { setDados(await buscar()); }
    catch (e) { setErro(e instanceof Error ? e.message : 'Falha ao carregar.'); }
    finally { setCarregando(false); }
  }, [buscar]);
  useEffect(() => {
    let ativo = true;
    buscar().then(d => { if (ativo) setDados(d); })
      .catch(e => { if (ativo) setErro(e instanceof Error ? e.message : 'Falha ao carregar.'); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, [buscar]);
  async function executar(acao: () => Promise<unknown>, sucesso: string | (() => string)) {
    setOcupado(true); setErro(''); setMensagem('');
    try { await acao(); setMensagem(typeof sucesso === 'function' ? sucesso() : sucesso); await carregar(); }
    catch (e) { setErro(e instanceof Error ? e.message : 'Falha na operação.'); }
    finally { setOcupado(false); }
  }
  return { dados, carregando, ocupado, erro, mensagem, carregar, executar };
}
