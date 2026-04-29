import { View, Text, FlatList, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useState, useMemo } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppContext } from "@/lib/AppContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { formatDate, formatTime, isHoje } from "@/lib/dateUtils";
import { Audiencia } from "@/lib/types";

type Filtro = 'proximas' | 'hoje' | 'todas' | 'realizadas';

function AudienciaItem({ audiencia }: { audiencia: Audiencia }) {
  const colors = useColors();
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

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/audiencias/[id]', params: { id: audiencia.id } })}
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
        borderLeftColor: hoje ? colors.error : colors.accent,
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }} numberOfLines={1}>
              {audiencia.nomeCliente}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }} numberOfLines={1}>
              Proc. {audiencia.numeroProcesso}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }} numberOfLines={1}>
              {audiencia.varaJuizo}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
              <View style={{ backgroundColor: colors.accent + '20', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, color: colors.accent, fontWeight: '600' }}>{audiencia.tipo}</Text>
              </View>
              <View style={{ backgroundColor: statusColors[audiencia.status] + '20', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, color: statusColors[audiencia.status], fontWeight: '600' }}>{statusLabels[audiencia.status]}</Text>
              </View>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            {hoje && (
              <View style={{ backgroundColor: colors.error, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, color: '#FFFFFF', fontWeight: '700' }}>HOJE</Text>
              </View>
            )}
            <Text style={{ fontSize: 16, fontWeight: '800', color: colors.primary }}>{formatTime(audiencia.dataHora)}</Text>
            <Text style={{ fontSize: 11, color: colors.muted }}>{formatDate(audiencia.dataHora)}</Text>
          </View>
        </View>
        {audiencia.local ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
            <IconSymbol name="mappin" size={12} color={colors.muted} />
            <Text style={{ fontSize: 12, color: colors.muted }} numberOfLines={1}>{audiencia.local}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

export default function AudienciasScreen() {
  const colors = useColors();
  const { audiencias, loading } = useAppContext();
  const [filtro, setFiltro] = useState<Filtro>('proximas');

  const filtros: { key: Filtro; label: string }[] = [
    { key: 'proximas', label: 'Próximas' },
    { key: 'hoje', label: 'Hoje' },
    { key: 'todas', label: 'Todas' },
    { key: 'realizadas', label: 'Realizadas' },
  ];

  const audienciasFiltradas = useMemo(() => {
    const agora = new Date();
    let lista = [...audiencias];
    if (filtro === 'proximas') lista = lista.filter(a => a.status === 'agendada' && new Date(a.dataHora) >= agora);
    else if (filtro === 'hoje') lista = lista.filter(a => isHoje(a.dataHora));
    else if (filtro === 'realizadas') lista = lista.filter(a => a.status === 'realizada');
    return lista.sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime());
  }, [audiencias, filtro]);

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#FFFFFF' }}>Audiências</Text>
          <Pressable
            onPress={() => router.push('/audiencias/nova')}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, backgroundColor: colors.accent, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
          >
            <IconSymbol name="plus" size={16} color="#FFFFFF" />
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF' }}>Nova</Text>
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
          data={audienciasFiltradas}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <AudienciaItem audiencia={item} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 60 }}>
              <IconSymbol name="person.2.fill" size={48} color={colors.muted} />
              <Text style={{ fontSize: 16, color: colors.muted, marginTop: 12, fontWeight: '600' }}>Nenhuma audiência encontrada</Text>
              <Pressable
                onPress={() => router.push('/audiencias/nova')}
                style={({ pressed }) => [{ marginTop: 16, opacity: pressed ? 0.7 : 1, backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10 }]}
              >
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>+ Adicionar Audiência</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </ScreenContainer>
  );
}
