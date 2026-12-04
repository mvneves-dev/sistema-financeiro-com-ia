import { hoje } from "./formato";
import type { Transacao } from "./tipos";

export const vencimento = (t: Transacao) => t.vencimento || t.data;
export const dataCaixa = (t: Transacao) => t.pago_em || t.data;
// Registros anteriores à situação explícita continuam pagos na data original.
export const realizada = (t: Transacao, dia = hoje()) => t.situacao !== "pendente" && dataCaixa(t) <= dia;
export const pendente = (t: Transacao, dia = hoje()) => !realizada(t, dia);
export const movimentosRealizados = (lista: Transacao[], dia = hoje()) =>
  lista.filter(t => realizada(t, dia)).map(t => ({ ...t, data: dataCaixa(t) }));

export function resumoCaixa(lista: Transacao[], periodo: string, dia = hoje()) {
  const reais = movimentosRealizados(lista, dia).filter(t => t.data.startsWith(periodo));
  const abertos = lista.filter(t => pendente(t, dia) && vencimento(t).startsWith(periodo));
  const soma = (l: Transacao[], tipo: "ganho" | "gasto") => l.filter(t => t.tipo === tipo).reduce((s, t) => s + t.valor, 0);
  const entrou = soma(reais, "ganho"), saiu = soma(reais, "gasto");
  const receber = soma(abertos, "ganho"), pagar = soma(abertos, "gasto");
  return { entrou, saiu, saldo: entrou - saiu, receber, pagar, previsto: entrou - saiu + receber - pagar, atrasadas: abertos.filter(t => vencimento(t) < dia).length };
}

export function situacaoTexto(t: Transacao, dia = hoje()) {
  if (realizada(t, dia)) return t.tipo === "ganho" ? "Recebido" : "Pago";
  return `${t.tipo === "ganho" ? "A receber" : "A pagar"}${vencimento(t) < dia ? " · vencido" : ""}`;
}
