import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import { moeda } from "../lib/formato";
import { somar } from "../lib/analise";
import type { Categoria, Transacao } from "../lib/tipos";

type Props = { periodo: Transacao[]; todas: Transacao[]; referencia: Date; categorias: Categoria[] };

export function Graficos({ periodo, todas, referencia, categorias }: Props) {
  const meses = [5, 4, 3, 2, 1, 0].map((i) => {
    const d = subMonths(referencia, i);
    const chave = format(d, "yyyy-MM");
    const doMes = todas.filter((t) => t.data.startsWith(chave));
    return { mes: format(d, "MMM", { locale: ptBR }), Entrou: somar(doMes, "ganho"), Saiu: somar(doMes, "gasto") };
  });

  const mapa = new Map<string, number>();
  periodo.filter((t) => t.tipo === "gasto").forEach((t) => mapa.set(t.categoria, (mapa.get(t.categoria) || 0) + t.valor));
  const pizza = [...mapa.entries()]
    .map(([nome, valor]) => ({ nome, valor, cor: categorias.find((c) => c.nome === nome)?.cor ?? "#94a3b8" }))
    .sort((a, b) => b.valor - a.valor);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
        <h3 className="mb-2 text-sm font-semibold text-stone-700">Últimos 6 meses</h3>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={meses}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
              <XAxis dataKey="mes" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis hide />
              <Tooltip formatter={(v: number) => moeda(v)} />
              <Bar dataKey="Entrou" fill="#059669" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Saiu" fill="#e11d48" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
        <h3 className="mb-2 text-sm font-semibold text-stone-700">Para onde foi o dinheiro</h3>
        {pizza.length === 0 ? (
          <p className="py-16 text-center text-sm text-stone-500">Sem gastos neste período.</p>
        ) : (
          <>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pizza} dataKey="valor" nameKey="nome" innerRadius={40} outerRadius={70} paddingAngle={2}>
                    {pizza.map((p) => <Cell key={p.nome} fill={p.cor} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => moeda(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-2 space-y-1 text-sm">
              {pizza.slice(0, 5).map((p) => (
                <li key={p.nome} className="flex items-center justify-between">
                  <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: p.cor }} />{p.nome}</span>
                  <span className="font-medium">{moeda(p.valor)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
