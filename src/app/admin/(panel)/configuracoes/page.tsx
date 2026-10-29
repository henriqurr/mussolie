import {
  SettingsForm,
  type SettingsField,
} from '@/components/admin/settings-form';
import { AdminPageHeader } from '@/components/admin/ui';
import { settingsSchemas } from '@/lib/validators/settings';
import { requireAdminPage } from '@/server/auth-guard';
import { adminGetAllSettings } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Configurações' };

const GROUPS: {
  key: keyof typeof settingsSchemas;
  title: string;
  description?: string;
  fields: SettingsField[];
}[] = [
  {
    key: 'general',
    title: 'Informações da marca',
    fields: [
      { name: 'siteName', label: 'Nome' },
      { name: 'tagline', label: 'Assinatura (rodapé)' },
      {
        name: 'email',
        label: 'E-mail de contato',
        hint: 'Também recebe os avisos de novos agendamentos.',
      },
      { name: 'phone', label: 'Telefone' },
      {
        name: 'whatsapp',
        label: 'WhatsApp',
        hint: 'Com DDI e DDD, só números. Ex.: 5511999999999',
      },
      { name: 'address', label: 'Cidade/endereço exibido no rodapé' },
    ],
  },
  {
    key: 'announcement',
    title: 'Faixa de aviso',
    description: 'A faixa escura no topo do site.',
    fields: [
      { name: 'enabled', label: 'Mostrar faixa', kind: 'boolean' },
      { name: 'text', label: 'Texto', wide: true },
      { name: 'href', label: 'Link (opcional)', hint: 'Ex.: /agendamento' },
    ],
  },
  {
    key: 'social',
    title: 'Redes sociais',
    description: 'Deixe em branco para esconder o ícone.',
    fields: [
      { name: 'instagram', label: 'Instagram' },
      { name: 'facebook', label: 'Facebook' },
      { name: 'pinterest', label: 'Pinterest' },
      { name: 'youtube', label: 'YouTube' },
      { name: 'tiktok', label: 'TikTok' },
    ],
  },
  {
    key: 'payment',
    title: 'Pagamentos',
    description:
      'Hoje só o gateway simulado está ativo. Os demais estão preparados para integração.',
    fields: [
      {
        name: 'provider',
        label: 'Gateway',
        kind: 'select',
        options: [
          { value: 'mock', label: 'Simulado (testes)' },
          { value: 'mercadopago', label: 'Mercado Pago (em breve)' },
          { value: 'stripe', label: 'Stripe (em breve)' },
          { value: 'pagarme', label: 'Pagar.me (em breve)' },
        ],
      },
      {
        name: 'environment',
        label: 'Ambiente',
        kind: 'select',
        options: [
          { value: 'teste', label: 'Teste' },
          { value: 'producao', label: 'Produção' },
        ],
      },
      { name: 'publicKey', label: 'Chave pública' },
      {
        name: 'secretKey',
        label: 'Chave secreta',
        kind: 'password',
        hint: 'Deixe em branco para manter a atual.',
      },
      {
        name: 'maxInstallments',
        label: 'Parcelas sem juros (máximo)',
        kind: 'number',
      },
      { name: 'pixEnabled', label: 'Aceitar Pix', kind: 'boolean' },
      {
        name: 'cardEnabled',
        label: 'Aceitar cartão de crédito',
        kind: 'boolean',
      },
    ],
  },
  {
    key: 'shipping',
    title: 'Entrega',
    fields: [
      { name: 'standardCents', label: 'Entrega segura', kind: 'money' },
      { name: 'expressCents', label: 'Entrega expressa', kind: 'money' },
      {
        name: 'freeShippingFromCents',
        label: 'Entrega segura grátis a partir de',
        kind: 'money',
      },
      {
        name: 'storePickup',
        label: 'Permitir retirada no ateliê',
        kind: 'boolean',
      },
    ],
  },
];

export default async function SettingsPage() {
  await requireAdminPage('admin');
  const stored = await adminGetAllSettings();

  return (
    <>
      <AdminPageHeader title='Configurações' />
      <div className='flex flex-col gap-6'>
        {GROUPS.map((group) => {
          const values = settingsSchemas[group.key].parse(
            stored[group.key] ?? {}
          ) as Record<string, unknown>;
          return (
            <SettingsForm
              key={group.key}
              settingsKey={group.key}
              title={group.title}
              description={group.description}
              fields={group.fields}
              values={
                group.key === 'payment'
                  ? { ...values, secretKey: values.secretKey ? 'set' : '' }
                  : values
              }
            />
          );
        })}
      </div>
    </>
  );
}
