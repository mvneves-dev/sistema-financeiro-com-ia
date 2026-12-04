import { useState } from "react";
import { format, addMonths, addYears, subMonths, subYears } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ArrowDownCircle, ArrowUpCircle, ChevronLeft, ChevronRight, Sparkles, Wallet } from "lucide-react";
import { Graficos } from "../components/Graficos";
import { gerarAnalise } from "../lib/analise";
import { moeda } from "../lib/formato";
import { movimentosRealizados, resumoCaixa } from "../lib/caixa";
import type { Categoria, Transacao } from "../lib/tipos";

type Props = { transacoes: Transacao[]; categorias: Categoria[]; onNovo: () => void };

export function Resumo({ transacoes, categorias, onNovo }: Props) {
  const [modo, setModo] = useState<"mes" | "ano">("mes");
  const [ref, setRef] = useState(new Date());

  const fmt = modo === "mes" ? "yyyy-MM" : "yyyy";
  const anterior = modo === "mes" ? subMonths(ref, 1) : subYears(ref, 1);
  const reais = movimentosRealizados(transacoes);
  const periodo = reais.filter((t) => t.data.startsWith(format(ref, fmt)));
  const periodoAnt = reais.filter((t) => t.data.startsWith(format(anterior, fmt)));
  const rotulo = modo === "mes" ? format(ref, "MMMM 'de' yyyy", { locale: ptBR }) : format(ref, "yyyy");

  const caixa = resumoCaixa(transacoes, format(ref, fmt));
  const { entrou, saiu, saldo: sobrou } = caixa;
  const mover = (dir: 1 | -1) => {
    if (modo === "mes") setRef(dir === 1 ? addMonths(ref, 1) : subMonths(ref, 1));
    else setRef(dir === 1 ? addYears(ref, 1) : subYears(ref, 1));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center">
          <button onClick={() => mover(-1)} aria-label="Período anterior" className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-stone-200"><ChevronLeft /></button>
          <span className="min-w-[150px] text-center text-base font-semibold capitalize">{rotulo}</span>
          <button onClick={() => mover(1)} aria-label="Próximo período" className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-stone-200"><ChevronRight /></button>
        </div>
        <div className="flex rounded-xl bg-stone-200 p-1 text-sm">
          {(["mes", "ano"] as const).map((m) => (
            <button key={m} onClick={() => setModo(m)} className={`min-h-[44px] rounded-lg px-3 font-medium ${modo === m ? "bg-white shadow-sm" : "text-stone-600"}`}>
              {m === "mes" ? "Mês" : "Ano"}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 lg:grid lg:grid-cols-3 lg:gap-4 lg:space-y-0">
        <div className={`rounded-3xl p-5 text-white ${sobrou >= 0 ? "bg-emerald-700" : "bg-rose-700"}`}>
          <p className="flex items-center gap-2 text-sm opacity-90"><Wallet className="h-4 w-4" /> Caixa realizado no período</p>
          <p className="mt-1 text-4xl font-bold tracking-tight">{moeda(sobrou)}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:contents">
          <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 lg:flex lg:flex-col lg:justify-center lg:rounded-3xl lg:p-5">
            <p className="flex items-center gap-1.5 text-sm text-stone-500"><ArrowUpCircle className="h-4 w-4 text-emerald-600" /> Entrou</p>
            <p className="mt-1 text-xl font-bold text-emerald-700 lg:text-3xl">{moeda(entrou)}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 lg:flex lg:flex-col lg:justify-center lg:rounded-3xl lg:p-5">
            <p className="flex items-center gap-1.5 text-sm text-stone-500"><ArrowDownCircle className="h-4 w-4 text-rose-600" /> Saiu</p>
            <p className="mt-1 text-xl font-bold text-rose-700 lg:text-3xl">{moeda(saiu)}</p>
          </div>
        </div>
      </div>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
        <h3 className="font-semibold">Contas previstas no período</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm lg:grid-cols-3">
          <div><p className="text-stone-500">A receber</p><strong>{moeda(caixa.receber)}</strong></div>
          <div><p className="text-stone-500">A pagar</p><strong>{moeda(caixa.pagar)}</strong></div>
          <div><p className="text-stone-500">Resultado previsto</p><strong>{moeda(caixa.previsto)}</strong></div>
        </div>
        <p className="mt-2 text-xs text-stone-500">Realizado usa a data em que o dinheiro entrou ou saiu. Previsto soma as contas abertas pelo vencimento.</p>
        {caixa.atrasadas > 0 && <p className="mt-2 text-sm font-medium">{caixa.atrasadas} conta(s) vencida(s) neste período. Confira na aba Lançamentos.</p>}
      </section>

      <section className="rounded-2xl bg-stone-900 p-4 text-stone-100">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-lime-300" /> Análise do período</h3>
        <ul className="mt-2 space-y-2 text-sm text-stone-300 lg:grid lg:grid-cols-2 lg:gap-x-8 lg:space-y-0 lg:gap-y-2">
          {gerarAnalise(periodo, periodoAnt, rotulo).map((d, i) => <li key={i}>• {d}</li>)}
        </ul>
        <p className="mt-3 text-xs text-stone-500">Análise feita por regras do próprio sistema, a partir dos seus lançamentos. Não usa I.A. externa.</p>
      </section>

      <Graficos periodo={periodo} todas={reais} referencia={ref} categorias={categorias} />

      <button onClick={onNovo} className="min-h-[48px] w-full rounded-xl bg-stone-900 font-semibold text-white lg:w-auto lg:px-6">+ Novo lançamento</button>
    </div>
  );
}
