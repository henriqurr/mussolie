type Tone = 'neutral' | 'success' | 'warning' | 'danger';

export const ORDER_STATUS: Record<string, { label: string; tone: Tone }> = {
  pendente: { label: 'Aguardando pagamento', tone: 'warning' },
  pago: { label: 'Pago', tone: 'success' },
  recusado: { label: 'Recusado', tone: 'danger' },
  enviado: { label: 'Enviado', tone: 'neutral' },
  entregue: { label: 'Entregue', tone: 'success' },
  cancelado: { label: 'Cancelado', tone: 'danger' },
};

export const APPOINTMENT_STATUS: Record<string, { label: string; tone: Tone }> =
  {
    novo: { label: 'Novo', tone: 'warning' },
    confirmado: { label: 'Confirmado', tone: 'success' },
    concluido: { label: 'Concluído', tone: 'neutral' },
    cancelado: { label: 'Cancelado', tone: 'danger' },
  };

export const toOptions = (map: Record<string, { label: string }>) =>
  Object.entries(map).map(([value, { label }]) => ({ value, label }));
