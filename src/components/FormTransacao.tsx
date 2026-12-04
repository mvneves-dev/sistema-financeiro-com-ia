import { useState } from "react";
import { X } from "lucide-react";
import { hoje, moeda } from "../lib/formato";
import type { Categoria, DadosTransacao, TipoLancamento, Transacao } from "../lib/tipos";
import { dataCaixa, realizada, vencimento } from "../lib/caixa";

type Props = {
  inicial?: Transacao;
  categorias: Categoria[];
  onSalvar: (d: DadosTransacao) => Promise<void>;
  onFechar: () => void;
};

export function FormTransacao({ inicial, categorias, onSalvar, onFechar }: Props) {
  const [tipo, setTipo] = useState<TipoLancamento>(inicial?.tipo ?? "gasto");
  const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
  const [centavos, setCentavos] = useState(inicial ? Math.round(inicial.valor * 100) : 0);
  const [categoria, setCategoria] = useState(inicial?.categoria ?? "");
  const [data, setData] = useState(inicial ? vencimento(inicial) : hoje());
  const [quitado, setQuitado] = useState(inicial ? realizada(inicial) : false);
  const [pagoEm, setPagoEm] = useState(inicial && realizada(inicial) ? dataCaixa(inicial) : hoje());
  const [erros, setErros] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState(false);
  const [falha, setFalha] = useState("");

  const opcoes = categorias.filter((c) => c.tipo === tipo);
  const campo = "min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-base outline-none focus:border-emerald-600";

  const enviar = async () => {
    const e: Record<string, string> = {};
    if (!descricao.trim()) e.descricao = "Escreva uma descrição.";
    if (centavos <= 0) e.valor = "Informe um valor maior que zero.";
    if (!categoria) e.categoria = "Escolha uma categoria.";
    if (!data) e.data = "Informe a data.";
    if (quitado && (!pagoEm || pagoEm > hoje())) e.pagamento = "Informe a data em que o dinheiro entrou ou saiu, até hoje.";
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    setFalha("");
    try {
      await onSalvar({ tipo, descricao: descricao.trim(), valor: centavos / 100, categoria, data: inicial?.data ?? data, vencimento: data, situacao: quitado ? "pago" : "pendente", pago_em: quitado ? pagoEm : "" });
      onFechar();
    } catch {
      setFalha("Não deu para salvar agora. Tente de novo.");
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 lg:items-center" onClick={onFechar}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-stone-50 p-5 lg:max-w-lg lg:rounded-3xl lg:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{inicial ? "Editar lançamento" : "Novo lançamento"}</h2>
          <button onClick={onFechar} aria-label="Fechar" className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-stone-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2">
          {(["ganho", "gasto"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTipo(t); setCategoria(""); }}
              className={`min-h-[44px] rounded-xl text-sm font-semibold ${
                tipo === t ? (t === "ganho" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white") : "bg-white text-stone-600 ring-1 ring-stone-300"
              }`}
            >
              {t === "ganho" ? "Ganho" : "Gasto"}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium">Descrição
            <input className={`${campo} mt-1`} value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Ex.: Venda de balcão" />
            {erros.descricao && <span className="text-xs text-rose-600">{erros.descricao}</span>}
          </label>
          <label className="block text-sm font-medium">Valor
            <input
              className={`${campo} mt-1 font-semibold`}
              inputMode="numeric"
              value={moeda(centavos / 100)}
              onChange={(e) => setCentavos(Number(e.target.value.replace(/\D/g, "").slice(0, 12) || 0))}
            />
            {erros.valor && <span className="text-xs text-rose-600">{erros.valor}</span>}
          </label>
          <label className="block text-sm font-medium">Categoria
            <select className={`${campo} mt-1`} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="">Escolha...</option>
              {opcoes.map((c) => <option key={c.id} value={c.nome}>{c.nome}</option>)}
            </select>
            {erros.categoria && <span className="text-xs text-rose-600">{erros.categoria}</span>}
          </label>
          <label className="block text-sm font-medium">Vencimento
            <input type="date" className={`${campo} mt-1`} value={data} onChange={(e) => setData(e.target.value)} />
            {erros.data && <span className="text-xs text-rose-600">{erros.data}</span>}
          </label>
          <label className="flex min-h-[44px] items-center gap-3 text-sm font-medium">
            <input type="checkbox" checked={quitado} onChange={e => setQuitado(e.target.checked)} className="h-5 w-5" />
            {tipo === "ganho" ? "Já recebi" : "Já paguei"}
          </label>
          {quitado && <label className="block text-sm font-medium">{tipo === "ganho" ? "Data de recebimento" : "Data de pagamento"}
            <input type="date" max={hoje()} className={`${campo} mt-1`} value={pagoEm} onChange={e => setPagoEm(e.target.value)} />
            {erros.pagamento && <span className="text-xs text-rose-600">{erros.pagamento}</span>}
          </label>}
          {!quitado && <p className="text-sm text-stone-500">Esta conta fica no previsto até você registrar o pagamento ou recebimento.</p>}
        </div>

        {falha && <p className="mt-3 text-sm text-rose-600">{falha}</p>}
        <button onClick={enviar} disabled={salvando} className="mt-5 min-h-[48px] w-full rounded-xl bg-stone-900 font-semibold text-white disabled:opacity-60">
          {salvando ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </div>
  );
}
