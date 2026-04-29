# 📱 Guia Completo: Instalar GBDeskLaw no iPhone via Xcode

Este guia mostra como compilar e instalar o app no seu iPhone **gratuitamente** usando Xcode.

## ✅ Pré-requisitos

- **Mac** (com macOS 12.0+)
- **Xcode** (gratuito na App Store)
- **iPhone** conectado via USB
- **Conta Apple** (gratuita)

---

## 📥 Passo 1: Instalar Xcode

1. Abra a **App Store** no seu Mac
2. Procure por **"Xcode"**
3. Clique em **"Get"** (gratuito)
4. Aguarde a instalação (~15GB)
5. Após instalar, abra o Xcode uma vez para aceitar os termos

---

## 💻 Passo 2: Clonar o Repositório

1. Abra o **Terminal** no Mac
2. Execute:

```bash
git clone https://github.com/gabrielbanterli1-ai/GBDeskLaw.git
cd GBDeskLaw
```

3. Instale as dependências:

```bash
npm install -g eas-cli
pnpm install
```

---

## 🔨 Passo 3: Preparar o Projeto para iOS

1. No Terminal, execute:

```bash
eas build --platform ios --local
```

2. Se pedir para criar uma conta Expo, crie em https://expo.dev (gratuito)

3. Aguarde a compilação (~10-15 minutos)

---

## 📱 Passo 4: Conectar o iPhone

1. **Conecte seu iPhone** ao Mac via USB
2. **Desbloqueie o iPhone**
3. Toque em **"Confiar"** quando aparecer o aviso
4. No Xcode, vá em **Xcode > Preferences > Accounts**
5. Clique em **"+"** e faça login com sua **Apple ID**

---

## 🔧 Passo 5: Abrir o Projeto no Xcode

1. No Terminal, execute:

```bash
open ios/GBDeskLaw.xcworkspace
```

2. Ou abra manualmente:
   - Finder → GBDeskLaw → ios → GBDeskLaw.xcworkspace

3. **Clique duas vezes** em `GBDeskLaw.xcworkspace`

---

## ⚙️ Passo 6: Configurar Assinatura

1. No Xcode, selecione o projeto **"GBDeskLaw"** na esquerda
2. Vá em **"Signing & Capabilities"**
3. Em **"Team"**, selecione sua conta Apple
4. Xcode vai gerar um certificado automaticamente

---

## 🚀 Passo 7: Compilar e Instalar

1. No topo do Xcode, selecione seu **iPhone** no dropdown (ao lado de "Run")
2. Clique no botão **"Play"** (ou pressione **Cmd + R**)
3. Xcode vai compilar o app (~5-10 minutos)
4. Após terminar, o app abrirá **automaticamente** no seu iPhone! 🎉

---

## ✨ Pronto!

O GBDeskLaw está instalado no seu iPhone! 

Você pode agora:
- ✅ Adicionar prazos
- ✅ Agendar audiências
- ✅ Receber notificações
- ✅ Usar a agenda mensal

---

## 🔄 Próximas Compilações

Para compilar novamente após fazer mudanças:

1. Abra o projeto no Xcode
2. Selecione seu iPhone
3. Pressione **Cmd + R** ou clique em **"Play"**

---

## ❓ Problemas Comuns

### "Xcode não encontra o projeto"
```bash
cd GBDeskLaw
pod install --repo-update
open ios/GBDeskLaw.xcworkspace
```

### "Erro de assinatura"
- Vá em **Signing & Capabilities**
- Verifique se a **Team** está selecionada
- Clique em **"Fix Issue"** se aparecer

### "iPhone não aparece no Xcode"
- Desconecte e reconecte o iPhone
- Reinicie o Xcode
- Verifique se o iPhone está desbloqueado

### "Build falha"
```bash
# Limpe o build
rm -rf ios/Pods
rm -rf ios/Podfile.lock
cd ios
pod install --repo-update
cd ..
```

---

## 📞 Suporte

Se encontrar problemas, abra uma **Issue** no repositório:
https://github.com/gabrielbanterli1-ai/GBDeskLaw/issues

---

**Desenvolvido com ❤️ para advogados que precisam de organização!**

Versão: 1.0.0 | Última atualização: Abril 2026
