# Miauchiatto 🐾☕

Café temático com gatos para adoção. Projeto dividido em duas partes:

```
backend/      → API Flask (Python) — dados de gatos, produtos e login
app_mobile/   → App Expo/React Native (TypeScript) — a interface
```

O app mobile **não funciona sem o backend rodando** — ele é só a "vitrine"; todos os dados (gatos, produtos, login) vêm da API Flask.

---

## 1. Rodando o backend

```powershell
cd backend
pip install -r requirements.txt
python app.py
```

Por padrão ele sobe em `http://localhost:5000`. Na primeira execução, ele:
- cria o banco `database.db` (ou usa o que já vier na pasta, com os gatos/fotos já cadastrados)
- cria um usuário admin padrão: `admin@miaucafe.com` / senha `admin`

⚠️ **Segurança**: essa senha padrão (`admin`) é só para desenvolvimento/testes. Se for usar o app fora do seu computador (rede pública, deploy real, etc.), troque a senha do admin no banco antes — qualquer pessoa que descubra esse email/senha tem acesso total ao cadastro de gatos e produtos. O token de login agora expira em 7 dias (antes não expirava nunca).

Um arquivo `.env` já vem incluído na pasta `backend/` com uma `SECRET_KEY` gerada — sem isso, o login não funciona (o token JWT não pode ser gerado sem uma chave secreta configurada). Se você clonou isso do GitHub (onde o `.env` real não é versionado por segurança), copie `backend/.env.example` para `backend/.env` e gere sua própria chave:
```powershell
cd backend
copy .env.example .env
python -c "import secrets; print(secrets.token_hex(32))"
```
Cole o resultado no lugar de `SECRET_KEY=...` dentro do `.env`.

### Descobrindo seu IP local
Se for testar no celular (Expo Go) ou emulador, você vai precisar do IP da sua máquina na rede:
```powershell
ipconfig
```
Procure por "Endereço IPv4" (algo como `192.168.x.x`).

### Testando se a API está respondendo
Com o backend rodando, abra no navegador:
```
http://localhost:5000/gatos
```
Deve aparecer uma lista em JSON (`[]` se o banco estiver vazio, ou os gatos cadastrados).

---

## 2. Rodando o app mobile

Em **outro terminal**, com o backend já rodando:
```powershell
cd app_mobile
npm install
copy .env.example .env
```

Edite o `.env` criado com a URL certa do backend:
- **Navegador (web)**: `http://localhost:5000`
- **Emulador Android**: `http://10.0.2.2:5000`
- **Celular físico via Expo Go**: `http://<SEU-IP-DA-REDE>:5000` (o IP do passo acima)

Depois:
```powershell
npx expo start -c
```
Aperte `w` para abrir no navegador, `a` para emulador Android, ou escaneie o QR Code com o app Expo Go no celular (celular e PC precisam estar na mesma Wi-Fi).

---

## Resumo do fluxo de cada vez que for testar
1. Terminal 1: `cd backend && python app.py` (deixa rodando)
2. Terminal 2: `cd app_mobile && npx expo start -c` (deixa rodando)
3. Abre o app (navegador, emulador ou Expo Go)

---

## Subindo pro GitHub

Esse projeto já vem com `.gitignore` configurado pra não subir o que não deve (`.env`, `node_modules`, etc).

```powershell
cd miauchiatto          # a pasta raiz, onde está esse README
git init
git add .
git commit -m "Versão inicial do Miauchiatto"
```

Depois, crie um repositório vazio no GitHub (sem README, sem .gitignore — você já tem os seus) e rode os comandos que o próprio GitHub mostra na tela, algo como:
```powershell
git remote add origin https://github.com/SEU_USUARIO/miauchiatto.git
git branch -M main
git push -u origin main
```

### Conferir antes de subir
Rode isso pra ver exatamente o que vai ser enviado, **antes** do `git add .`:
```powershell
git status
```
Se aparecer `.env` ou `node_modules` na lista, o `.gitignore` não está sendo respeitado — confirme que o arquivo `.gitignore` está na pasta raiz (a mesma onde você rodou `git init`).

### Quem clonar o repo depois
Vai precisar criar os próprios arquivos de configuração (porque eles não vêm no Git):
```powershell
cd backend && copy .env.example .env   # e gerar uma SECRET_KEY (veja seção acima)
cd ../app_mobile && copy .env.example .env   # e ajustar a URL da API
```

