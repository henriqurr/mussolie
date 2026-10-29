import { StatusPage } from '@/components/status-page';

export default function RootNotFound() {
  return (
    <StatusPage
      title='Página não encontrada'
      description='O endereço pode ter mudado ou a peça saiu do catálogo. Volte para a página inicial ou fale com um consultor.'
      actions={[
        { kind: 'link', label: 'Ir para o início', href: '/', variant: 'dark' },
        {
          kind: 'link',
          label: 'Falar com um consultor',
          href: '/concierge',
          variant: 'outline',
        },
      ]}
    />
  );
}
