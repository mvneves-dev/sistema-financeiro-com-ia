import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Categoria, TipoLancamento, Transacao } from "../lib/tipos";

type Props = {
  categorias: Categoria[];
  transacoes: Transacao[];
  onCriar: (nome: string, tipo: TipoLancamento, cor: string) => Promise<void>;
  onRemover: (id: string) => Promise<void>;
};

const CORES = ["#059669", "#0d9488", "#2563eb", "#9333ea", "#db2777", "#e11d48", "#ea580c", "#ca8a04", "#64748b"];

export function Categorias({ categorias, transacoes, onCriar, onRemover }: Props) {
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState<TipoLancamento>("gasto");
  const [cor, setCor] = useState(CORES[2]);
  const [msg, setMsg] = useState("");
  const [apagando, setApagando] = useState<string | null>(null);

  const usos = (n: string) => transacoes.filter((t) => t.categoria === n).length;

  const criar = async () => {
    const n = nome.trim();
    if (!n) return setMsg("Escreva o nome da categoria.");
    if (categorias.some((c) => c.tipo === tipo && c.nome.toLowerCase() === n.toLowerCase())) return setMsg("Essa categoria já existe.");
    try { await onCriar(n, tipo, cor); setNome(""); setMsg(""); }
    catch { setMsg("Não deu para salvar agora. Tente de novo."); }
  };

  const apagar = async (c: Categoria) => {
    try { await onRemover(c.id); setApagando(null); }
    catch { setMsg("Não deu para apagar agora. Tente de novo."); }
  };

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-3 lg:items-start lg:gap-4 lg:space-y-0">
      <section className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-stone-200">
        <h2 className="font-semibold">Nova categoria</h2>
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Combustível"
          className="min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-base outline-none focus:border-emerald-600" />
        <div className="grid grid-cols-2 gap-2">
          {(["ganho", "gasto"] as const).map((t) => (
            <button key={t} onClick={() => setTipo(t)} className={`min-h-[44px] rounded-xl text-sm font-medium ${tipo === t ? "bg-stone-900 text-white" : "bg-stone-100"}`}>
              {t === "ganho" ? "Ganho" : "Gasto"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {CORES.map((c) => (
            <button key={c} onClick={() => setCor(c)} aria-label={`Cor ${c}`} style={{ background: c }}
              className={`h-11 w-11 rounded-full ${cor === c ? "ring-4 ring-stone-300" : ""}`} />
          ))}
        </div>
        {msg && <p className="text-sm text-rose-600">{msg}</p>}
        <button onClick={criar} className="min-h-[44px] w-full rounded-xl bg-emerald-600 font-semibold text-white">Adicionar</button>
      </section>

      <div className="space-y-4 lg:col-span-2 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0">
        {(["ganho", "gasto"] as const).map((t) => (
          <section key={t}>
            <h3 className="mb-2 text-sm font-semibold text-stone-600">{t === "ganho" ? "Categorias de ganho" : "Categorias de gasto"}</h3>
            <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
              {categorias.filter((c) => c.tipo === t).map((c) => (
                <li key={c.id} className="flex items-center gap-3 p-3">
                  <i className="h-3.5 w-3.5 rounded-full" style={{ background: c.cor }} />
                  <span className="flex-1 font-medium">{c.nome}</span>
                  <span className="text-xs text-stone-500">{usos(c.nome)} lançamento(s)</span>
                  {apagando === c.id ? (
                    <button onClick={() => apagar(c)} className="min-h-[44px] rounded-xl bg-rose-600 px-3 text-sm font-semibold text-white">Confirmar</button>
                  ) : usos(c.nome) > 0 ? (
                    <span className="w-11" />
                  ) : (
                    <button onClick={() => setApagando(c.id)} aria-label="Apagar categoria" className="flex h-11 w-11 items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="text-xs text-stone-500 lg:col-span-3">Categorias em uso não podem ser apagadas. Mude ou apague os lançamentos antes.</p>
    </div>
  );
}
