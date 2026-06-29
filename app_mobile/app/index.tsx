import { useRef, useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

// Importando os componentes da barra superior e da chuva de patinhas (easter egg)
// Usamos o alias "@/" para que o caminho seja sempre baseado na raiz do projeto
import { AppButton, Navbar, PawRain } from "@/components";
import { useTheme } from "@/contexts/ThemeContext";

// No celular, chamamos imagens locais usando o 'require'
// Com o alias "@/" não precisamos contar quantos "../" usar
const gatoImg = require("@/assets/images/gato.png");

export default function Home() {
    const router = useRouter();
    const { colors } = useTheme();

    // Easter egg: 3 toques na logo (dentro de 1.2s) chamam a chuva de patinhas 🐾
    const [chuvaDePatinhas, setChuvaDePatinhas] = useState(false);
    const toquesRef = useRef(0);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    function handleLogoPress() {
        toquesRef.current += 1;

        if (timerRef.current) clearTimeout(timerRef.current);

        if (toquesRef.current >= 3) {
            toquesRef.current = 0;
            setChuvaDePatinhas(true);
            return;
        }

        timerRef.current = setTimeout(() => {
            toquesRef.current = 0;
        }, 1200);
    }

    return (
        <View style={styles.screenWrapper}>
        <ScrollView style={[styles.home, { backgroundColor: colors.bege }]} showsVerticalScrollIndicator={false}>
            <Navbar onLogoPress={handleLogoPress} />

            <View style={styles.hero}>
                <View style={styles.heroTexto}>

                    <View style={[styles.heroTag, { backgroundColor: colors.begeEscuro }]}>
                        <Text style={[styles.tagText, { color: colors.subtexto }]}>☕ Aproveite um tempo pra dar e receber este carinho.</Text>
                    </View>

                    <Text style={[styles.title, { color: colors.marrom }]}>Um café quentinho e um gatinho pra chamar de seu</Text>

                    <Text style={[styles.paragraph, { color: colors.subtexto }]}>
                        Venha nos visitar, tomar um café delicioso e conhecer nossos felinos encantadores. Cada visita pode ser o começo de uma amizade para sempre.
                    </Text>

                    <View style={styles.heroBtns}>
                        <AppButton variant="cardapio" onPress={() => router.push("/cardapio")}>
                            Ver cardápio
                        </AppButton>

                        <AppButton variant="adocao" onPress={() => router.push("/adocao")}>
                            Adotar um gatinho
                        </AppButton>
                    </View>

                </View>

                <View style={[styles.heroCard, { backgroundColor: colors.branco }]}>
                    <Image
                        source={gatoImg}
                        style={styles.heroImagem}
                        resizeMode="cover" // Garante que a foto não fique esticada ou achatada
                    />
                    <Text style={[styles.cardTitle, { color: colors.marrom }]}>Sobre o Miauchiatto</Text>

                    {/* Veja o \n fazendo a quebra de linha aqui! */}
                    <Text style={[styles.cardParagraph, { color: colors.subtexto }]}>
                        Somos um café temático dedicado aos amantes de gatos.{"\n"}
                        Felinos disponíveis para adoção aguardam um lar cheio de amor.
                    </Text>
                </View>
            </View>
        </ScrollView>

        <PawRain visible={chuvaDePatinhas} onFinish={() => setChuvaDePatinhas(false)} />
        </View>
    );
}

const styles = StyleSheet.create({
    screenWrapper: {
        flex: 1,
    },
    home: {
        flex: 1,
    },
    hero: {
        padding: 20,
    },
    heroTexto: {
        marginBottom: 30,
    },
    heroTag: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        alignSelf: "flex-start",
        marginBottom: 15,
    },
    tagText: {
        fontSize: 13,
        fontWeight: "600",
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        marginBottom: 15,
        lineHeight: 34,
    },
    paragraph: {
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 25,
    },
    heroBtns: {
        gap: 15, // Espaço entre os botões
    },
    heroCard: {
        borderRadius: 15,
        padding: 15,
        elevation: 4, // Sombra para o card saltar na tela
        marginBottom: 20,
    },
    heroImagem: {
        width: "100%",
        height: 200,
        borderRadius: 10,
        marginBottom: 15,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 10,
    },
    cardParagraph: {
        fontSize: 15,
        lineHeight: 22,
    },
});
