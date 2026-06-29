import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BorderRadius, MiauchiattoFonts } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

import { AppButton } from './AppButton';
import { ThemeToggleButton } from './ThemeToggleButton';

export type NavbarProps = {
  /** Override opcional — padrão web recebia de App.jsx */
  darkMode?: boolean;
  setDarkMode?: (value: boolean) => void;
  /** Chamado a cada toque na logo. Usado pela Home para o easter egg da chuva de patinhas. */
  onLogoPress?: () => void;
};

type NavItem = {
  label: string;
  href: Href;
  adminOnly?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Cardápio', href: '/cardapio' },
  { label: 'Gatinhos', href: '/adocao' },
  { label: 'Contato', href: '/contato' },
  { label: 'Cadastrar produtos', href: '/cadastro-produto', adminOnly: true },
  { label: 'Cadastrar gatos', href: '/adocao', adminOnly: true },
];

export function Navbar({ darkMode, setDarkMode, onLogoPress }: NavbarProps) {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useTheme();
  const { usuario, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const activeDark = darkMode ?? isDark;

  function handleToggleTheme() {
    if (setDarkMode) {
      setDarkMode(!activeDark);
      return;
    }

    toggleTheme();
  }

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    router.replace('/');
  }

  function navigateTo(href: Href) {
    setMenuOpen(false);
    router.push(href);
  }

  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <>
      <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.marromClaro }]}>
        <View style={[styles.navbar, { backgroundColor: colors.marromClaro, borderBottomColor: colors.marromClaro }]}>
          <Pressable
            onPress={onLogoPress}
            disabled={!onLogoPress}
            hitSlop={8}
            style={styles.logoPressable}>
            <Text style={[styles.logo, { color: colors.marrom }]}>🐾 Miauchiatto 🐾</Text>
          </Pressable>

          <View style={styles.actions}>
            <Pressable
              onPress={() => setMenuOpen(true)}
              style={[styles.menuButton, { borderColor: colors.marromMeio, backgroundColor: colors.begeEscuro }]}>
              <Text style={[styles.menuButtonText, { color: colors.marromMeio }]}>Menu</Text>
            </Pressable>

            <ThemeToggleButton darkMode={activeDark} onToggle={handleToggleTheme} />

            {usuario ? (
              <AppButton variant="login-navbar" onPress={handleLogout}>
                Sair
              </AppButton>
            ) : (
              <AppButton variant="login-navbar" onPress={() => router.push('/login')}>
                Login
              </AppButton>
            )}
          </View>
        </View>
      </SafeAreaView>

      <Modal
        visible={menuOpen}
        animationType="slide"
        onRequestClose={() => setMenuOpen(false)}>
        <SafeAreaView style={[styles.menuModal, { backgroundColor: colors.bege }]}>
          <View style={styles.menuHeader}>
            <Text style={[styles.menuTitle, { color: colors.marrom }]}>Navegação</Text>
            <Pressable onPress={() => setMenuOpen(false)}>
              <Text style={[styles.closeButton, { color: colors.rosa }]}>Fechar</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.menuList}>
            {visibleItems.map((item) => (
              <Pressable
                key={item.label}
                onPress={() => navigateTo(item.href)}
                style={({ pressed }) => [
                  styles.menuItem,
                  {
                    backgroundColor: pressed ? colors.marromClaro : colors.begeEscuro,
                    borderColor: colors.marromMeio,
                  },
                ]}>
                <Text style={[styles.menuItemText, { color: colors.marromMeio }]}>{item.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    borderBottomWidth: 1,
  },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  logoPressable: {
    flex: 1,
    marginRight: 8,
  },
  logo: {
    fontFamily: MiauchiattoFonts.serif,
    fontSize: 20,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuButton: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  menuButtonText: {
    fontFamily: MiauchiattoFonts.sansBold,
    fontSize: 13,
  },
  menuModal: {
    flex: 1,
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  menuTitle: {
    fontFamily: MiauchiattoFonts.serif,
    fontSize: 24,
  },
  closeButton: {
    fontFamily: MiauchiattoFonts.sansBold,
    fontSize: 14,
  },
  menuList: {
    padding: 24,
    gap: 12,
  },
  menuItem: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  menuItemText: {
    fontFamily: MiauchiattoFonts.sansBold,
    fontSize: 14,
  },
});
