# 📱 GBDeskLaw - Gestor de Prazos e Audiências para Advogados

Aplicativo mobile completo para advogados gerenciarem prazos processuais, audiências e agenda com notificações push em tempo real.

## ✨ Funcionalidades

- **📊 Dashboard** - Resumo do dia com estatísticas de prazos e audiências
- **⏰ Controle de Prazos** - Gerenciar prazos processuais com notificações em 7d, 3d, 1d e no dia do vencimento
- **⚖️ Gerenciamento de Audiências** - Agendar audiências com notificações às 8h, 1h antes e 30min antes
- **📅 Agenda Mensal** - Calendário interativo com visualização de todos os compromissos
- **🔔 Notificações Push** - Alertas em tempo real para não perder prazos e audiências
- **💾 Persistência Local** - Dados salvos localmente no seu telefone
- **🎨 Design Profissional** - Interface intuitiva com tema jurídico azul marinho e dourado

## 📥 Como Instalar

### Opção 1: Download Direto do APK (Recomendado)

1. Vá para a aba **"Releases"** deste repositório
2. Baixe o arquivo `GBDeskLaw.apk`
3. Abra o arquivo no seu telefone Android
4. Se receber aviso de "fonte desconhecida", ative em **Configurações > Segurança > Fontes desconhecidas**
5. Toque em **"Instalar"** e pronto! 🎉

### Opção 2: Via Expo Go (Para Testes)

1. Baixe o **Expo Go** na Play Store
2. Escaneie o código QR fornecido
3. O app abrirá instantaneamente

## 🚀 Como Usar

### Adicionar um Prazo
1. Abra a aba **"Prazos"**
2. Toque no botão **"+ Adicionar"**
3. Preencha os dados (cliente, processo, tipo, data de vencimento)
4. Ative notificações se desejar
5. Toque em **"Salvar"**

### Adicionar uma Audiência
1. Abra a aba **"Audiências"**
2. Toque no botão **"+ Adicionar"**
3. Preencha os dados (cliente, processo, tipo, data/hora, vara/juízo)
4. Ative notificações se desejar
5. Toque em **"Salvar"**

### Visualizar Agenda
1. Abra a aba **"Agenda"**
2. Navegue pelos meses
3. Toque em um dia para ver os compromissos
4. Clique em um compromisso para ver detalhes

### Marcar como Concluído
1. Abra um prazo ou audiência
2. Toque no botão **"✓ Marcar como Concluído"**
3. O item será movido para histórico

## 📋 Requisitos

- **Android 7.0+** (API 24+)
- **Mínimo 50MB** de espaço disponível
- **Permissão de notificações** (solicitada ao primeiro uso)

## 🔧 Desenvolvimento

Se deseja contribuir ou modificar o código:

```bash
# Clone o repositório
git clone https://github.com/gabrielbanterli1-ai/GBDeskLaw.git
cd GBDeskLaw

# Instale as dependências
pnpm install

# Inicie o servidor de desenvolvimento
pnpm dev

# Gere um novo APK
eas build --platform android --local
```

## 📞 Suporte

Se encontrar problemas:
1. Verifique se o Android está atualizado
2. Limpe o cache do app em **Configurações > Apps > GBDeskLaw > Armazenamento > Limpar Cache**
3. Desinstale e reinstale o app
4. Abra uma **Issue** neste repositório

## 📄 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.

---

**Desenvolvido com ❤️ para advogados que precisam de organização e eficiência.**

Versão: 1.0.0 | Última atualização: Abril 2026
