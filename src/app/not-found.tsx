import { StatusPage } from '@/components/status-page';
import { messages } from '@/i18n';

export default function RootNotFound() {
  return (
    <StatusPage
      title={messages.errors.notFoundTitle}
      description={messages.errors.notFoundText}
      actions={[
        {
          kind: 'link',
          label: messages.errors.home,
          href: '/',
          variant: 'dark',
        },
        {
          kind: 'link',
          label: messages.errors.concierge,
          href: '/concierge',
          variant: 'outline',
        },
      ]}
    />
  );
}
