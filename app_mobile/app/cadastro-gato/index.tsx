import { Redirect } from 'expo-router';

/**
 * O cadastro de novos gatos agora fica embutido direto na página de Adoção.
 * Essa rota existe só por compatibilidade com links antigos.
 */
export default function CadastroGato() {
  return <Redirect href="/adocao" />;
}
