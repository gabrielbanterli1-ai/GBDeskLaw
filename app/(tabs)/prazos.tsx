import { View, Text, FlatList, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useState, useMemo } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppContext } from "@/lib/AppContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { formatDate, diasRestantes, urgencyColor, urgencyLabel } from "@/lib/dateUtils";
import { Prazo } from "@/lib/types";
import * as store from "@/lib/store";
import * as Haptics from "expo-haptics";

type Filtro = 'todos' | 'urgentes' | 'vencidos' | 'concluidos';

function PrazoItem({ prazo, onRefresh }: { prazo: Prazo; onRefresh: () => void }) {
  const colors = useColors();
  const dias = diasRestantes(prazo.dataVencimento);
  const urgency = urgencyColor(dias);
  const urgencyColors = { success: colors.success, warning: colors.warning, error: colors.error };
  const urgColor = prazo.status === 'concluido' ? colors.success : urgencyColors[urgency];

  const handleComplete = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await store.updatePrazo(prazo.id, { status: prazo.status === 'concluido' ? 'ativo' : 'concluido' });
    onRefresh();
  };

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/prazos/[id]', params: { id: prazo.id } })}
      style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={{
        backgroundColor: colors.surface,
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: colors.border,
        borderLeftWidth: 4,
        borderLeftColor: urgColor,
        opacity: prazo.status === 'concluido' ? 0.65 : 1,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Pressable onPress={handleComplete} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
            <IconSymbol
              name={prazo.status === 'concluido' ? "checkmark.circle.fill" : "checkmark.circle"}
              size={26}
              color={prazo.status === 'concluido' ? colors.success : colors.muted}
            />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, textDecorationLine: prazo.status === 'concluido' ? 'line-through' : 'none' }} numberOfLines={1}>
              {prazo.nomeCliente}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }} numberOfLines={1}>
              Proc. {prazo.numeroProcesso}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
              <View style={{ backgroundColor: colors.primary + '15', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, color: colors.primary, fontWeight: '600' }}>{prazo.tipo}</Text>
              </View>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: prazo.status === 'concluido' ? colors.success : urgColor }}>
              {prazo.status === 'concluido' ? 'Concluído' : urgencyLabel(dias)}
            </Text>
            <Text style={{ fontSize: 11, color: colors.muted }}>{formatDate(prazo.dataVencimento)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function PrazosScreen() {
  const colors = useColors();
  const { prazos, loading, refreshPrazos } = useAppContext();
  const [filtro, setFiltro] = useState<Filtro>('todos');

  const filtros: { key: Filtro; label: string }[] = [
    { key: 'todos', label: 'Todos' },
    { key: 'urgentes', label: 'Urgentes' },
    { key: 'vencidos', label: 'Vencidos' },
    { key: 'concluidos', label: 'Concluídos' },
  ];

  const prazosFiltrados = useMemo(() => {
    let lista = [...prazos];
    if (filtro === 'urgentes') lista = lista.filter(p => p.status === 'ativo' && diasRestantes(p.dataVencimento) <= 7 && diasRestantes(p.dataVencimento) >= 0);
    else if (filtro === 'vencidos') lista = lista.filter(p => p.status === 'ativo' && diasRestantes(p.dataVencimento) < 0);
    else if (filtro === 'concluidos') lista = lista.filter(p => p.status === 'concluido');
    else lista = lista.filter(p => p.status !== 'concluido');
    return lista.sort((a, b) => new Date(a.dataVencimento).getTime() - new Date(b.dataVencimento).getTime());
  }, [prazos, filtro]);

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#FFFFFF' }}>Prazos</Text>
          <Pressable
            onPress={() => router.push('/prazos/novo')}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, backgroundColor: colors.accent, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
          >
            <IconSymbol name="plus" size={16} color="#FFFFFF" />
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF' }}>Novo</Text>
          </Pressable>
        </View>
      </View>

      {/* Filtros */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, gap: 8, backgroundColor: colors.background }}>
        {filtros.map(f => (
          <Pressable
            key={f.key}
            onPress={() => setFiltro(f.key)}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={{
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderRadius: 20,
              backgroundColor: filtro === f.key ? colors.primary : colors.surface,
              borderWidth: 1,
              borderColor: filtro === f.key ? colors.primary : colors.border,
            }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: filtro === f.key ? '#FFFFFF' : colors.muted }}>
                {f.label}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={prazosFiltrados}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <PrazoItem prazo={item} onRefresh={refreshPrazos} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 60 }}>
              <IconSymbol name="calendar.badge.clock" size={48} color={colors.muted} />
              <Text style={{ fontSize: 16, color: colors.muted, marginTop: 12, fontWeight: '600' }}>Nenhum prazo encontrado</Text>
              <Pressable
                onPress={() => router.push('/prazos/novo')}
                style={({ pressed }) => [{ marginTop: 16, opacity: pressed ? 0.7 : 1, backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10 }]}
              >
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>+ Adicionar Prazo</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </ScreenContainer>
  );
}
