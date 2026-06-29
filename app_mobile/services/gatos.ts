/**
 * Serviço de gatos (adoção).
 * Migrado de web_legado/frontend/src/pages/Adocao.jsx, CadastroGatos.jsx e DetalhesGato.jsx
 */
import type { Gato, GatoFiltro, GatoFormPayload } from '@/types';

import { api } from './api';

function buildGatoFormData(payload: GatoFormPayload): FormData {
  const formData = new FormData();

  formData.append('nome', payload.nome);
  formData.append('idade', String(payload.idade));
  formData.append('sexo', payload.sexo);
  formData.append('castrado', payload.castrado);
  formData.append('nivel_brincalhao', String(payload.nivel_brincalhao));
  formData.append('nivel_sociavel', String(payload.nivel_sociavel));
  formData.append('nivel_carinhoso', String(payload.nivel_carinhoso));
  formData.append('status', payload.status);
  formData.append('observacao', payload.observacao);

  if (payload.imagem) {
    formData.append('imagem', {
      uri: payload.imagem.uri,
      name: payload.imagem.name,
      type: payload.imagem.type,
    } as unknown as Blob);
  }

  return formData;
}

export async function listarGatos(filtro: GatoFiltro = {}): Promise<Gato[]> {
  const { data } = await api.get<Gato[]>('/gatos', {
    params: {
      nome: filtro.nome || undefined,
      status: filtro.status || undefined,
    },
  });

  return data;
}

export async function buscarGato(id: number | string): Promise<Gato> {
  const { data } = await api.get<Gato>(`/gatos/${id}`);
  return data;
}

export async function contarGatosAdotados(): Promise<number> {
  const gatos = await listarGatos();
  return gatos.filter((gato) => gato.status === 'Adotado').length;
}

export async function criarGato(payload: GatoFormPayload): Promise<void> {
  const formData = buildGatoFormData(payload);

  await api.post('/gatos', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function atualizarGato(
  id: number | string,
  payload: GatoFormPayload,
): Promise<void> {
  const formData = buildGatoFormData(payload);

  await api.put(`/gatos/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function excluirGato(id: number | string): Promise<void> {
  await api.delete(`/gatos/${id}`);
}
