import { useCallback, useEffect, useState } from "react";
import { format, setDate, subMonths } from "date-fns";
import { db } from "../nucleo";
import type { Categoria, DadosTransacao, TipoLancamento, Transacao } from "./tipos";

const colT = db.colecao<Transacao>("transacoes");
const colC = db.colecao<Categoria>("categorias");

const PADRAO: { nome: string; tipo: TipoLancamento; cor: string }[] = [
  { nome: "Vendas", tipo: "ganho", cor: "#059669" },
  { nome: "ServiÃ§os", tipo: "ganho", cor: "#0d9488" },
  { nome: "Outros ganhos", tipo: "ganho", cor: "#65a30d" },
  { nome: "Aluguel", tipo: "gasto", cor: "#e11d48" },
  { nome: "Fornecedores", tipo: "gasto", cor: "#ea580c" },
  { nome: "Marketing", tipo: "gasto", cor: "#9333ea" },
  { nome: "Contas", tipo: "gasto", cor: "#2563eb" },
  { nome: "Impostos", tipo: "gasto", cor: "#ca8a04" },
  { nome: "AlimentaÃ§Ã£o", tipo: "gasto", cor: "#db2777" },
  { nome: "Outros gastos", tipo: "gasto", cor: "#64748b" },
];

const EXEMPLOS: [TipoLancamento, string, number, string, number][] = [
  ["ganho", "Vendas da semana 1", 2400, "Vendas", 3],
  ["ganho", "Vendas da semana 3", 1950, "Vendas", 17],
  ["ganho", "ServiÃ§o de instalaÃ§Ã£o", 1350, "ServiÃ§os", 10],
  ["gasto", "Aluguel do espaÃ§o", 1200, "Aluguel", 5],
  ["gasto", "Compra de fornecedor", 980, "Fornecedores", 8],
  ["gasto", "AnÃºncios online", 320, "Marketing", 12],
  ["gasto", "Energia elÃ©trica", 240, "Contas", 14],
  ["gasto", "Internet", 110, "Contas", 15],
  ["gasto", "Impostos do mÃªs", 410, "Impostos", 20],
  ["gasto", "AlmoÃ§o da equipe", 280, "AlimentaÃ§Ã£o", 22],
];

export function useFinanceiro() {
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async (primeira = false) => {
    try {
      setErro(null);
      let [t, c] = await Promise.all([colT.listar(), colC.listar()]);
      if (primeira && c.length === 0) {
        for (const p of [...PADRAO].reverse()) await colC.criar(p);
        if (t.length === 0) {
          const base = new Date();
          const fatores = [1, 0.92, 1.08];
          for (let m = 0; m < 3; m++) {
            const mes = subMonths(base, m);
            for (const [tipo, descricao, valor, categoria, dia] of EXEMPLOS) {
              const d = m === 0 ? Math.min(dia, base.getDate()) : dia;
              await colT.criar({
                tipo, descricao, categoria, exemplo: true,
                valor: Math.round(valor * fatores[m]),
                data: format(setDate(mes, d), "yyyy-MM-dd"),
              });
            }
          }
        }
        [t, c] = await Promise.all([colT.listar(), colC.listar()]);
      }
      setTransacoes(t);
      setCategorias(c);
    } catch {
      setErro("NÃ£o foi possÃ­vel carregar seus dados. Verifique a conexÃ£o e tente de novo.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregar(true);
    return db.observar(() => { void carregar(false); });
  }, [carregar]);

  const salvar = async (dados: DadosTransacao, id?: string) => {
    if (id) await colT.atualizar(id, { ...dados, exemplo: false });
    else await colT.criar(dados);
    await carregar();
  };
  const remover = async (id: string) => { await colT.remover(id); await carregar(); };
  const criarCategoria = async (nome: string, tipo: TipoLancamento, cor: string) => {
    await colC.criar({ nome, tipo, cor });
    await carregar();
  };
  const removerCategoria = async (id: string) => { await colC.remover(id); await carregar(); };
  const apagarExemplos = async () => {
    for (const t of transacoes.filter((x) => x.exemplo)) await colT.remover(t.id);
    await carregar();
  };

  return {
    transacoes, categorias, carregando, erro, recarregar: () => { setCarregando(true); carregar(true); },
    salvar, remover, criarCategoria, removerCategoria, apagarExemplos,
    temExemplos: transacoes.some((t) => t.exemplo),
  };
}

