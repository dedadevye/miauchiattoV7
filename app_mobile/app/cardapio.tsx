import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { BtnVoltar as Voltar, ConfirmModal, FormFeedback, Navbar } from '@/components';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { buildImageUrl, excluirProduto, listarProdutos } from '@/services';
import type { Produto } from '@/types';

export default function Cardapio() {
    const router = useRouter();
    const { isAdmin } = useAuth();
    const { colors } = useTheme();

    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [filtro, setFiltro] = useState("");
    const [erro, setErro] = useState("");
    const [modalAberto, setModalAberto] = useState(false);
    const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null);
    const [carregando, setCarregando] = useState(true);

    async function buscarProdutos(nome = "") {
        setCarregando(true);
        try {
            const data = await listarProdutos({ nome });
            setProdutos(data);
            setErro("");
        } catch {
            setErro("Não foi possível carregar o cardápio agora.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => { buscarProdutos(filtro); }, [filtro]);

    async function handleExcluir() {
        if (!produtoSelecionado) return;

        try {
            await excluirProduto(produtoSelecionado.id);
            setModalAberto(false);
            setProdutoSelecionado(null);
            buscarProdutos(filtro);
        } catch {
            setErro("Não foi possível excluir esse produto. Tente novamente.");
            setModalAberto(false);
        }
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.bege }]}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Navbar />

                <View style={styles.content}>
                    <Voltar />

                    <Text style={[styles.title, { color: colors.marrom }]}>Nosso Cardápio</Text>
                    <Text style={[styles.subtitle, { color: colors.subtexto }]}>
                        Tudo feito com amor, igual nossos gatinhos <FontAwesome5 name="cat" size={16} color={colors.subtexto} />
                    </Text>

                    <View style={styles.filtroGroup}>
                        <Text style={[styles.label, { color: colors.marrom }]}>Produto</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.branco, borderColor: colors.marromClaro, color: colors.texto }]}
                            placeholder="Buscar no cardápio"
                            placeholderTextColor={colors.subtexto}
                            value={filtro}
                            onChangeText={setFiltro}
                        />
                    </View>

                    <FormFeedback type="erro" message={erro} />

                    <View style={styles.lista}>
                        {carregando ? (
                            <View style={styles.estadoVazio}>
                                <ActivityIndicator size="large" color={colors.marrom} />
                                <Text style={[styles.estadoVazioTexto, { color: colors.subtexto }]}>Buscando o cardápio...</Text>
                            </View>
                        ) : produtos.length === 0 && !erro ? (
                            <View style={styles.estadoVazio}>
                                <FontAwesome5 name="mug-hot" size={32} color={colors.marromMeio} />
                                <Text style={[styles.estadoVazioTexto, { color: colors.subtexto }]}>
                                    Nenhum produto encontrado.
                                </Text>
                            </View>
                        ) : (
                            produtos.map((produto) => (
                            <View style={[styles.card, { backgroundColor: colors.branco }]} key={produto.id}>
                                <View style={[styles.produtoImagemContainer, { backgroundColor: colors.begeEscuro }]}>
                                    {buildImageUrl(produto.imagem) ? (
                                        <Image
                                            source={{ uri: buildImageUrl(produto.imagem) }}
                                            style={styles.produtoImagem}
                                            resizeMode="cover"
                                        />
                                    ) : (
                                        <FontAwesome5 name="mug-hot" size={22} color={colors.marromMeio} />
                                    )}
                                </View>

                                <View style={styles.cardInfo}>
                                    <Text style={[styles.produtoNome, { color: colors.marrom }]}>{produto.nome}</Text>
                                    <Text style={[styles.produtoDescricao, { color: colors.subtexto }]}>{produto.descricao}</Text>
                                    <Text style={[styles.preco, { color: colors.rosa }]}>R$ {produto.preco}</Text>
                                </View>

                                {isAdmin && (
                                    <View style={styles.acoesCardapio}>
                                        <TouchableOpacity
                                            style={[styles.btnAcao, styles.btnEditar]}
                                            onPress={() => router.push(`/cadastro-produto/${produto.id}`)}
                                        >
                                            <FontAwesome5 name="edit" size={14} color="#FFF" />
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={[styles.btnAcao, styles.btnExcluir]}
                                            onPress={() => {
                                                setProdutoSelecionado(produto);
                                                setModalAberto(true);
                                            }}
                                        >
                                            <FontAwesome5 name="trash" size={14} color="#FFF" />
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                            ))
                        )}
                    </View>
                </View>
            </ScrollView>

            <ConfirmModal
                aberto={modalAberto}
                titulo="Excluir produto?"
                mensagem={`Tem certeza que deseja excluir ${produtoSelecionado?.nome}? Essa ação não pode ser desfeita.`}
                onCancel={() => {
                    setModalAberto(false);
                    setProdutoSelecionado(null);
                }}
                onConfirm={handleExcluir}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 20 },
    title: { fontSize: 26, fontWeight: "bold", marginBottom: 5, marginTop: 10 },
    subtitle: { fontSize: 14, marginBottom: 20 },
    filtroGroup: { marginBottom: 20 },
    label: { fontSize: 14, fontWeight: "bold", marginBottom: 5 },
    input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 15 },
    lista: { gap: 15, paddingBottom: 30 },
    estadoVazio: { alignItems: "center", paddingVertical: 40, gap: 10 },
    estadoVazioTexto: { fontSize: 15, textAlign: "center" },
    card: { borderRadius: 12, padding: 15, elevation: 2, flexDirection: "row", alignItems: "center", gap: 12 },
    produtoImagemContainer: { width: 56, height: 56, borderRadius: 10, alignItems: "center", justifyContent: "center", overflow: "hidden" },
    produtoImagem: { width: "100%", height: "100%" },
    cardInfo: { flex: 1, paddingRight: 10 },
    produtoNome: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
    produtoDescricao: { fontSize: 14, marginBottom: 8 },
    preco: { fontSize: 16, fontWeight: "bold" },
    acoesCardapio: { flexDirection: "row", gap: 10 },
    btnAcao: { padding: 10, borderRadius: 8, alignItems: "center", justifyContent: "center", width: 40, height: 40 },
    btnEditar: { backgroundColor: "#2196F3" },
    btnExcluir: { backgroundColor: "#F44336" },
});
