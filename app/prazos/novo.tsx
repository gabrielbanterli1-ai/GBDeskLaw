import { View, Text, TextInput, ScrollView, Pressable, Switch, Platform, Modal, FlatList } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppContext } from "@/lib/AppContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { generateId } from "@/lib/dateUtils";
import { addPrazo } from "@/lib/store";
import { schedulePrazoNotifications } from "@/lib/notifications";
import { Prazo, TipoPrazo } from "@/lib/types";
import * as Haptics from "expo-haptics";

const TIPOS_PRAZO: TipoPrazo[] = [
  'contestação', 'recurso', 'manifestação', 'impugnação',
  'contrarrazões', 'embargos', 'petição', 'outro',
];

function DatePickerModal({ visible, onClose, onSelect, value }: {
  visible: boolean;
  onClose: () => void;
  onSelect: (date: string) => void;
  value: string;
}) {
  const colors = useColors();
  const hoje = new Date();
  const [ano, setAno] = useState(value ? new Date(value + 'T00:00:00').getFullYear() : hoje.getFullYear());
  const [mes, setMes] = useState(value ? new Date(value + 'T00:00:00').getMonth() : hoje.getMonth());
  const [dia, setDia] = useState(value ? new Date(value + 'T00:00:00').getDate() : hoje.getDate());

  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const primeiroDia = new Date(ano, mes, 1).getDay();
  const DIAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  const navegarMes = (dir: number) => {
    let novoMes = mes + dir;
    let novoAno = ano;
    if (novoMes < 0) { novoMes = 11; novoAno--; }
    if (novoMes > 11) { novoMes = 0; novoAno++; }
    setMes(novoMes);
    setAno(novoAno);
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < primeiroDia; i++) cells.push(null);
  for (let i = 1; i <= diasNoMes; i++) cells.push(i);
  while (cells.length % 7 !== 0) cells.push(null);

  const confirmar = () => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    onSelect(`${ano}-${pad(mes + 1)}-${pad(dia)}`);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: '#00000080', justifyContent: 'center', alignItems: 'center' }} onPress={onClose}>
        <Pressable style={{ backgroundColor: colors.surface, borderRadius: 20, padding: 20, width: 320 }} onPress={() => {}}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Pressable onPress={() => navegarMes(-1)} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1, padding: 8 }]}>
              <IconSymbol name="chevron.left" size={20} color={colors.primary} />
            </Pressable>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>
              {MESES[mes]} {ano}
            </Text>
            <Pressable onPress={() => navegarMes(1)} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1, padding: 8 }]}>
              <IconSymbol name="chevron.right" size={20} color={colors.primary} />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', marginBottom: 8 }}>
            {DIAS_SEMANA.map((d, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: colors.muted }}>{d}</Text>
              </View>
            ))}
          </View>
          {Array.from({ length: cells.length / 7 }, (_, row) => (
            <View key={row} style={{ flexDirection: 'row', marginBottom: 4 }}>
              {cells.slice(row * 7, row * 7 + 7).map((d, col) => (
                <Pressable
                  key={col}
                  onPress={() => d && setDia(d)}
                  style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 4 }}
                >
                  <View style={{
                    width: 32, height: 32, borderRadius: 16,
                    alignItems: 'center', justifyContent: 'center',
                    backgroundColor: d === dia ? colors.primary : 'transparent',
                  }}>
                    {d ? <Text style={{ fontSize: 14, fontWeight: d === dia ? '700' : '400', color: d === dia ? '#FFFFFF' : colors.foreground }}>{d}</Text> : null}
                  </View>
                </Pressable>
              ))}
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <Pressable onPress={onClose} style={({ pressed }) => [{ flex: 1, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: 'center', opacity: pressed ? 0.7 : 1 }]}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: colors.muted }}>Cancelar</Text>
            </Pressable>
            <Pressable onPress={confirmar} style={({ pressed }) => [{ flex: 1, padding: 12, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', opacity: pressed ? 0.7 : 1 }]}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>Confirmar</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function NovoPrazoScreen() {
  const colors = useColors();
  const { refreshPrazos } = useAppContext();

  const [numeroProcesso, setNumeroProcesso] = useState('');
  const [nomeCliente, setNomeCliente] = useState('');
  const [tipo, setTipo] = useState<TipoPrazo | string>('contestação');
  const [dataVencimento, setDataVencimento] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [notificacaoAtiva, setNotificacaoAtiva] = useState(true);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTipoPicker, setShowTipoPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatDateDisplay = (iso: string) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!nomeCliente.trim()) errs.nomeCliente = 'Nome do cliente é obrigatório';
    if (!numeroProcesso.trim()) errs.numeroProcesso = 'Número do processo é obrigatório';
    if (!dataVencimento) errs.dataVencimento = 'Data de vencimento é obrigatória';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSalvar = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const prazo: Prazo = {
        id: generateId(),
        numeroProcesso: numeroProcesso.trim(),
        nomeCliente: nomeCliente.trim(),
        tipo,
        dataVencimento,
        observacoes: observacoes.trim(),
        status: 'ativo',
        notificacaoAtiva,
        criadoEm: new Date().toISOString(),
      };
      await addPrazo(prazo);
      if (notificacaoAtiva) {
        await schedulePrazoNotifications(prazo);
      }
      await refreshPrazos();
      router.back();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      <DatePickerModal
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onSelect={setDataVencimento}
        value={dataVencimento}
      />

      {/* Tipo Picker Modal */}
      <Modal visible={showTipoPicker} transparent animationType="slide" onRequestClose={() => setShowTipoPicker(false)}>
        <Pressable style={{ flex: 1, backgroundColor: '#00000060', justifyContent: 'flex-end' }} onPress={() => setShowTipoPicker(false)}>
          <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground, marginBottom: 16 }}>Tipo de Prazo</Text>
            {TIPOS_PRAZO.map(t => (
              <Pressable
                key={t}
                onPress={() => { setTipo(t); setShowTipoPicker(false); }}
                style={({ pressed }) => [{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: pressed ? 0.7 : 1 }]}
              >
                <Text style={{ fontSize: 15, color: colors.foreground, textTransform: 'capitalize' }}>{t}</Text>
                {tipo === t && <IconSymbol name="checkmark" size={18} color={colors.primary} />}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Header */}
      <View style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable onPress={() => router.back()} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
          <IconSymbol name="xmark" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={{ fontSize: 18, fontWeight: '700', color: '#FFFFFF', flex: 1 }}>Novo Prazo</Text>
        <Pressable
          onPress={handleSalvar}
          style={({ pressed }) => [{ opacity: pressed || saving ? 0.7 : 1, backgroundColor: colors.accent, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 8 }]}
        >
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>{saving ? 'Salvando...' : 'Salvar'}</Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 16 }}>
        {/* Nome do Cliente */}
        <View>
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 }}>CLIENTE *</Text>
          <TextInput
            value={nomeCliente}
            onChangeText={setNomeCliente}
            placeholder="Nome do cliente"
            placeholderTextColor={colors.muted}
            style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 14, fontSize: 15, color: colors.foreground, borderWidth: 1, borderColor: errors.nomeCliente ? colors.error : colors.border }}
          />
          {errors.nomeCliente && <Text style={{ fontSize: 12, color: colors.error, marginTop: 4 }}>{errors.nomeCliente}</Text>}
        </View>

        {/* Número do Processo */}
        <View>
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 }}>NÚMERO DO PROCESSO *</Text>
          <TextInput
            value={numeroProcesso}
            onChangeText={setNumeroProcesso}
            placeholder="0000000-00.0000.0.00.0000"
            placeholderTextColor={colors.muted}
            style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 14, fontSize: 15, color: colors.foreground, borderWidth: 1, borderColor: errors.numeroProcesso ? colors.error : colors.border }}
          />
          {errors.numeroProcesso && <Text style={{ fontSize: 12, color: colors.error, marginTop: 4 }}>{errors.numeroProcesso}</Text>}
        </View>

        {/* Tipo de Prazo */}
        <View>
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 }}>TIPO DE PRAZO</Text>
          <Pressable
            onPress={() => setShowTipoPicker(true)}
            style={({ pressed }) => [{ backgroundColor: colors.surface, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={{ fontSize: 15, color: colors.foreground, textTransform: 'capitalize' }}>{tipo}</Text>
            <IconSymbol name="chevron.right" size={16} color={colors.muted} />
          </Pressable>
        </View>

        {/* Data de Vencimento */}
        <View>
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 }}>DATA DE VENCIMENTO *</Text>
          <Pressable
            onPress={() => setShowDatePicker(true)}
            style={({ pressed }) => [{ backgroundColor: colors.surface, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: errors.dataVencimento ? colors.error : colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={{ fontSize: 15, color: dataVencimento ? colors.foreground : colors.muted }}>
              {dataVencimento ? formatDateDisplay(dataVencimento) : 'Selecionar data'}
            </Text>
            <IconSymbol name="calendar" size={18} color={colors.primary} />
          </Pressable>
          {errors.dataVencimento && <Text style={{ fontSize: 12, color: colors.error, marginTop: 4 }}>{errors.dataVencimento}</Text>}
        </View>

        {/* Observações */}
        <View>
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 }}>OBSERVAÇÕES</Text>
          <TextInput
            value={observacoes}
            onChangeText={setObservacoes}
            placeholder="Anotações sobre o prazo..."
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 14, fontSize: 15, color: colors.foreground, borderWidth: 1, borderColor: colors.border, minHeight: 100 }}
          />
        </View>

        {/* Notificações */}
        <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: colors.foreground }}>Notificações</Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Alertas em 7, 3, 1 dia e no vencimento</Text>
            </View>
            <Switch
              value={notificacaoAtiva}
              onValueChange={setNotificacaoAtiva}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={notificacaoAtiva ? '#FFFFFF' : colors.muted}
            />
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
