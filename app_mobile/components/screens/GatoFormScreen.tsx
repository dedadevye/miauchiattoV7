import { FontAwesome5 } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  BtnVoltar as Voltar,
  FormFeedback,
  InputGroup,
  Navbar,
  PawScale,
  StatusOptionGroup,
} from '@/components';
import { useTheme } from '@/contexts/ThemeContext';
import { atualizarGato, buildImageUrl, buscarGato, criarGato } from '@/services';
import type { GatoCastrado, GatoFormPayload, GatoSexo, GatoStatus } from '@/types';

export type GatoFormScreenProps = {
  /** Quando informado, a tela carrega o gato existente e edita em vez de criar. */
  gatoId?: string;
  /**
   * Quando true, renderiza só o cartão do formulário (sem Navbar/Voltar/ScrollView
   * próprios) — usado para embutir o cadastro direto dentro da página de Adoção.
   */
  embedded?: boolean;
  /** Chamado após salvar com sucesso. No modo embedded, substitui o router.back(). */
  onSaved?: () => void;
};

const SEXO_OPTIONS: GatoSexo[] = ['Fêmea', 'Macho'];
const CASTRADO_OPTIONS: GatoCastrado[] = ['Castrado', 'Não castrado', 'Castração garantida'];
const STATUS_OPTIONS: GatoStatus[] = ['Disponível', 'Reservado', 'Adotado'];

type ImagemSelecionada = { uri: string; name: string; type: string };

/**
 * Formulário de cadastro/edição de gato.
 * Usado tanto por app/cadastro-gato/index.tsx (criar) quanto por
 * app/cadastro-gato/[id].tsx (editar) para evitar duplicação de lógica.
 * A proteção de acesso (admin) já é feita pelo AdminGuardLayout do segmento.
 */
export function GatoFormScreen({ gatoId, embedded = false, onSaved }: GatoFormScreenProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const modoEdicao = !!gatoId;

  const [imagem, setImagem] = useState<ImagemSelecionada | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [sexo, setSexo] = useState<GatoSexo | ''>('');
  const [castrado, setCastrado] = useState<GatoCastrado | ''>('');

  const [nivelBrincalhao, setNivelBrincalhao] = useState(3);
  const [nivelSociavel, setNivelSociavel] = useState(3);
  const [nivelCarinhoso, setNivelCarinhoso] = useState(3);

  const [status, setStatus] = useState<GatoStatus>('Disponível');
  const [observacao, setObservacao] = useState('');

  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(modoEdicao);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!gatoId) return;

    let mounted = true;
    const id = gatoId;

    async function carregarGato() {
      try {
        const gato = await buscarGato(id);
        if (!mounted) return;

        setNome(gato.nome);
        setIdade(String(gato.idade_meses));
        setObservacao(gato.observacao);
        setSexo(gato.sexo);
        setCastrado(gato.castrado);
        setNivelBrincalhao(gato.nivel_brincalhao);
        setNivelSociavel(gato.nivel_sociavel);
        setNivelCarinhoso(gato.nivel_carinhoso);
        setStatus(gato.status);
        const imagemUrl = buildImageUrl(gato.imagem);
        setPreview(imagemUrl || null);
      } catch {
        if (mounted) setErro('Não foi possível carregar os dados desse gatinho.');
      } finally {
        if (mounted) setCarregando(false);
      }
    }

    carregarGato();

    return () => {
      mounted = false;
    };
  }, [gatoId]);

  async function escolherImagem() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      const filename = asset.uri.split('/').pop() ?? 'foto.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image';

      setImagem({ uri: asset.uri, name: filename, type });
      setPreview(asset.uri);
    }
  }

  async function handleSalvar() {
    setErro('');
    setSucesso('');

    if (!nome.trim() || !idade.trim() || !sexo || !castrado) {
      setErro('Preencha nome, idade, sexo e castração antes de salvar.');
      return;
    }

    const payload: GatoFormPayload = {
      nome,
      idade: Number(idade),
      sexo,
      castrado,
      nivel_brincalhao: nivelBrincalhao,
      nivel_sociavel: nivelSociavel,
      nivel_carinhoso: nivelCarinhoso,
      status,
      observacao,
      imagem,
    };

    setEnviando(true);

    try {
      if (modoEdicao && gatoId) {
        await atualizarGato(gatoId, payload);
        setSucesso('Modificações salvas com sucesso!');
        setTimeout(() => (embedded ? onSaved?.() : router.back()), 1000);
      } else {
        await criarGato(payload);
        setSucesso('Gatinho cadastrado com sucesso!');
        setNome('');
        setIdade('');
        setObservacao('');
        setImagem(null);
        setPreview(null);
        setNivelBrincalhao(3);
        setNivelSociavel(3);
        setNivelCarinhoso(3);
        setStatus('Disponível');
        setSexo('');
        setCastrado('');
        onSaved?.();
      }
    } catch (error: any) {
      setErro(
        error?.response?.data?.mensagem ??
          (modoEdicao ? 'Erro ao editar gato.' : 'Erro ao cadastrar gato.'),
      );
    } finally {
      setEnviando(false);
      setTimeout(() => setSucesso(''), 3000);
    }
  }

  if (carregando) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.bege }]}>
        <ActivityIndicator size="large" color={colors.marrom} />
        <Text style={[styles.loadingText, { color: colors.subtexto }]}>Carregando dados do gatinho...</Text>
      </View>
    );
  }

  const formCard = (
    <View style={[styles.formContainer, embedded && styles.formContainerEmbedded, { backgroundColor: colors.branco }]}>
      <Text style={[styles.title, { color: colors.marrom }]}>{modoEdicao ? 'Editar Gatinho' : 'Cadastrar Gatinho'}</Text>
      <Text style={[styles.subtitle, { color: colors.subtexto }]}>
        {modoEdicao ? 'Edite esse miauzinho ' : 'Adicione um novo miauzinho '}
        <FontAwesome5 name="paw" color={colors.subtexto} />
      </Text>

      <View style={styles.form}>
        <TouchableOpacity style={[styles.uploadBox, { borderColor: colors.marromClaro, backgroundColor: colors.begeEscuro }]} onPress={escolherImagem}>
          {!preview ? (
            <View style={styles.uploadContent}>
              <FontAwesome5 name="cloud-upload-alt" size={40} color={colors.marromMeio} />
              <Text style={[styles.uploadText, { color: colors.marromMeio }]}>Toque para escolher uma foto</Text>
            </View>
          ) : (
            <View style={styles.previewWrapper}>
              <Image source={{ uri: preview }} style={styles.previewThumb} />
              <TouchableOpacity
                style={styles.removeImage}
                onPress={() => {
                  setImagem(null);
                  setPreview(null);
                }}>
                <FontAwesome5 name="times" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
          )}
        </TouchableOpacity>

        <InputGroup label="Nome do gato" value={nome} onChangeText={setNome} />
        <InputGroup
          label="Idade (em meses)"
          value={idade}
          onChangeText={setIdade}
          keyboardType="numeric"
        />

        <StatusOptionGroup
          label="Sexo"
          options={SEXO_OPTIONS}
          value={sexo}
          onChange={(v) => setSexo(v as GatoSexo)}
        />
        <StatusOptionGroup
          label="Castração"
          options={CASTRADO_OPTIONS}
          value={castrado}
          onChange={(v) => setCastrado(v as GatoCastrado)}
        />
        <StatusOptionGroup
          label="Status"
          options={STATUS_OPTIONS}
          value={status}
          onChange={(v) => setStatus(v as GatoStatus)}
        />

        <View style={[styles.scaleGroup, { backgroundColor: colors.begeEscuro }]}>
          <PawScale titulo="Brincalhão" valor={nivelBrincalhao} setValor={setNivelBrincalhao} />
          <PawScale titulo="Sociável" valor={nivelSociavel} setValor={setNivelSociavel} />
          <PawScale titulo="Carinhoso" valor={nivelCarinhoso} setValor={setNivelCarinhoso} />
        </View>

        <InputGroup
          label="Observação"
          value={observacao}
          onChangeText={setObservacao}
          multiline
          numberOfLines={4}
        />

        <FormFeedback type="erro" message={erro} />
        <FormFeedback type="sucesso" message={sucesso} />

        <TouchableOpacity
          style={[styles.btnSubmit, { backgroundColor: colors.marrom }, enviando && styles.btnSubmitDisabled]}
          onPress={handleSalvar}
          disabled={enviando}>
          <Text style={[styles.btnSubmitText, { color: colors.branco }]}>
            {enviando ? 'Salvando...' : modoEdicao ? 'Salvar Alterações' : 'Cadastrar'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (embedded) {
    return formCard;
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bege }]} showsVerticalScrollIndicator={false}>
      <Navbar />

      <View style={styles.content}>
        <Voltar />
        {formCard}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAF8F5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6D4C41',
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    marginTop: 10,
    marginBottom: 30,
  },
  formContainerEmbedded: {
    elevation: 0,
    marginTop: 0,
    marginBottom: 0,
    padding: 0,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3E2723',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6D4C41',
    marginBottom: 20,
  },
  form: {
    gap: 15,
  },
  uploadBox: {
    borderWidth: 2,
    borderColor: '#D7CCC8',
    borderStyle: 'dashed',
    borderRadius: 12,
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    marginBottom: 10,
    overflow: 'hidden',
  },
  uploadContent: {
    alignItems: 'center',
  },
  uploadText: {
    color: '#8D6E63',
    marginTop: 10,
    fontWeight: '500',
  },
  previewWrapper: {
    width: '100%',
    height: '100%',
  },
  previewThumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  removeImage: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(244, 67, 54, 0.9)',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleGroup: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 10,
  },
  btnSubmit: {
    backgroundColor: '#3E2723',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  btnSubmitDisabled: {
    opacity: 0.6,
  },
  btnSubmitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
