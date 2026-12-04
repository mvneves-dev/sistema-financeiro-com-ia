import { format, parseISO } from "date-fns";

export const moeda = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);

export const dataBR = (iso: string) => format(parseISO(iso), "dd/MM/yyyy");

export const hoje = () => format(new Date(), "yyyy-MM-dd");
