import { View, Text, ScrollView, StyleSheet } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons"; // Nosso pacote oficial de ícones

import { Navbar, BtnVoltar as Voltar } from "@/components";
import { useTheme } from "@/contexts/ThemeContext";

export default function Contato() {
    const { colors, isDark } = useTheme();

    // Em telas escuras, ícones com fundo claro fixo perdem contraste — usamos
    // uma versão "translúcida" da própria cor do ícone como fundo do círculo.
    function iconBg(hex: string) {
        return isDark ? `${hex}33` : `${hex}1A`;
    }

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.bege }]} showsVerticalScrollIndicator={false}>
            <Navbar />

            <View style={styles.content}>
                <Voltar />

                <Text style={[styles.title, { color: colors.marrom }]}>Fale Conosco</Text>
                <Text style={[styles.subtitle, { color: colors.subtexto }]}>
                    Entre em contato com o Miauchiatto pelos nossos canais oficiais.
                </Text>

                <View style={styles.contatoLista}>

                    {/* Cartão do WhatsApp */}
                    <View style={[styles.contatoCard, { backgroundColor: colors.branco }]}>
                        <View style={[styles.iconContainer, { backgroundColor: iconBg("#2E7D32") }]}>
                            <FontAwesome5 name="whatsapp" size={24} color="#2E7D32" />
                        </View>
                        <View style={styles.cardTexts}>
                            <Text style={[styles.cardTitle, { color: colors.marrom }]}>WhatsApp</Text>
                            <Text style={[styles.cardValue, { color: colors.subtexto }]}>(11) 99999-9999</Text>
                        </View>
                    </View>

                    {/* Cartão do Instagram */}
                    <View style={[styles.contatoCard, { backgroundColor: colors.branco }]}>
                        <View style={[styles.iconContainer, { backgroundColor: iconBg("#C2185B") }]}>
                            <FontAwesome5 name="instagram" size={24} color="#C2185B" />
                        </View>
                        <View style={styles.cardTexts}>
                            <Text style={[styles.cardTitle, { color: colors.marrom }]}>Instagram</Text>
                            <Text style={[styles.cardValue, { color: colors.subtexto }]}>@miauchiatto.cafe</Text>
                        </View>
                    </View>

                    {/* Cartão do Endereço */}
                    <View style={[styles.contatoCard, { backgroundColor: colors.branco }]}>
                        <View style={[styles.iconContainer, { backgroundColor: iconBg("#1976D2") }]}>
                            <FontAwesome5 name="map-marker-alt" size={24} color="#1976D2" />
                        </View>
                        <View style={styles.cardTexts}>
                            <Text style={[styles.cardTitle, { color: colors.marrom }]}>Endereço</Text>
                            <Text style={[styles.cardValue, { color: colors.subtexto }]}>Rua dos Gatinhos, 123 - São Paulo, SP</Text>
                        </View>
                    </View>

                    {/* Cartão do Email */}
                    <View style={[styles.contatoCard, { backgroundColor: colors.branco }]}>
                        <View style={[styles.iconContainer, { backgroundColor: colors.begeEscuro }]}>
                            <FontAwesome5 name="envelope" size={24} color={colors.marromMeio} />
                        </View>
                        <View style={styles.cardTexts}>
                            <Text style={[styles.cardTitle, { color: colors.marrom }]}>Email</Text>
                            <Text style={[styles.cardValue, { color: colors.subtexto }]}>contato@miauchiatto.com</Text>
                        </View>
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
    content: {
        padding: 20,
    },
    title: {
        fontSize: 26,
        fontWeight: "bold",
        marginBottom: 5,
        marginTop: 10,
    },
    subtitle: {
        fontSize: 14,
        marginBottom: 25,
        lineHeight: 20,
    },
    contatoLista: {
        gap: 15, // Espaçamento entre cada cartão
    },
    contatoCard: {
        borderRadius: 12,
        padding: 15,
        flexDirection: "row", // Coloca o ícone do lado do texto
        alignItems: "center",
        elevation: 2, // Sombra leve para o Android
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25, // Círculo perfeito
        alignItems: "center",
        justifyContent: "center",
        marginRight: 15,
    },
    cardTexts: {
        flex: 1,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 2,
    },
    cardValue: {
        fontSize: 14,
    },
});
