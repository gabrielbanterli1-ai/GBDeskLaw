import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useState, useMemo } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppContext } from "@/lib/AppContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { formatDate, formatTime, formatMonthYear, getDaysInMonth, getFirstDayOfMonth, isMesmoDia } from "@/lib/dateUtils";

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function AgendaScreen() {
  const colors = useColors();
  const { prazos, audiencias, loading } = useAppContext();
  const hoje = new Date();
  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth());
  const [diaSelecionado, setDiaSelecionado] = useState<number | null>(hoje.getDate());

  const diasNoMes = getDaysInMonth(ano, mes);
  const primeiroDia = getFirstDayOfMonth(ano, mes);

  const diasComEventos = useMemo(() => {
    const set = new Set<number>();
    prazos.filter(p => p.status === 'ativo').forEach(p => {
      const d = new Date(p.dataVencimento);
      if (d.getFullYear() === ano && d.getMonth() === mes) set.add(d.getDate());
    });
    audiencias.filter(a => a.status === 'agendada').forEach(a => {
      const d = new Date(a.dataHora);
      if (d.getFullYear() === ano && d.getMonth() === mes) set.add(d.getDate());
    });
    return set;
  }, [prazos, audiencias, ano, mes]);

  const eventosDoDia = useMemo(() => {
    if (!diaSelecionado) return { prazos: [], audiencias: [] };
    const prazosdia = prazos.filter(p => isMesmoDia(p.dataVencimento, ano, mes, diaSelecionado) && p.status === 'ativo');
    const audienciasdia = audiencias.filter(a => isMesmoDia(a.dataHora, ano, mes, diaSelecionado) && a.status === 'agendada');
    return { prazos: prazosdia, audiencias: audienciasdia.sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime()) };
  }, [prazos, audiencias, ano, mes, diaSelecionado]);

  const navegarMes = (dir: number) => {
    let novoMes = mes + dir;
    let novoAno = ano;
    if (novoMes < 0) { novoMes = 11; novoAno--; }
    if (novoMes > 11) { novoMes = 0; novoAno++; }
    setMes(novoMes);
    setAno(novoAno);
    setDiaSelecionado(null);
  };

  const isHojeCheck = (dia: number) => dia === hoje.getDate() && mes === hoje.getMonth() && ano === hoje.getFullYear();

  const cells: (number | null)[] = [];
  for (let i = 0; i < primeiroDia; i++) cells.push(null);
  for (let i = 1; i <= diasNoMes; i++) cells.push(i);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }}>
        {/* Header */}
        <View style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#FFFFFF', marginBottom: 16 }}>Agenda</Text>

          {/* Navegação de mês */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Pressable onPress={() => navegarMes(-1)} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1, padding: 8 }]}>
              <IconSymbol name="chevron.left" size={20} color="#FFFFFF" />
            </Pressable>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#FFFFFF', textTransform: 'capitalize' }}>
              {formatMonthYear(ano, mes)}
            </Text>
            <Pressable onPress={() => navegarMes(1)} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1, padding: 8 }]}>
              <IconSymbol name="chevron.right" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          {/* Dias da semana */}
          <View style={{ flexDirection: 'row', marginBottom: 8 }}>
            {DIAS_SEMANA.map(d => (
              <View key={d} style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: colors.muted }}>{d}</Text>
              </View>
            ))}
          </View>

          {/* Grade do calendário */}
          {Array.from({ length: cells.length / 7 }, (_, row) => (
            <View key={row} style={{ flexDirection: 'row', marginBottom: 4 }}>
              {cells.slice(row * 7, row * 7 + 7).map((dia, col) => {
                const isSelected = dia !== null && dia === diaSelecionado;
                const isToday = dia !== null && isHojeCheck(dia);
                const hasEvent = dia !== null && diasComEventos.has(dia);

                return (
                  <Pressable
                    key={col}
                    onPress={() => dia && setDiaSelecionado(dia)}
                    style={({ pressed }) => [{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, opacity: pressed ? 0.7 : 1 }]}
                  >
                    <View style={{
                      width: 36, height: 36,
                      borderRadius: 18,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isSelected ? colors.primary : isToday ? colors.primary + '20' : 'transparent',
                    }}>
                      {dia ? (
                        <Text style={{
                          fontSize: 14,
                          fontWeight: isToday || isSelected ? '700' : '400',
                          color: isSelected ? '#FFFFFF' : isToday ? colors.primary : colors.foreground,
                        }}>
                          {dia}
                        </Text>
                      ) : null}
                    </View>
                    {hasEvent && !isSelected && (
                      <View style={{ flexDirection: 'row', gap: 2, marginTop: 2 }}>
                        {prazos.some(p => isMesmoDia(p.dataVencimento, ano, mes, dia!) && p.status === 'ativo') && (
                          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: colors.warning }} />
                        )}
                        {audiencias.some(a => isMesmoDia(a.dataHora, ano, mes, dia!) && a.status === 'agendada') && (
                          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: colors.accent }} />
                        )}
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          ))}

          {/* Legenda */}
          <View style={{ flexDirection: 'row', gap: 16, marginTop: 12, marginBottom: 20, justifyContent: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent }} />
              <Text style={{ fontSize: 12, color: colors.muted }}>Audiência</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.warning }} />
              <Text style={{ fontSize: 12, color: colors.muted }}>Prazo</Text>
            </View>
          </View>

          {/* Eventos do dia selecionado */}
          {diaSelecionado && (
            <View>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground, marginBottom: 12 }}>
                {diaSelecionado}/{(mes + 1).toString().padStart(2, '0')}/{ano}
              </Text>

              {eventosDoDia.audiencias.length === 0 && eventosDoDia.prazos.length === 0 ? (
                <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.border }}>
                  <Text style={{ fontSize: 14, color: colors.muted }}>Nenhum compromisso neste dia</Text>
                </View>
              ) : null}

              {eventosDoDia.audiencias.map(a => (
                <Pressable
                  key={a.id}
                  onPress={() => router.push({ pathname: '/audiencias/[id]', params: { id: a.id } })}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 4, borderLeftColor: colors.accent }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <View style={{ backgroundColor: colors.accent + '20', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                            <Text style={{ fontSize: 11, color: colors.accent, fontWeight: '700' }}>AUDIÊNCIA</Text>
                          </View>
                        </View>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }} numberOfLines={1}>{a.nomeCliente}</Text>
                        <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{a.varaJuizo}</Text>
                        <Text style={{ fontSize: 12, color: colors.muted }}>{a.tipo}</Text>
                      </View>
                      <Text style={{ fontSize: 16, fontWeight: '800', color: colors.primary }}>{formatTime(a.dataHora)}</Text>
                    </View>
                  </View>
                </Pressable>
              ))}

              {eventosDoDia.prazos.map(p => (
                <Pressable
                  key={p.id}
                  onPress={() => router.push({ pathname: '/prazos/[id]', params: { id: p.id } })}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 4, borderLeftColor: colors.warning }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <View style={{ backgroundColor: colors.warning + '20', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                        <Text style={{ fontSize: 11, color: colors.warning, fontWeight: '700' }}>PRAZO</Text>
                      </View>
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }} numberOfLines={1}>{p.nomeCliente}</Text>
                    <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Proc. {p.numeroProcesso}</Text>
                    <Text style={{ fontSize: 12, color: colors.muted }}>{p.tipo}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
