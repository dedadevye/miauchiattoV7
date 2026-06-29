import { FontAwesome5 } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { BtnVoltar as Voltar, FormFeedback, InputGroup, Navbar } from '@/components';
import { useTheme } from '@/contexts/ThemeContext';
import { atualizarProduto, buildImageUrl, buscarProduto, criarProduto } from '@/services';
import type { ProdutoImagemSelecionada, ProdutoPayload } from '@/types';
import { formatarMoeda, formatarPrecoBanco, parsePrecoMoeda } from '@/utils';

export type ProdutoFormScreenProps = {
  /** Quando informado, a tela carrega o produto existente e edita em vez de criar. */
  produtoId?: string;
};

/**
 * Formulário de cadastro/edição de produto do cardápio.
 * Usado tanto por app/cadastro-produto/index.tsx (criar) quanto por
 * app/cadastro-produto/[id].tsx (editar) para evitar duplicação de lógica.
 * A proteção de acesso (admin) já é feita pelo AdminGuardLayout do segmento.
 */
export function ProdutoFormScreen({ produtoId }: ProdutoFormScreenProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const modoEdicao = !!produtoId;

  const [imagem, setImagem] = useState<ProdutoImagemSelecionada | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(modoEdicao);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!produtoId) return;

    let mounted = true;
    const id = produtoId;

    async function carregarProduto() {
      try {
        const produto = await buscarProduto(id);
        if (!mounted) return;

        setNome(produto.nome);
        setDescricao(produto.descricao);
        setPreco(formatarPrecoBanco(produto.preco));
        const imagemUrl = buildImageUrl(produto.imagem);
        setPreview(imagemUrl || null);
      } catch {
        if (mounted) setErro('Não foi possível carregar esse produto.');
      } finally {
        if (mounted) setCarregando(false);
      }
    }

    carregarProduto();

    return () => {
      mounted = false;
    };
  }, [produtoId]);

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

    const precoNumerico = parsePrecoMoeda(preco);

    if (!nome.trim() || !descricao.trim() || !preco || Number.isNaN(precoNumerico)) {
      setErro('Preencha nome, descrição e um preço válido.');
      return;
    }

    const payload: ProdutoPayload = { nome, descricao, preco: precoNumerico, imagem };

    setEnviando(true);

    try {
      if (modoEdicao && produtoId) {
        await atualizarProduto(produtoId, payload);
        setSucesso('Modificações salvas com sucesso!');
        setTimeout(() => router.back(), 1000);
      } else {
        await criarProduto(payload);
        setSucesso('Produto cadastrado com sucesso!');
        setNome('');
        setDescricao('');
        setPreco('');
        setImagem(null);
        setPreview(null);
      }
    } catch (error: any) {
      setErro(error?.response?.data?.mensagem ?? 'Erro ao salvar produto.');
    } finally {
      setEnviando(false);
      setTimeout(() => setSucesso(''), 3000);
    }
  }

  if (carregando) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.bege }]}>
        <ActivityIndicator size="large" color={colors.marrom} />
        <Text style={[styles.loadingText, { color: colors.subtexto }]}>Carregando dados do produto...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bege }]} showsVerticalScrollIndicator={false}>
      <Navbar />

      <View style={styles.content}>
        <Voltar />

        <View style={[styles.formContainer, { backgroundColor: colors.branco }]}>
          <Text style={[styles.title, { color: colors.marrom }]}>{modoEdicao ? 'Editar Produto' : 'Cadastrar Produto'}</Text>
          <Text style={[styles.subtitle, { color: colors.subtexto }]}>
            {modoEdicao ? 'Faça suas alterações' : 'Adicione um novo item ao cardápio'}{' '}
            <FontAwesome5 name="paw" size={14} color={colors.subtexto} />
          </Text>

          <View style={styles.form}>
            <TouchableOpacity
              style={[styles.uploadBox, { borderColor: colors.marromClaro, backgroundColor: colors.begeEscuro }]}
              onPress={escolherImagem}>
              {!preview ? (
                <View style={styles.uploadContent}>
                  <FontAwesome5 name="cloud-upload-alt" size={36} color={colors.marromMeio} />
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

            <InputGroup
              label="Nome do produto"
              value={nome}
              onChangeText={setNome}
            />

            <InputGroup
              label="Descrição"
              value={descricao}
              onChangeText={setDescricao}
              multiline
              numberOfLines={3}
            />

            <InputGroup
              label="Preço"
              value={preco}
              onChangeText={(text) => setPreco(formatarMoeda(text))}
              keyboardType="numeric"
            />

            <FormFeedback type="erro" message={erro} />
            <FormFeedback type="sucesso" message={sucesso} />

            <TouchableOpacity
              style={[styles.btnSubmit, { backgroundColor: colors.marrom }, enviando && styles.btnSubmitDisabled]}
              onPress={handleSalvar}
              disabled={enviando}>
              <Text style={[styles.btnSubmitText, { color: colors.branco }]}>
                {enviando ? 'Salvando...' : modoEdicao ? 'Salvar alterações' : 'Cadastrar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  formContainer: {
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    marginTop: 10,
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  form: {
    gap: 15,
  },
  uploadBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    overflow: 'hidden',
  },
  uploadContent: {
    alignItems: 'center',
  },
  uploadText: {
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
  btnSubmit: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  btnSubmitDisabled: {
    opacity: 0.6,
  },
  btnSubmitText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
