# LawDesk - Design Document

## Visão Geral
Aplicativo móvel para advogados com foco em controle de prazos processuais, gerenciamento de audiências com notificações push, e agenda jurídica completa. Interface sóbria, profissional e eficiente.

## Paleta de Cores
- **Primary**: `#1A3A5C` (Azul Marinho Jurídico) — confiança, autoridade
- **Accent**: `#C9A84C` (Dourado) — prestígio, destaque
- **Background Light**: `#F7F8FA`
- **Background Dark**: `#0F1923`
- **Surface Light**: `#FFFFFF`
- **Surface Dark**: `#1A2535`
- **Foreground Light**: `#0F1923`
- **Foreground Dark**: `#E8EDF2`
- **Muted Light**: `#6B7A8D`
- **Muted Dark**: `#8A9BB0`
- **Border Light**: `#DDE3EC`
- **Border Dark**: `#2A3A50`
- **Success**: `#2E7D52`
- **Warning**: `#D97706`
- **Error**: `#C0392B`
- **Danger (prazo urgente)**: `#E74C3C`

## Telas do App

### 1. Dashboard (Home)
- Resumo do dia: audiências hoje, prazos vencendo
- Cards de contagem rápida: total de prazos ativos, audiências do mês
- Lista de próximos compromissos (próximos 7 dias)
- Botão de ação rápida para adicionar prazo ou audiência

### 2. Prazos
- Lista de prazos processuais com filtros (todos, urgentes, vencidos, concluídos)
- Card de prazo: número do processo, cliente, tipo, data de vencimento, status
- Indicador visual de urgência (verde/amarelo/vermelho baseado em dias restantes)
- Ação de marcar como concluído com swipe ou botão
- Botão FAB para adicionar novo prazo

### 3. Audiências
- Lista de audiências com filtros (hoje, semana, mês, todas)
- Card de audiência: processo, cliente, vara/juízo, data/hora, local, tipo
- Badge de status: agendada, realizada, cancelada
- Notificação push configurável (manhã do dia, 1h antes, etc.)
- Botão FAB para adicionar nova audiência

### 4. Agenda (Calendário)
- Visualização mensal com marcadores de dias com compromissos
- Ao tocar em um dia: lista de compromissos do dia (prazos + audiências)
- Navegação entre meses
- Legenda visual: azul = audiência, laranja = prazo

### 5. Formulário de Novo Prazo
- Número do processo
- Nome do cliente
- Tipo de prazo (contestação, recurso, manifestação, etc.)
- Data de vencimento (date picker)
- Observações
- Ativar notificação (toggle)

### 6. Formulário de Nova Audiência
- Número do processo
- Nome do cliente
- Tipo de audiência (instrução, conciliação, julgamento, etc.)
- Data e hora (date/time picker)
- Vara/Juízo
- Local/endereço
- Observações
- Configurar notificações (toggle + frequência)

## Fluxos Principais

### Fluxo de Prazo
Home → Prazos → Novo Prazo (FAB) → Preencher formulário → Salvar → Notificação agendada → Volta para lista

### Fluxo de Audiência
Home → Audiências → Nova Audiência (FAB) → Preencher formulário → Salvar → Notificações do dia agendadas → Volta para lista

### Fluxo de Agenda
Home → Agenda → Selecionar dia → Ver compromissos do dia → Tocar item → Detalhes

## Navegação (Tab Bar)
1. **Home** — house.fill / home
2. **Prazos** — calendar.badge.clock / timer
3. **Audiências** — person.2.fill / groups
4. **Agenda** — calendar / calendar-month

## Notificações Push para Audiências
- Notificação às 08:00 do dia da audiência: "Audiência hoje: [processo] às [hora]"
- Notificação 1 hora antes: "Audiência em 1 hora: [processo] — [local]"
- Notificação 30 minutos antes: "Audiência em 30 minutos: [processo]"
- Configurável por audiência

## Notificações para Prazos
- 7 dias antes: "Prazo em 7 dias: [processo]"
- 3 dias antes: "Prazo em 3 dias: [processo] — URGENTE"
- 1 dia antes: "Prazo amanhã: [processo] — CRÍTICO"
- No dia: "Prazo HOJE: [processo]"
