export type Produto = {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  /** Caminho relativo da imagem servida pelo backend (ex: "/uploads/123_foto.jpg"). */
  imagem: string | null;
};

export type ProdutoImagemSelecionada = {
  uri: string;
  name: string;
  type: string;
};

export type ProdutoPayload = {
  nome: string;
  descricao: string;
  preco: number;
  /** Nova foto escolhida no formulário. Se omitida na edição, a foto atual é mantida. */
  imagem?: ProdutoImagemSelecionada | null;
};

export type ProdutoFiltro = {
  nome?: string;
};
