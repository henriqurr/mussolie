type Tone = 'neutral' | 'success' | 'warning' | 'danger';

export const ORDER_STATUS: Record<string, { label: string; tone: Tone }> = {
  pending: { label: 'Aguardando pagamento', tone: 'warning' },
  paid: { label: 'Pago', tone: 'success' },
  declined: { label: 'Recusado', tone: 'danger' },
  shipped: { label: 'Enviado', tone: 'neutral' },
  delivered: { label: 'Entregue', tone: 'success' },
  cancelled: { label: 'Cancelado', tone: 'danger' },
};

export const APPOINTMENT_STATUS: Record<string, { label: string; tone: Tone }> =
  {
    new: { label: 'Novo', tone: 'warning' },
    confirmed: { label: 'Confirmado', tone: 'success' },
    completed: { label: 'Concluído', tone: 'neutral' },
    cancelled: { label: 'Cancelado', tone: 'danger' },
  };

export const toOptions = (map: Record<string, { label: string }>) =>
  Object.entries(map).map(([value, { label }]) => ({ value, label }));
