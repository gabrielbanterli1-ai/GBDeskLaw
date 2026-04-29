import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Audiencia, Prazo } from './types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('lawdesk-audiencias', {
      name: 'Audiências',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#1A3A5C',
      description: 'Notificações de audiências jurídicas',
    });
    await Notifications.setNotificationChannelAsync('lawdesk-prazos', {
      name: 'Prazos Processuais',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#C9A84C',
      description: 'Notificações de prazos processuais',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleAudienciaNotifications(audiencia: Audiencia): Promise<string[]> {
  const ids: string[] = [];
  const dataHora = new Date(audiencia.dataHora);
  const agora = new Date();

  // Notificação às 08:00 do dia da audiência
  const manha = new Date(dataHora);
  manha.setHours(8, 0, 0, 0);
  if (manha > agora) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚖️ Audiência hoje',
        body: `${audiencia.nomeCliente} — ${audiencia.tipo} às ${dataHora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
        data: { type: 'audiencia', id: audiencia.id },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: manha,
        channelId: 'lawdesk-audiencias',
      },
    });
    ids.push(id);
  }

  // Notificação 1 hora antes
  const umaHoraAntes = new Date(dataHora.getTime() - 60 * 60 * 1000);
  if (umaHoraAntes > agora) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚖️ Audiência em 1 hora',
        body: `${audiencia.nomeCliente} — ${audiencia.varaJuizo}${audiencia.local ? ` | ${audiencia.local}` : ''}`,
        data: { type: 'audiencia', id: audiencia.id },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: umaHoraAntes,
        channelId: 'lawdesk-audiencias',
      },
    });
    ids.push(id);
  }

  // Notificação 30 minutos antes
  const trintaMinAntes = new Date(dataHora.getTime() - 30 * 60 * 1000);
  if (trintaMinAntes > agora) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚖️ Audiência em 30 minutos',
        body: `${audiencia.nomeCliente} — Proc. ${audiencia.numeroProcesso}`,
        data: { type: 'audiencia', id: audiencia.id },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: trintaMinAntes,
        channelId: 'lawdesk-audiencias',
      },
    });
    ids.push(id);
  }

  return ids;
}

export async function schedulePrazoNotifications(prazo: Prazo): Promise<string[]> {
  const ids: string[] = [];
  const vencimento = new Date(prazo.dataVencimento);
  vencimento.setHours(8, 0, 0, 0);
  const agora = new Date();

  const alertas = [
    { dias: 7, titulo: '📋 Prazo em 7 dias', urgencia: '' },
    { dias: 3, titulo: '⚠️ Prazo em 3 dias — URGENTE', urgencia: 'URGENTE' },
    { dias: 1, titulo: '🚨 Prazo amanhã — CRÍTICO', urgencia: 'CRÍTICO' },
    { dias: 0, titulo: '🚨 Prazo HOJE', urgencia: 'HOJE' },
  ];

  for (const alerta of alertas) {
    const dataNotif = new Date(vencimento.getTime() - alerta.dias * 24 * 60 * 60 * 1000);
    if (dataNotif > agora) {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: alerta.titulo,
          body: `${prazo.nomeCliente} — ${prazo.tipo} | Proc. ${prazo.numeroProcesso}`,
          data: { type: 'prazo', id: prazo.id },
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: dataNotif,
          channelId: 'lawdesk-prazos',
        },
      });
      ids.push(id);
    }
  }

  return ids;
}

export async function cancelNotifications(ids: string[]): Promise<void> {
  for (const id of ids) {
    await Notifications.cancelScheduledNotificationAsync(id);
  }
}
