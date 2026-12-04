import { moeda } from "./formato";
import type { Transacao } from "./tipos";

export const somar = (lista: Transacao[], tipo: "ganho" | "gasto") =>
  lista.filter((t) => t.tipo === tipo).reduce((s, t) => s + t.valor, 0);

export function gerarAnalise(atual: Transacao[], anterior: Transacao[], periodo: string): string[] {
  const dicas: string[] = [];
  if (atual.length === 0) return ["Ainda não há lançamentos neste período. Registre um ganho ou um gasto para ver a análise."];

  const ganhos = somar(atual, "ganho");
  const gastos = somar(atual, "gasto");
  const sobra = ganhos - gastos;

  if (sobra < 0) {
    dicas.push(`Atenção: em ${periodo} você gastou ${moeda(-sobra)} a mais do que ganhou.`);
  } else if (ganhos > 0) {
    const pct = Math.round((sobra / ganhos) * 100);
    dicas.push(`Em ${periodo} sobrou ${moeda(sobra)}, cerca de ${pct}% do que entrou.`);
  }

  const porCat = new Map<string, number>();
  atual.filter((t) => t.tipo === "gasto").forEach((t) => porCat.set(t.categoria, (porCat.get(t.categoria) || 0) + t.valor));
  const maior = [...porCat.entries()].sort((a, b) => b[1] - a[1])[0];
  if (maior && gastos > 0) {
    dicas.push(`Seu maior gasto é "${maior[0]}": ${moeda(maior[1])} (${Math.round((maior[1] / gastos) * 100)}% das saídas).`);
  }

  const gastosAnt = somar(anterior, "gasto");
  if (gastosAnt > 0 && gastos > 0) {
    const dif = Math.round(((gastos - gastosAnt) / gastosAnt) * 100);
    if (dif >= 10) dicas.push(`Os gastos subiram ${dif}% em relação ao período anterior. Vale revisar o que mudou.`);
    else if (dif <= -10) dicas.push(`Os gastos caíram ${Math.abs(dif)}% em relação ao período anterior. Bom sinal.`);
    else dicas.push("Seus gastos estão parecidos com os do período anterior.");
  }

  const maiorGasto = atual.filter((t) => t.tipo === "gasto").sort((a, b) => b.valor - a.valor)[0];
  if (maiorGasto) dicas.push(`A maior saída única foi "${maiorGasto.descricao}", de ${moeda(maiorGasto.valor)}.`);

  return dicas;
}
