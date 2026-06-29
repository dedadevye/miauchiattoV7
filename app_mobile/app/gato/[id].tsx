import { FontAwesome5 } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ConfirmModal, Navbar } from '@/components';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { buildImageUrl, buscarGato, excluirGato } from '@/services';
import type { Gato } from '@/types';
import { formatarIdade } from '@/utils';

const BADGE_BG: Record<string, string> = {
    Disponível: '#E3F2FD',
    Reservado: '#FFF3E0',
    Adotado: '#FCE4EC',
};

export default function DetalhesGato() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { isAdmin } = useAuth();
    const { colors } = useTheme();

    const [gato, setGato] = useState<Gato | null>(null);
    const [erro, setErro] = useState('');
    const [modalAberto, setModalAberto] = useState(false);

    useEffect(() => {
        let mounted = true;

        async function carregarGato() {
            try {
                const data = await buscarGato(id);
                if (mounted) setGato(data);
            } catch {
                if (mounted) setErro('Não foi possível carregar esse gatinho.');
            }
        }

        carregarGato();
        return () => { mounted = false; };
    }, [id]);

    async function handleExcluir() {
        if (!gato) return;

        try {
            await excluirGato(gato.id);
            setModalAberto(false);
            router.push('/adocao');
        } catch {
            setErro('Não foi possível excluir esse gatinho. Tente novamente.');
            setModalAberto(false);
        }
    }

    function renderizarNivel(nivel: number) {
        return (
            <View style={styles.nivelPatinhas}>
                {[1, 2, 3, 4, 5].map((num) => (
                    <FontAwesome5
                        key={num}
                        name="paw"
                        size={16}
                        color={num <= nivel ? "#4CAF50" : colors.marromClaro}
                        style={{ marginRight: 4 }}
                    />
                ))}
            </View>
        );
    }

    if (erro && !gato) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.bege }]}>
                <Text style={[styles.loadingText, { color: colors.subtexto }]}>{erro}</Text>
            </View>
        );
    }

    if (!gato) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.bege }]}>
                <ActivityIndicator size="large" color={colors.marrom} />
                <Text style={[styles.loadingText, { color: colors.subtexto }]}>Buscando o miauzinho...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.bege }]} showsVerticalScrollIndicator={false}>
            <Navbar />

            <View style={styles.content}>

                <TouchableOpacity style={[styles.btnVoltar, { backgroundColor: colors.begeEscuro }]} onPress={() => router.push("/adocao")}>
                    <FontAwesome5 name="arrow-left" size={14} color={colors.marrom} />
                    <Text style={[styles.btnVoltarText, { color: colors.marrom }]}>Voltar</Text>
                </TouchableOpacity>

                <View style={[styles.detalhesCard, { backgroundColor: colors.branco }]}>
                    {buildImageUrl(gato.imagem) ? (
                        <Image
                            source={{ uri: buildImageUrl(gato.imagem) }}
                            style={styles.gatoImagem}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={[styles.gatoImagem, styles.gatoImagemPlaceholder, { backgroundColor: colors.begeEscuro }]}>
                            <FontAwesome5 name="cat" size={48} color={colors.marromMeio} />
                        </View>
                    )}

                    <View style={[styles.infoPrincipal, { borderBottomColor: colors.begeEscuro }]}>
                        <Text style={[styles.nome, { color: colors.marrom }]}>{gato.nome}</Text>
                        <Text style={[styles.infoBasica, { color: colors.subtexto }]}>{gato.sexo} • {formatarIdade(gato.idade_meses)}</Text>

                        <View style={[styles.badge, { backgroundColor: BADGE_BG[gato.status] }]}>
                            <Text style={styles.badgeText}>{gato.status}</Text>
                        </View>
                    </View>

                    <View style={[styles.niveisContainer, { backgroundColor: colors.begeEscuro }]}>
                        <View style={styles.nivelItem}>
                            <Text style={[styles.nivelLabel, { color: colors.subtexto }]}>Brincalhão</Text>
                            {renderizarNivel(gato.nivel_brincalhao)}
                        </View>
                        <View style={styles.nivelItem}>
                            <Text style={[styles.nivelLabel, { color: colors.subtexto }]}>Sociável</Text>
                            {renderizarNivel(gato.nivel_sociavel)}
                        </View>
                        <View style={styles.nivelItem}>
                            <Text style={[styles.nivelLabel, { color: colors.subtexto }]}>Carinhoso</Text>
                            {renderizarNivel(gato.nivel_carinhoso)}
                        </View>
                    </View>

                    <View style={styles.observacaoContainer}>
                        <Text style={[styles.observacaoTitulo, { color: colors.marrom }]}>Sobre mim</Text>
                        <Text style={[styles.observacaoTexto, { color: colors.subtexto }]}>{gato.observacao}</Text>
                    </View>

                    {erro ? <Text style={styles.erroTexto}>{erro}</Text> : null}

                    {isAdmin && (
                        <View style={styles.funcaoAdmin}>
                            <TouchableOpacity
                                style={[styles.btnAdmin, styles.btnEditar]}
                                onPress={() => router.push(`/cadastro-gato/${gato.id}`)}
                            >
                                <FontAwesome5 name="edit" size={14} color="#FFF" />
                                <Text style={styles.btnAdminText}>Editar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.btnAdmin, styles.btnExcluir]}
                                onPress={() => setModalAberto(true)}
                            >
                                <FontAwesome5 name="trash" size={14} color="#FFF" />
                                <Text style={styles.btnAdminText}>Excluir</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>

            <ConfirmModal
                aberto={modalAberto}
                titulo="Excluir gatinho?"
                mensagem={`Tem certeza que deseja excluir ${gato.nome}? Essa ação não pode ser desfeita.`}
                onCancel={() => setModalAberto(false)}
                onConfirm={handleExcluir}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    loadingText: { marginTop: 10, fontSize: 16, fontWeight: "bold", textAlign: "center", paddingHorizontal: 20 },
    content: { padding: 20 },
    btnVoltar: { flexDirection: "row", alignItems: "center", paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, alignSelf: "flex-start", marginBottom: 20 },
    btnVoltarText: { marginLeft: 8, fontWeight: "bold" },
    detalhesCard: { borderRadius: 15, overflow: "hidden", elevation: 3, paddingBottom: 20 },
    gatoImagem: { width: "100%", height: 300 },
    gatoImagemPlaceholder: { alignItems: "center", justifyContent: "center" },
    infoPrincipal: { padding: 20, alignItems: "center", borderBottomWidth: 1 },
    nome: { fontSize: 28, fontWeight: "bold", marginBottom: 5 },
    infoBasica: { fontSize: 16, marginBottom: 10 },
    badge: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 15 },
    badgeText: { fontSize: 14, fontWeight: "bold", color: "#333" },
    niveisContainer: { padding: 20 },
    nivelItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
    nivelLabel: { fontSize: 16, fontWeight: "600" },
    nivelPatinhas: { flexDirection: "row" },
    observacaoContainer: { padding: 20 },
    observacaoTitulo: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
    observacaoTexto: { fontSize: 15, lineHeight: 22 },
    erroTexto: { color: "#D32F2F", fontWeight: "bold", textAlign: "center", paddingHorizontal: 20, marginTop: 10 },
    funcaoAdmin: { flexDirection: "row", justifyContent: "center", gap: 15, paddingHorizontal: 20, marginTop: 10 },
    btnAdmin: { flexDirection: "row", alignItems: "center", paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
    btnEditar: { backgroundColor: "#2196F3" },
    btnExcluir: { backgroundColor: "#F44336" },
    btnAdminText: { color: "#FFF", fontWeight: "bold", marginLeft: 8 },
});
