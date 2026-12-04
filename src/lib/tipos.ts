export type TipoLancamento = "ganho" | "gasto";

export type Transacao = {
  id: string;
  criado_em: string;
  atualizado_em: string;
  tipo: TipoLancamento;
  descricao: string;
  valor: number;
  categoria: string;
  data: string;
  vencimento?: string;
  situacao?: "pendente" | "pago";
  pago_em?: string;
  exemplo?: boolean;
};

export type Categoria = {
  id: string;
  criado_em: string;
  atualizado_em: string;
  nome: string;
  tipo: TipoLancamento;
  cor: string;
};

export type DadosTransacao = Omit<Transacao, "id" | "criado_em" | "atualizado_em">;
