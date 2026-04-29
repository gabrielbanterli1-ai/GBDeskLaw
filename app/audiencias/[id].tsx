import { View, Text, ScrollView, Pressable, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppContext } from "@/lib/AppContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { formatDateTime, formatDate, formatTime, isHoje } from "@/lib/dateUtils";
import { deleteAudiencia, updateAudiencia } from "@/lib/store";
import { cancelNotifications } from "@/lib/notifications";
import * as Haptics from "expo-haptics";

export default function AudienciaDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { audiencias, refreshAudiencias } = useAppContext();

  const audiencia = useMemo(() => audiencias.find(a => a.id === id), [audiencias, id]);

  if (!audiencia) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.muted }}>Audiência não encontrada</Text>
          <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Text style={{ color: colors.primary }}>Voltar</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const hoje = isHoje(audiencia.dataHora);
  const statusColors: Record<string, string> = {
    agendada: colors.primary,
    realizada: colors.success,
    cancelada: colors.error,
  };
  const statusLabels: Record<string, string> = {
    agendada: 'Agendada',
    realizada: 'Realizada',
    cancelada: 'Cancelada',
  };

  const handleMarkRealizada = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateAudiencia(audiencia.id, { status: 'realizada' });
    if (audiencia.notificacaoIds?.length) {
      await cancelNotifications(audiencia.notificacaoIds);
    }
    await refreshAudiencias();
  };

  const handleMarkCancelada = async () => {
    Alert.alert(
      'Cancelar Audiência',
      'Deseja marcar esta audiência como cancelada?',
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Cancelar Audiência',
          style: 'destructive',
          onPress: async () => {
            await updateAudiencia(audiencia.id, { status: 'cancelada' });
            if (audiencia.notificacaoIds?.length) {
              await cancelNotifications(audiencia.notificacaoIds);
            }
            await refreshAudiencias();
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir Audiência',
      'Tem certeza que deseja excluir esta audiência?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            if (audiencia.notificacaoIds?.length) {
              await cancelNotifications(audiencia.notificacaoIds);
            }
            await deleteAudiencia(audiencia.id);
            await refreshAudiencias();
            router.back();
          },
        },
      ]
    );
  };

  const statusColor = statusColors[audiencia.status];

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable onPress={() => router.back()} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
          <IconSymbol name="arrow.left" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={{ fontSize: 18, fontWeight: '700', color: '#FFFFFF', flex: 1 }} numberOfLines={1}>Audiência</Text>
        <Pressable onPress={handleDelete} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1, padding: 4 }]}>
          <IconSymbol name="trash.fill" size={20} color="#FF6B6B" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, gap: 16 }}>
        {/* Status Banner */}
        <View style={{ backgroundColor: statusColor + '15', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: statusColor + '40', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: statusColor + '20', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 22 }}>⚖️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: statusColor }}>{statusLabels[audiencia.status]}</Text>
              {hoje && audiencia.status === 'agendada' && (
                <View style={{ backgroundColor: colors.error, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                  <Text style={{ fontSize: 11, color: '#FFFFFF', fontWeight: '700' }}>HOJE</Text>
                </View>
              )}
            </View>
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground, marginTop: 4 }}>{formatTime(audiencia.dataHora)}</Text>
            <Text style={{ fontSize: 13, color: colors.muted }}>{formatDate(audiencia.dataHora)}</Text>
          </View>
        </View>

        {/* Informações */}
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
          <InfoRow label="Cliente" value={audiencia.nomeCliente} />
          <InfoRow label="Processo" value={audiencia.numeroProcesso} />
          <InfoRow label="Tipo" value={audiencia.tipo} capitalize />
          <InfoRow label="Vara / Juízo" value={audiencia.varaJuizo} />
          {audiencia.local ? <InfoRow label="Local" value={audiencia.local} last /> : <InfoRow label="Data/Hora" value={formatDateTime(audiencia.dataHora)} last />}
        </View>

        {/* Observações */}
        {audiencia.observacoes ? (
          <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 }}>OBSERVAÇÕES</Text>
            <Text style={{ fontSize: 15, color: colors.foreground, lineHeight: 22 }}>{audiencia.observacoes}</Text>
          </View>
        ) : null}

        {/* Notificações */}
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <IconSymbol name={audiencia.notificacaoAtiva ? "bell.fill" : "bell.slash.fill"} size={20} color={audiencia.notificacaoAtiva ? colors.primary : colors.muted} />
            <View>
              <Text style={{ fontSize: 14, color: colors.foreground, fontWeight: '600' }}>
                {audiencia.notificacaoAtiva ? 'Notificações ativas' : 'Notificações desativadas'}
              </Text>
              {audiencia.notificacaoAtiva && (
                <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Às 8h, 1h antes e 30min antes</Text>
              )}
            </View>
          </View>
        </View>

        {/* Ações */}
        {audiencia.status === 'agendada' && (
          <View style={{ gap: 10 }}>
            <Pressable
              onPress={handleMarkRealizada}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, backgroundColor: colors.success, borderRadius: 14, padding: 16, alignItems: 'center' }]}
            >
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#FFFFFF' }}>✓ Marcar como Realizada</Text>
            </Pressable>
            <Pressable
              onPress={handleMarkCancelada}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, backgroundColor: colors.surface, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.error }]}
            >
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.error }}>Cancelar Audiência</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function InfoRow({ label, value, last, capitalize }: { label: string; value: string; last?: boolean; capitalize?: boolean }) {
  const colors = useColors();
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={{ fontSize: 13, color: colors.muted, fontWeight: '600' }}>{label}</Text>
      <Text style={{ fontSize: 14, color: colors.foreground, fontWeight: '500', textTransform: capitalize ? 'capitalize' : 'none', maxWidth: '60%', textAlign: 'right' }}>{value}</Text>
    </View>
  );
}
