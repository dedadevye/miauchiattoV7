import { FontAwesome5 } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { BtnVoltar as Voltar, FormFeedback, Navbar } from '@/components';
import { GatoFormScreen } from '@/components/screens/GatoFormScreen';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { buildImageUrl, contarGatosAdotados, listarGatos } from '@/services';
import type { Gato, GatoStatus } from '@/types';
import { formatarIdade } from '@/utils';

const miadoSom = require('@/assets/sounds/miado.mp3');

const BADGE_BG: Record<GatoStatus, string> = {
    Disponível: '#E3F2FD',
    Reservado: '#FFF3E0',
    Adotado: '#FCE4EC',
};

const STATUS_FILTROS: { label: string; value: GatoStatus | "" }[] = [
    { label: "Todos", value: "" },
    { label: "Disponível", value: "Disponível" },
    { label: "Reservado", value: "Reservado" },
    { label: "Adotado", value: "Adotado" },
];

export default function Adocao() {
    const router = useRouter();
    const { isAdmin } = useAuth();
    const { colors } = useTheme();

    const [gatos, setGatos] = useState<Gato[]>([]);
    const [filtro, setFiltro] = useState("");
    const [status, setStatus] = useState<GatoStatus | "">("");
    const [totalAdocoes, setTotalAdocoes] = useState(0);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(true);

    async function buscarGatosLista(nome = "", statusFiltro: GatoStatus | "" = "") {
        setCarregando(true);
        try {
            const data = await listarGatos({ nome, status: statusFiltro });
            setGatos(data);
            setErro("");
        } catch {
            setErro("Não foi possível carregar os gatinhos agora.");
        } finally {
            setCarregando(false);
        }
    }

    async function buscarTotalAdocoes() {
        try {
            const total = await contarGatosAdotados();
            setTotalAdocoes(total);
        } catch {
            // Contador é informativo; falha aqui não impede o uso da tela.
        }
    }

    useEffect(() => { buscarTotalAdocoes(); }, []);
    useEffect(() => { buscarGatosLista(filtro, status); }, [filtro, status]);

    function handleGatoCadastrado() {
        // Atualiza a lista e o contador depois de cadastrar um novo gatinho.
        buscarGatosLista(filtro, status);
        buscarTotalAdocoes();
    }

    async function tocarMiado() {
        try {
            const { sound } = await Audio.Sound.createAsync(miadoSom);
            await sound.setVolumeAsync(0.4);
            await sound.playAsync();
        } catch (error) {
            console.log("Erro ao tocar o áudio", error);
        }
    }

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.bege }]} showsVerticalScrollIndicator={false}>
            <Navbar />

            <View style={styles.content}>
                <Voltar />

                <View style={[styles.contadorAdocoes, { backgroundColor: colors.rosaClaro }]}>
                    <Text style={[styles.contadorLabel, { color: colors.marrom }]}>
                        <FontAwesome5 name="paw" size={14} color={colors.rosa} /> Gatinhos mais felizes:
                    </Text>
                    <Text style={[styles.contadorNumero, { color: colors.marrom }]}>{totalAdocoes}</Text>
                </View>

                <Text style={[styles.title, { color: colors.marrom }]}>Adote um Miauzinho</Text>
                <Text style={[styles.subtitle, { color: colors.subtexto }]}>
                    Todos os nossos gatinhos precisam de um lar cheio de amor <FontAwesome5 name="home" size={16} color={colors.subtexto} />
                </Text>

                <View style={styles.filtroGroup}>
                    <Text style={[styles.label, { color: colors.marrom }]}>Nome</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.branco, borderColor: colors.marromClaro, color: colors.texto }]}
                        placeholder="Buscar por nome"
                        placeholderTextColor={colors.subtexto}
                        value={filtro}
                        onChangeText={setFiltro}
                    />
                </View>

                <View style={styles.pillsRow}>
                    {STATUS_FILTROS.map((item) => {
                        const ativo = status === item.value;
                        return (
                            <TouchableOpacity
                                key={item.label}
                                style={[
                                    styles.pill,
                                    { borderColor: colors.marromClaro },
                                    ativo && { backgroundColor: colors.marrom, borderColor: colors.marrom },
                                ]}
                                onPress={() => setStatus(item.value)}>
                                <Text style={[styles.pillText, { color: ativo ? colors.branco : colors.marrom }]}>
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <FormFeedback type="erro" message={erro} />

                {isAdmin && (
                    <View style={[styles.cadastroCard, { backgroundColor: colors.branco }]}>
                        <Text style={[styles.cadastroTitulo, { color: colors.marrom }]}>Cadastrar gato</Text>
                        <GatoFormScreen embedded onSaved={handleGatoCadastrado} />
                    </View>
                )}

                <View style={styles.listaGatos}>
                    {carregando ? (
                        <View style={styles.estadoVazio}>
                            <ActivityIndicator size="large" color={colors.marrom} />
                            <Text style={[styles.estadoVazioTexto, { color: colors.subtexto }]}>Buscando gatinhos...</Text>
                        </View>
                    ) : gatos.length === 0 && !erro ? (
                        <View style={styles.estadoVazio}>
                            <FontAwesome5 name="cat" size={32} color={colors.marromMeio} />
                            <Text style={[styles.estadoVazioTexto, { color: colors.subtexto }]}>
                                Nenhum gatinho encontrado com esse filtro.
                            </Text>
                        </View>
                    ) : (
                        gatos.map((g) => (
                        <TouchableOpacity
                            key={g.id}
                            style={[styles.gatoCard, { backgroundColor: colors.branco }]}
                            onPress={() => {
                                tocarMiado();
                                router.push(`/gato/${g.id}`);
                            }}
                        >
                            <View style={[styles.gatoImagemContainer, { backgroundColor: colors.begeEscuro }]}>
                                {buildImageUrl(g.imagem) ? (
                                    <Image
                                        source={{ uri: buildImageUrl(g.imagem) }}
                                        style={styles.gatoImagem}
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <View style={styles.gatoImagemPlaceholder}>
                                        <FontAwesome5 name="cat" size={28} color={colors.marromMeio} />
                                    </View>
                                )}
                            </View>

                            <View style={styles.gatoInfo}>
                                <Text style={[styles.gatoNome, { color: colors.marrom }]}>{g.nome}</Text>
                                <Text style={[styles.gatoDetalhe, { color: colors.subtexto }]}>{g.sexo}</Text>
                                <Text style={[styles.gatoDetalhe, { color: colors.subtexto }]}>{formatarIdade(g.idade_meses)}</Text>

                                <View style={[styles.badge, { backgroundColor: BADGE_BG[g.status] }]}>
                                    <Text style={styles.badgeText}>{g.status}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                        ))
                    )}
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 20 },
    contadorAdocoes: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 15, borderRadius: 10, marginBottom: 20, marginTop: 10 },
    contadorLabel: { fontSize: 16, fontWeight: "600" },
    contadorNumero: { fontSize: 20, fontWeight: "bold" },
    title: { fontSize: 26, fontWeight: "bold", marginBottom: 5 },
    subtitle: { fontSize: 14, marginBottom: 20 },
    filtroGroup: { marginBottom: 15 },
    label: { fontSize: 14, fontWeight: "bold", marginBottom: 5 },
    input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 15 },
    pillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 25 },
    pill: { borderWidth: 1.5, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16 },
    pillText: { fontWeight: "bold", fontSize: 14 },
    cadastroCard: { borderRadius: 12, padding: 20, marginBottom: 25, elevation: 3 },
    cadastroTitulo: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },
    listaGatos: { gap: 15 },
    estadoVazio: { alignItems: "center", paddingVertical: 40, gap: 10 },
    estadoVazioTexto: { fontSize: 15, textAlign: "center" },
    gatoCard: { flexDirection: "row", borderRadius: 12, overflow: "hidden", elevation: 3, minHeight: 140 },
    gatoImagemContainer: { width: 120, height: 140 },
    gatoImagem: { width: "100%", height: "100%" },
    gatoImagemPlaceholder: { flex: 1, alignItems: "center", justifyContent: "center" },
    gatoInfo: { flex: 1, padding: 15, justifyContent: "center" },
    gatoNome: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
    gatoDetalhe: { fontSize: 14, marginBottom: 2 },
    badge: { alignSelf: "flex-start", paddingVertical: 4, paddingHorizontal: 8, borderRadius: 12, marginTop: 8 },
    badgeText: { fontSize: 12, fontWeight: "bold", color: "#333" },
});
