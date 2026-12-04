import { Coins, LayoutDashboard, ListOrdered, Tags } from "lucide-react";

export type Tela = "resumo" | "lancamentos" | "categorias";

const ABAS: { id: Tela; nome: string; Icone: typeof Tags }[] = [
  { id: "resumo", nome: "Resumo", Icone: LayoutDashboard },
  { id: "lancamentos", nome: "Lançamentos", Icone: ListOrdered },
  { id: "categorias", nome: "Categorias", Icone: Tags },
];

export function Navegacao({ tela, onMudar }: { tela: Tela; onMudar: (t: Tela) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-stone-200 bg-white lg:inset-y-0 lg:right-auto lg:w-64 lg:flex-col lg:gap-1 lg:border-r lg:border-t-0 lg:p-4">
      <div className="mb-4 hidden items-center gap-3 px-1 pt-2 lg:flex">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white"><Coins className="h-5 w-5" /></span>
        <span className="text-base font-bold leading-tight">Sistema Financeiro</span>
      </div>
      {ABAS.map(({ id, nome, Icone }) => {
        const ativo = tela === id;
        return (
          <button
            key={id}
            onClick={() => onMudar(id)}
            className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium lg:min-h-[44px] lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-sm ${
              ativo ? "text-emerald-700 lg:bg-emerald-50" : "text-stone-500 lg:hover:bg-stone-100"
            }`}
          >
            <Icone className="h-5 w-5" />
            {nome}
          </button>
        );
      })}
    </nav>
  );
}
