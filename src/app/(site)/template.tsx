import { ViewTransition } from 'react';

export default function SiteTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransition enter='page-rise' exit='page-fade'>
      {children}
    </ViewTransition>
  );
}
