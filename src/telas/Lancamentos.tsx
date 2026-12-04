import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Vazio } from "../components/Estados";
import { FormTransacao } from "../components/FormTransacao";
import { dataBR, moeda } from "../lib/formato";
import { dataCaixa, realizada, situacaoTexto, vencimento } from "../lib/caixa";
import type { Categoria, DadosTransacao, Transacao } from "../lib/tipos";

type Props = {
  transacoes: Transacao[];
  categorias: Categoria[];
  onSalvar: (d: DadosTransacao, id?: string) => Promise<void>;
  onRemover: (id: string) => Promise<void>;
  abrirNovo: boolean;
  onFecharNovo: () => void;
  onAbrirNovo: () => void;
};

export function Lancamentos({ transacoes, categorias, onSalvar, onRemover, abrirNovo, onFecharNovo, onAbrirNovo }: Props) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<"todos" | "ganho" | "gasto">("todos");
  const [editando, setEditando] = useState<Transacao | null>(null);
  const [apagando, setApagando] = useState<Transacao | null>(null);
  const [falha, setFalha] = useState("");

  const lista = [...transacoes]
    .filter((t) => filtro === "todos" || t.tipo === filtro)
    .filter((t) => `${t.descricao} ${t.categoria}`.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => vencimento(b).localeCompare(vencimento(a)) || b.criado_em.localeCompare(a.criado_em));

  const cor = (nome: string) => categorias.find((c) => c.nome === nome)?.cor ?? "#94a3b8";

  const confirmarApagar = async () => {
    if (!apagando) return;
    try { await onRemover(apagando.id); setApagando(null); setFalha(""); }
    catch { setFalha("Não deu para apagar agora. Tente de novo."); }
  };

  const exemplo = <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">EXEMPLO</span>;

  return (
    <div className="space-y-3">
      <div className="flex gap-2 lg:max-w-2xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-stone-400" />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar lançamento"
            className="min-h-[44px] w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-base outline-none focus:border-emerald-600" />
        </div>
        <button onClick={onAbrirNovo} className="flex min-h-[44px] items-center gap-1 rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white">
          <Plus className="h-4 w-4" /> Novo
        </button>
      </div>

      <div className="flex gap-2">
        {(["todos", "ganho", "gasto"] as const).map((f) => (
          <button key={f} onClick={() => setFiltro(f)}
            className={`min-h-[44px] rounded-xl px-4 text-sm font-medium ${filtro === f ? "bg-stone-900 text-white" : "bg-white ring-1 ring-stone-300"}`}>
            {f === "todos" ? "Todos" : f === "ganho" ? "Ganhos" : "Gastos"}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <Vazio titulo={transacoes.length ? "Nada encontrado" : "Nenhum lançamento ainda"}
          texto={transacoes.length ? "Tente outra busca ou outro filtro." : "Registre seu primeiro ganho ou gasto para começar a ver o resumo."}>
          {!transacoes.length && <button onClick={onAbrirNovo} className="min-h-[44px] rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white">Registrar agora</button>}
        </Vazio>
      ) : (
        <>
          <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200 lg:hidden">
            {lista.map((t) => (
              <li key={t.id} className="flex items-center gap-3 p-3">
                <i className="h-3 w-3 shrink-0 rounded-full" style={{ background: cor(t.categoria) }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t.descricao}{t.exemplo && exemplo}</p>
                  <p className="text-xs text-stone-500">{t.categoria} · vence {dataBR(vencimento(t))}</p>
                  <p className="text-xs font-medium text-stone-600">{situacaoTexto(t)}{realizada(t) ? ` em ${dataBR(dataCaixa(t))}` : ""}</p>
                </div>
                <span className={`text-sm font-bold ${t.tipo === "ganho" ? "text-emerald-700" : "text-rose-700"}`}>
                  {t.tipo === "ganho" ? "+" : "-"} {moeda(t.valor)}
                </span>
                <button onClick={() => setEditando(t)} aria-label="Editar" className="flex h-11 w-11 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => setApagando(t)} aria-label="Apagar" className="flex h-11 w-11 items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200 lg:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Vencimento</th>
                  <th className="px-4 py-3 font-semibold">Descrição</th>
                  <th className="px-4 py-3 font-semibold">Categoria</th>
                  <th className="px-4 py-3 text-right font-semibold">Valor</th>
                  <th className="w-28 px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {lista.map((t) => (
                  <tr key={t.id} className="hover:bg-stone-50">
                    <td className="whitespace-nowrap px-4 py-2 text-stone-600">{dataBR(vencimento(t))}</td>
                    <td className="px-4 py-2 font-medium">{t.descricao}{t.exemplo && exemplo}<p className="text-xs font-normal text-stone-500">{situacaoTexto(t)}{realizada(t) ? ` em ${dataBR(dataCaixa(t))}` : ""}</p></td>
                    <td className="px-4 py-2">
                      <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: cor(t.categoria) }} />{t.categoria}</span>
                    </td>
                    <td className={`whitespace-nowrap px-4 py-2 text-right font-bold ${t.tipo === "ganho" ? "text-emerald-700" : "text-rose-700"}`}>
                      {t.tipo === "ganho" ? "+" : "-"} {moeda(t.valor)}
                    </td>
                    <td className="px-4 py-1">
                      <div className="flex justify-end">
                        <button onClick={() => setEditando(t)} aria-label="Editar" className="flex h-11 w-11 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => setApagando(t)} aria-label="Apagar" className="flex h-11 w-11 items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {(abrirNovo || editando) && (
        <FormTransacao
          inicial={editando ?? undefined}
          categorias={categorias}
          onSalvar={(d) => onSalvar(d, editando?.id)}
          onFechar={() => { setEditando(null); onFecharNovo(); }}
        />
      )}

      {apagando && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5">
            <p className="font-semibold">Apagar este lançamento?</p>
            <p className="mt-1 text-sm text-stone-600">{apagando.descricao} · {moeda(apagando.valor)}. Isso não pode ser desfeito.</p>
            {falha && <p className="mt-2 text-sm text-rose-600">{falha}</p>}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button onClick={() => { setApagando(null); setFalha(""); }} className="min-h-[44px] rounded-xl bg-stone-100 font-medium">Cancelar</button>
              <button onClick={confirmarApagar} className="min-h-[44px] rounded-xl bg-rose-600 font-semibold text-white">Apagar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
