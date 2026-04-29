import { ScrollView, Text, View, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useMemo } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppContext } from "@/lib/AppContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { formatDate, formatDateTime, formatTime, diasRestantes, urgencyColor, urgencyLabel, isHoje } from "@/lib/dateUtils";
import { Prazo, Audiencia } from "@/lib/types";

function StatCard({ label, value, color, icon, onPress }: { label: string; value: number; color: string; icon: any; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1, flex: 1 }]}
    >
      <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border, alignItems: 'center', gap: 8 }}>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: color + '20', alignItems: 'center', justifyContent: 'center' }}>
          <IconSymbol name={icon} size={22} color={color} />
        </View>
        <Text style={{ fontSize: 28, fontWeight: '700', color: color }}>{value}</Text>
        <Text style={{ fontSize: 12, color: colors.muted, textAlign: 'center', fontWeight: '500' }}>{label}</Text>
      </View>
    </Pressable>
  );
}

function PrazoCard({ prazo }: { prazo: Prazo }) {
  const colors = useColors();
  const dias = diasRestantes(prazo.dataVencimento);
  const urgency = urgencyColor(dias);
  const urgencyColors = { success: colors.success, warning: colors.warning, error: colors.error };
  const urgColor = urgencyColors[urgency];

  return (
    <Pressable
      onPress={() => router.push(`/prazos/${prazo.id}`)}
      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
    >
      <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 4, borderLeftColor: urgColor, marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.foreground, marginBottom: 2 }} numberOfLines={1}>{prazo.nomeCliente}</Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }} numberOfLines={1}>Proc. {prazo.numeroProcesso}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ backgroundColor: colors.primary + '15', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, color: colors.primary, fontWeight: '600' }}>{prazo.tipo}</Text>
              </View>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: urgColor }}>{urgencyLabel(dias)}</Text>
            <Text style={{ fontSize: 11, color: colors.muted }}>{formatDate(prazo.dataVencimento)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function AudienciaCard({ audiencia }: { audiencia: Audiencia }) {
  const colors = useColors();
  const hoje = isHoje(audiencia.dataHora);

  return (
    <Pressable
      onPress={() => router.push(`/audiencias/${audiencia.id}`)}
      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
    >
      <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 4, borderLeftColor: colors.accent, marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.foreground, marginBottom: 2 }} numberOfLines={1}>{audiencia.nomeCliente}</Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }} numberOfLines={1}>{audiencia.varaJuizo}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ backgroundColor: colors.accent + '20', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, color: colors.accent, fontWeight: '600' }}>{audiencia.tipo}</Text>
              </View>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            {hoje && (
              <View style={{ backgroundColor: colors.error + '20', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, color: colors.error, fontWeight: '700' }}>HOJE</Text>
              </View>
            )}
            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary }}>{formatTime(audiencia.dataHora)}</Text>
            <Text style={{ fontSize: 11, color: colors.muted }}>{formatDate(audiencia.dataHora)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const { prazos, audiencias, loading } = useAppContext();

  const stats = useMemo(() => {
    const hoje = new Date();
    const prazosAtivos = prazos.filter(p => p.status === 'ativo');
    const prazosUrgentes = prazosAtivos.filter(p => diasRestantes(p.dataVencimento) <= 3);
    const audienciasHoje = audiencias.filter(a => a.status === 'agendada' && isHoje(a.dataHora));
    const audienciasMes = audiencias.filter(a => {
      const d = new Date(a.dataHora);
      return a.status === 'agendada' && d.getMonth() === hoje.getMonth() && d.getFullYear() === hoje.getFullYear();
    });
    return { prazosAtivos: prazosAtivos.length, prazosUrgentes: prazosUrgentes.length, audienciasHoje: audienciasHoje.length, audienciasMes: audienciasMes.length };
  }, [prazos, audiencias]);

  const proximosPrazos = useMemo(() =>
    prazos
      .filter(p => p.status === 'ativo')
      .sort((a, b) => new Date(a.dataVencimento).getTime() - new Date(b.dataVencimento).getTime())
      .slice(0, 5),
    [prazos]
  );

  const proximasAudiencias = useMemo(() =>
    audiencias
      .filter(a => a.status === 'agendada' && new Date(a.dataHora) >= new Date())
      .sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime())
      .slice(0, 5),
    [audiencias]
  );

  const hoje = new Date();
  const dataHoje = hoje.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });

  if (loading) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Header */}
        <View style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 28 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.5 }}>GBDeskLaw</Text>
              <Text style={{ fontSize: 13, color: '#FFFFFF99', marginTop: 2, textTransform: 'capitalize' }}>{dataHoje}</Text>
            </View>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent + '30', alignItems: 'center', justifyContent: 'center' }}>
              <IconSymbol name="scale.3d" size={22} color={colors.accent} />
            </View>
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, marginTop: -14 }}>
          {/* Stats Cards */}
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
            <StatCard label="Prazos Ativos" value={stats.prazosAtivos} color={colors.primary} icon="calendar.badge.clock" onPress={() => router.push('/(tabs)/prazos')} />
            <StatCard label="Urgentes" value={stats.prazosUrgentes} color={colors.error} icon="exclamationmark.triangle.fill" onPress={() => router.push('/(tabs)/prazos')} />
            <StatCard label="Audiências Hoje" value={stats.audienciasHoje} color={colors.accent} icon="person.2.fill" onPress={() => router.push('/(tabs)/audiencias')} />
          </View>

          {/* Próximas Audiências */}
          <View style={{ marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>Próximas Audiências</Text>
              <Pressable onPress={() => router.push('/(tabs)/audiencias')} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
                <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>Ver todas</Text>
              </Pressable>
            </View>
            {proximasAudiencias.length === 0 ? (
              <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.border }}>
                <IconSymbol name="calendar" size={32} color={colors.muted} />
                <Text style={{ fontSize: 14, color: colors.muted, marginTop: 8, textAlign: 'center' }}>Nenhuma audiência agendada</Text>
                <Pressable onPress={() => router.push('/audiencias/nova')} style={({ pressed }) => [{ marginTop: 12, opacity: pressed ? 0.7 : 1 }]}>
                  <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>+ Adicionar audiência</Text>
                </Pressable>
              </View>
            ) : (
              proximasAudiencias.map(a => <AudienciaCard key={a.id} audiencia={a} />)
            )}
          </View>

          {/* Próximos Prazos */}
          <View style={{ marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>Prazos Próximos</Text>
              <Pressable onPress={() => router.push('/(tabs)/prazos')} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
                <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>Ver todos</Text>
              </Pressable>
            </View>
            {proximosPrazos.length === 0 ? (
              <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.border }}>
                <IconSymbol name="calendar.badge.clock" size={32} color={colors.muted} />
                <Text style={{ fontSize: 14, color: colors.muted, marginTop: 8, textAlign: 'center' }}>Nenhum prazo ativo</Text>
                <Pressable onPress={() => router.push('/prazos/novo')} style={({ pressed }) => [{ marginTop: 12, opacity: pressed ? 0.7 : 1 }]}>
                  <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>+ Adicionar prazo</Text>
                </Pressable>
              </View>
            ) : (
              proximosPrazos.map(p => <PrazoCard key={p.id} prazo={p} />)
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
