import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

import {
  AdminLinkButton,
  AdminPageHeader,
  StatusBadge,
} from '@/components/admin/ui';
import { HOME_SECTION_LABELS, isHomeSectionType } from '@/lib/validators/home';
import {
  moveHomeSection,
  toggleHomeSection,
} from '@/server/actions/admin/content';
import { requireAdminPage } from '@/server/auth-guard';
import { adminListHomeSections } from '@/server/queries/admin';

// Admin pages read the session on every request; they are never prerendered.
export const instant = false;

export const metadata = { title: 'Página inicial' };

export default async function AdminHomePage() {
  await requireAdminPage();
  const sections = await adminListHomeSections();

  return (
    <>
      <AdminPageHeader
        title='Página inicial'
        description='As seções aparecem nesta ordem. As mudanças vão ao ar assim que você publica.'
        actions={
          <AdminLinkButton href='/' target='_blank' variant='secondary'>
            Ver página inicial
          </AdminLinkButton>
        }
      />
      <ol className='flex flex-col gap-2'>
        {sections.map((section, index) => (
          <li
            key={section.id}
            className='flex items-center gap-4 rounded-lg border border-line bg-white px-4 py-3'>
            <span className='w-6 text-center text-xs text-fg-muted'>
              {index + 1}
            </span>
            <div className='flex-1'>
              <Link
                href={`/admin/home/${section.id}`}
                className='font-medium hover:text-bordo'>
                {section.title}
              </Link>
              <p className='text-xs text-fg-muted'>
                {isHomeSectionType(section.type)
                  ? HOME_SECTION_LABELS[section.type]
                  : section.type}
              </p>
            </div>
            {section.active ? (
              <StatusBadge tone='success'>Visível</StatusBadge>
            ) : (
              <StatusBadge>Oculta</StatusBadge>
            )}
            <div className='flex items-center gap-1 text-fg-muted'>
              <form action={moveHomeSection}>
                <input type='hidden' name='id' value={section.id} />
                <input type='hidden' name='direction' value='up' />
                <button
                  type='submit'
                  aria-label='Mover para cima'
                  disabled={index === 0}
                  className='rounded p-2 hover:bg-areia disabled:opacity-30'>
                  <ArrowUp className='size-4' />
                </button>
              </form>
              <form action={moveHomeSection}>
                <input type='hidden' name='id' value={section.id} />
                <input type='hidden' name='direction' value='down' />
                <button
                  type='submit'
                  aria-label='Mover para baixo'
                  disabled={index === sections.length - 1}
                  className='rounded p-2 hover:bg-areia disabled:opacity-30'>
                  <ArrowDown className='size-4' />
                </button>
              </form>
              <form action={toggleHomeSection}>
                <input type='hidden' name='id' value={section.id} />
                <button
                  type='submit'
                  aria-label={
                    section.active ? 'Ocultar seção' : 'Mostrar seção'
                  }
                  className='rounded p-2 hover:bg-areia'>
                  {section.active ? (
                    <EyeOff className='size-4' />
                  ) : (
                    <Eye className='size-4' />
                  )}
                </button>
              </form>
              <Link
                href={`/admin/home/${section.id}`}
                className='ml-2 rounded-md border border-line px-3 py-1.5 text-xs text-fg hover:bg-areia'>
                Editar
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
