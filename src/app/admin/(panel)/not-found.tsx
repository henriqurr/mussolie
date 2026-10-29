import { StatusPage } from '@/components/status-page';

export default function AdminPanelNotFound() {
  return (
    <StatusPage
      showSparkle={false}
      title='Registro não encontrado'
      description='Esse item não existe ou foi removido do painel.'
      actions={[
        {
          kind: 'link',
          label: 'Voltar ao painel',
          href: '/admin',
          variant: 'dark',
        },
      ]}
    />
  );
}
