import type { ReactNode } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

export function Carregando() {
  return (
    <div className="flex items-center justify-center gap-2 py-20 text-stone-500">
      <Loader2 className="h-5 w-5 animate-spin" /> Carregando seus dados...
    </div>
  );
}

export function Erro({ msg, onTentar }: { msg: string; onTentar: () => void }) {
  return (
    <div className="mx-auto my-16 max-w-sm rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center">
      <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-rose-600" />
      <p className="text-sm text-rose-800">{msg}</p>
      <button onClick={onTentar} className="mt-3 min-h-[44px] rounded-xl bg-rose-600 px-4 text-sm font-medium text-white">
        Tentar de novo
      </button>
    </div>
  );
}

export function Vazio({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
      <p className="font-semibold text-stone-800">{titulo}</p>
      <p className="mx-auto mt-1 max-w-xs text-sm text-stone-500">{texto}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
