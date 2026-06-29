/**
 * Serviço de produtos (cardápio).
 * Migrado de web_legado/frontend/src/pages/Cardapio.jsx e CadastroProdutos.jsx
 */
import type { Produto, ProdutoFiltro, ProdutoPayload } from '@/types';

import { api } from './api';

function buildProdutoFormData(payload: ProdutoPayload): FormData {
  const formData = new FormData();

  formData.append('nome', payload.nome);
  formData.append('descricao', payload.descricao);
  formData.append('preco', String(payload.preco));

  // O backend mantém a imagem atual se nenhuma nova for enviada (na edição).
  if (payload.imagem) {
    formData.append('imagem', {
      uri: payload.imagem.uri,
      name: payload.imagem.name,
      type: payload.imagem.type,
    } as unknown as Blob);
  }

  return formData;
}

export async function listarProdutos(filtro: ProdutoFiltro = {}): Promise<Produto[]> {
  const { data } = await api.get<Produto[]>('/produtos', {
    params: { nome: filtro.nome || undefined },
  });

  return data;
}

export async function buscarProduto(id: number | string): Promise<Produto> {
  const { data } = await api.get<Produto>(`/produtos/${id}`);
  return data;
}

export async function criarProduto(payload: ProdutoPayload): Promise<void> {
  const formData = buildProdutoFormData(payload);

  await api.post('/produtos', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function atualizarProduto(
  id: number | string,
  payload: ProdutoPayload,
): Promise<void> {
  const formData = buildProdutoFormData(payload);

  await api.put(`/produtos/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function excluirProduto(id: number | string): Promise<void> {
  await api.delete(`/produtos/${id}`);
}
