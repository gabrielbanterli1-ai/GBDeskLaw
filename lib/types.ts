export type PrazoStatus = 'ativo' | 'concluido' | 'vencido';
export type AudienciaStatus = 'agendada' | 'realizada' | 'cancelada';

export type TipoPrazo =
  | 'contestação'
  | 'recurso'
  | 'manifestação'
  | 'impugnação'
  | 'contrarrazões'
  | 'embargos'
  | 'petição'
  | 'outro';

export type TipoAudiencia =
  | 'instrução e julgamento'
  | 'conciliação'
  | 'mediação'
  | 'julgamento'
  | 'depoimento pessoal'
  | 'oitiva de testemunha'
  | 'outro';

export interface Prazo {
  id: string;
  numeroProcesso: string;
  nomeCliente: string;
  tipo: TipoPrazo | string;
  dataVencimento: string; // ISO date string
  observacoes?: string;
  status: PrazoStatus;
  notificacaoAtiva: boolean;
  criadoEm: string;
}

export interface Audiencia {
  id: string;
  numeroProcesso: string;
  nomeCliente: string;
  tipo: TipoAudiencia | string;
  dataHora: string; // ISO datetime string
  varaJuizo: string;
  local?: string;
  observacoes?: string;
  status: AudienciaStatus;
  notificacaoAtiva: boolean;
  notificacaoIds?: string[];
  criadoEm: string;
}
