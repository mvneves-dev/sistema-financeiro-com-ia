import { useState } from "react";
import { Coins } from "lucide-react";
import { Carregando, Erro } from "./components/Estados";
import { Navegacao, type Tela } from "./components/Navegacao";
import { useFinanceiro } from "./lib/useFinanceiro";
import { Categorias } from "./telas/Categorias";
import { Lancamentos } from "./telas/Lancamentos";
import { Resumo } from "./telas/Resumo";

export default function App() {
  const f = useFinanceiro();
  const [tela, setTela] = useState<Tela>("resumo");
  const [novo, setNovo] = useState(false);
  const [apagandoEx, setApagandoEx] = useState(false);
  const [erroLimpeza, setErroLimpeza] = useState("");

  const abrirNovo = () => { setTela("lancamentos"); setNovo(true); };

  const limparExemplos = async () => {
    setApagandoEx(true);
    setErroLimpeza("");
    try { await f.apagarExemplos(); }
    catch { setErroLimpeza("Não consegui apagar todos os exemplos. Tente de novo."); }
    finally { setApagandoEx(false); }
  };

  return (
    <div className="min-h-screen bg-stone-100 pb-24 text-stone-900 lg:pb-10 lg:pl-64">
      <Navegacao tela={tela} onMudar={setTela} />

      <div className="mx-auto max-w-3xl px-4 pt-5 lg:max-w-6xl lg:px-8 lg:pt-8">
        <header className="flex items-center gap-3 lg:hidden">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white"><Coins className="h-5 w-5" /></span>
          <div>
            <h1 className="text-lg font-bold leading-tight">Sistema Financeiro</h1>
            <p className="text-xs text-stone-500">Quanto entrou, quanto saiu e quanto sobrou</p>
          </div>
        </header>

        {f.temExemplos && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200 lg:mt-0">
            <span>Você está vendo dados de exemplo.</span>
            <button onClick={limparExemplos} disabled={apagandoEx} className="min-h-[44px] shrink-0 rounded-xl bg-amber-600 px-3 font-semibold text-white disabled:opacity-60">
              {apagandoEx ? "Apagando..." : "Apagar exemplos"}
            </button>
          </div>
        )}

        <main className="mt-4">
          {erroLimpeza && <p role="alert" className="mb-3 rounded-xl bg-white p-3 text-sm">{erroLimpeza}</p>}
          {f.carregando ? <Carregando /> : f.erro ? <Erro msg={f.erro} onTentar={f.recarregar} /> : (
            <>
              {tela === "resumo" && <Resumo transacoes={f.transacoes} categorias={f.categorias} onNovo={abrirNovo} />}
              {tela === "lancamentos" && (
                <Lancamentos
                  transacoes={f.transacoes} categorias={f.categorias}
                  onSalvar={f.salvar} onRemover={f.remover}
                  abrirNovo={novo} onAbrirNovo={() => setNovo(true)} onFecharNovo={() => setNovo(false)}
                />
              )}
              {tela === "categorias" && (
                <Categorias categorias={f.categorias} transacoes={f.transacoes} onCriar={f.criarCategoria} onRemover={f.removerCategoria} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
