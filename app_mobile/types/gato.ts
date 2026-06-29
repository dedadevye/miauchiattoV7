export type GatoSexo = 'Macho' | 'Fêmea';

export type GatoCastrado = 'Castrado' | 'Não castrado' | 'Castração garantida';

export type GatoStatus = 'Disponível' | 'Reservado' | 'Adotado';

export type Gato = {
  id: number;
  nome: string;
  idade_meses: number;
  observacao: string;
  sexo: GatoSexo;
  castrado: GatoCastrado;
  nivel_brincalhao: number;
  nivel_sociavel: number;
  nivel_carinhoso: number;
  status: GatoStatus;
  imagem: string;
};

export type GatoFiltro = {
  nome?: string;
  status?: GatoStatus | '';
};

export type GatoFormPayload = {
  nome: string;
  idade: number;
  sexo: GatoSexo;
  castrado: GatoCastrado;
  nivel_brincalhao: number;
  nivel_sociavel: number;
  nivel_carinhoso: number;
  status: GatoStatus;
  observacao: string;
  imagem?: {
    uri: string;
    name: string;
    type: string;
  } | null;
};
