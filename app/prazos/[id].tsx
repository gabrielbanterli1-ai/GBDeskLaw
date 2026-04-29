import { View, Text, ScrollView, Pressable, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppContext } from "@/lib/AppContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { formatDate, diasRestantes, urgencyColor, urgencyLabel } from "@/lib/dateUtils";
import { deletePrazo, updatePrazo } from "@/lib/store";
import * as Haptics from "expo-haptics";

export default function PrazoDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { prazos, refreshPrazos } = useAppContext();

  const prazo = useMemo(() => prazos.find(p => p.id === id), [prazos, id]);

  if (!prazo) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.muted }}>Prazo não encontrado</Text>
          <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Text style={{ color: colors.primary }}>Voltar</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const dias = diasRestantes(prazo.dataVencimento);
  const urgency = urgencyColor(dias);
  const urgencyColors = { success: colors.success, warning: colors.warning, error: colors.error };
  const urgColor = prazo.status === 'concluido' ? colors.success : urgencyColors[urgency];

  const handleToggleStatus = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updatePrazo(prazo.id, { status: prazo.status === 'concluido' ? 'ativo' : 'concluido' });
    await refreshPrazos();
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir Prazo',
      'Tem certeza que deseja excluir este prazo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await deletePrazo(prazo.id);
            await refreshPrazos();
            router.back();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable onPress={() => router.back()} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
          <IconSymbol name="arrow.left" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={{ fontSize: 18, fontWeight: '700', color: '#FFFFFF', flex: 1 }} numberOfLines={1}>Prazo</Text>
        <Pressable onPress={handleDelete} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1, padding: 4 }]}>
          <IconSymbol name="trash.fill" size={20} color="#FF6B6B" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, gap: 16 }}>
        {/* Status Banner */}
        <View style={{ backgroundColor: urgColor + '15', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: urgColor + '40', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconSymbol name={prazo.status === 'concluido' ? "checkmark.circle.fill" : "clock.fill"} size={28} color={urgColor} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: urgColor }}>
              {prazo.status === 'concluido' ? 'Prazo Concluído' : urgencyLabel(dias)}
            </Text>
            <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
              Vencimento: {formatDate(prazo.dataVencimento)}
            </Text>
          </View>
        </View>

        {/* Informações */}
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
          <InfoRow label="Cliente" value={prazo.nomeCliente} />
          <InfoRow label="Processo" value={prazo.numeroProcesso} />
          <InfoRow label="Tipo" value={prazo.tipo} capitalize />
          <InfoRow label="Vencimento" value={formatDate(prazo.dataVencimento)} last />
        </View>

        {/* Observações */}
        {prazo.observacoes ? (
          <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 }}>OBSERVAÇÕES</Text>
            <Text style={{ fontSize: 15, color: colors.foreground, lineHeight: 22 }}>{prazo.observacoes}</Text>
          </View>
        ) : null}

        {/* Notificações */}
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconSymbol name={prazo.notificacaoAtiva ? "bell.fill" : "bell.slash.fill"} size={20} color={prazo.notificacaoAtiva ? colors.primary : colors.muted} />
          <Text style={{ fontSize: 14, color: colors.foreground }}>
            {prazo.notificacaoAtiva ? 'Notificações ativas' : 'Notificações desativadas'}
          </Text>
        </View>

        {/* Ação */}
        <Pressable
          onPress={handleToggleStatus}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, backgroundColor: prazo.status === 'concluido' ? colors.surface : colors.success, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: prazo.status === 'concluido' ? colors.border : colors.success }]}
        >
          <Text style={{ fontSize: 16, fontWeight: '700', color: prazo.status === 'concluido' ? colors.foreground : '#FFFFFF' }}>
            {prazo.status === 'concluido' ? 'Reabrir Prazo' : '✓ Marcar como Concluído'}
          </Text>
        </Pressable>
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
