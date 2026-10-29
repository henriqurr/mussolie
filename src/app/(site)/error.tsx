'use client';

import { StatusPage } from '@/components/status-page';
import { messages } from '@/i18n';

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StatusPage
      title={messages.errors.pageTitle}
      description={messages.errors.pageText}
      digest={error.digest}
      actions={[
        { kind: 'button', label: messages.errors.retry, onClick: reset },
        {
          kind: 'link',
          label: messages.errors.home,
          href: '/',
          variant: 'outline',
        },
      ]}
    />
  );
}
