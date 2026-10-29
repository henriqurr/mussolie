'use client';

import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useActionState, useState } from 'react';

import { CategoryGroup, SortOption } from '@/lib/catalog';
import { initialFormState } from '@/lib/validators/forms';
import type { HomeSectionType } from '@/lib/validators/home';
import { saveHomeSection } from '@/server/actions/admin/content';

import { AdminForm, FormFeedback, SubmitButton } from './form-controls';
import { ImageField } from './image-field';
import { AdminCheckbox, adminButton, adminInput, Card } from './ui';

type Data = Record<string, unknown>;
type Item = Record<string, string>;

/**
 * Editor for one home section. Field layout is described per section type;
 * the whole `data` object is posted as JSON and validated by the section's Zod schema.
 */
export function HomeSectionEditor({
  id,
  type,
  active,
  data: initial,
}: {
  id: number;
  type: HomeSectionType;
  active: boolean;
  data: Data;
}) {
  const [state, action] = useActionState(saveHomeSection, initialFormState);
  const [data, setData] = useState<Data>(initial);
  const set = (key: string, value: unknown) =>
    setData((d) => ({ ...d, [key]: value }));
  const text = (key: string) => (data[key] as string | undefined) ?? '';

  return (
    <AdminForm action={action} className='grid gap-6 lg:grid-cols-[1fr_280px]'>
      <input type='hidden' name='id' value={id} />
      <input type='hidden' name='data' value={JSON.stringify(data)} />

      <div className='flex min-w-0 flex-col gap-6'>
        {type === 'hero' ? (
          <Card
            title='Slides'
            description='Imagem à esquerda, título e botão à direita. Troca automática a cada alguns segundos.'>
            <div className='mb-4 max-w-40'>
              <Labeled label='Intervalo (segundos)'>
                <input
                  type='number'
                  min={3}
                  max={20}
                  value={Number(data.intervalSeconds ?? 7)}
                  onChange={(e) =>
                    set('intervalSeconds', Number(e.target.value))
                  }
                  className={adminInput}
                />
              </Labeled>
            </div>
            <Repeater
              items={(data.slides as Item[]) ?? []}
              onChange={(items) => set('slides', items)}
              empty={{
                image: '',
                imageAlt: '',
                videoDesktop: '',
                videoMobile: '',
                title: '',
                text: '',
                ctaLabel: '',
                ctaHref: '',
              }}
              itemLabel='Slide'
              fields={[
                {
                  key: 'image',
                  label: 'Imagem (poster do vídeo)',
                  kind: 'image',
                },
                { key: 'imageAlt', label: 'Descrição da imagem' },
                {
                  key: 'videoDesktop',
                  label: 'Vídeo desktop (MP4, opcional)',
                  placeholder: '/home/hero/anel-16x9.mp4',
                },
                {
                  key: 'videoMobile',
                  label: 'Vídeo mobile (MP4, opcional)',
                  placeholder: '/home/hero/anel-9x16.mp4',
                },
                { key: 'title', label: 'Título' },
                { key: 'text', label: 'Texto', kind: 'textarea' },
                { key: 'ctaLabel', label: 'Texto do botão' },
                {
                  key: 'ctaHref',
                  label: 'Link do botão',
                  placeholder: '/colecoes/constelacao',
                },
              ]}
            />
          </Card>
        ) : null}

        {type === 'productCarousel' ? (
          <Card title='Carrossel de produtos'>
            <div className='grid gap-4 sm:grid-cols-3'>
              <Labeled label='Título'>
                <input
                  value={text('title')}
                  onChange={(e) => set('title', e.target.value)}
                  className={adminInput}
                />
              </Labeled>
              <Labeled label='Produtos'>
                <select
                  value={text('source')}
                  onChange={(e) => set('source', e.target.value)}
                  className={adminInput}>
                  <option value={SortOption.Newest}>
                    Marcados como novidade
                  </option>
                  <option value={SortOption.Featured}>
                    Marcados como destaque
                  </option>
                </select>
              </Labeled>
              <Labeled label='Quantidade'>
                <input
                  type='number'
                  min={4}
                  max={16}
                  value={Number(data.limit ?? 8)}
                  onChange={(e) => set('limit', Number(e.target.value))}
                  className={adminInput}
                />
              </Labeled>
            </div>
          </Card>
        ) : null}

        {type === 'categoryGrid' ? (
          <Card
            title='Grade de categorias'
            description='Mostra as 4 primeiras categorias do grupo, na ordem definida em Categorias.'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Labeled label='Título'>
                <input
                  value={text('title')}
                  onChange={(e) => set('title', e.target.value)}
                  className={adminInput}
                />
              </Labeled>
              <Labeled label='Grupo'>
                <select
                  value={text('group')}
                  onChange={(e) => set('group', e.target.value)}
                  className={adminInput}>
                  <option value={CategoryGroup.Bridal}>Noivas</option>
                  <option value={CategoryGroup.Jewelry}>Joias</option>
                </select>
              </Labeled>
            </div>
          </Card>
        ) : null}

        {type === 'featureBanner' || type === 'concierge' ? (
          <Card title='Conteúdo'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='sm:col-span-2'>
                <ControlledImage
                  value={text('image')}
                  onChange={(v) => set('image', v)}
                />
              </div>
              {type === 'featureBanner' ? (
                <Labeled label='Descrição da imagem'>
                  <input
                    value={text('imageAlt')}
                    onChange={(e) => set('imageAlt', e.target.value)}
                    className={adminInput}
                  />
                </Labeled>
              ) : null}
              <Labeled label='Título'>
                <input
                  value={text('title')}
                  onChange={(e) => set('title', e.target.value)}
                  className={adminInput}
                />
              </Labeled>
              {type === 'featureBanner' ? (
                <>
                  <Labeled label='Texto' className='sm:col-span-2'>
                    <textarea
                      value={text('text')}
                      onChange={(e) => set('text', e.target.value)}
                      rows={2}
                      className={`${adminInput} h-auto py-2`}
                    />
                  </Labeled>
                  <Labeled label='Texto do botão'>
                    <input
                      value={text('ctaLabel')}
                      onChange={(e) => set('ctaLabel', e.target.value)}
                      className={adminInput}
                    />
                  </Labeled>
                  <Labeled label='Link do botão'>
                    <input
                      value={text('ctaHref')}
                      onChange={(e) => set('ctaHref', e.target.value)}
                      className={adminInput}
                    />
                  </Labeled>
                </>
              ) : (
                <>
                  <Labeled label='Botão principal'>
                    <input
                      value={text('primaryLabel')}
                      onChange={(e) => set('primaryLabel', e.target.value)}
                      className={adminInput}
                    />
                  </Labeled>
                  <Labeled label='Link do botão principal'>
                    <input
                      value={text('primaryHref')}
                      onChange={(e) => set('primaryHref', e.target.value)}
                      className={adminInput}
                    />
                  </Labeled>
                  <Labeled label='Botão secundário'>
                    <input
                      value={text('secondaryLabel')}
                      onChange={(e) => set('secondaryLabel', e.target.value)}
                      className={adminInput}
                    />
                  </Labeled>
                  <Labeled label='Link do botão secundário'>
                    <input
                      value={text('secondaryHref')}
                      onChange={(e) => set('secondaryHref', e.target.value)}
                      className={adminInput}
                    />
                  </Labeled>
                </>
              )}
            </div>
          </Card>
        ) : null}

        {type === 'standards' ? (
          <Card
            title='Painéis'
            description='De 2 a 6 painéis. Cada um leva a uma página.'>
            <div className='mb-4 max-w-sm'>
              <Labeled label='Título da seção'>
                <input
                  value={text('title')}
                  onChange={(e) => set('title', e.target.value)}
                  className={adminInput}
                />
              </Labeled>
            </div>
            <Repeater
              items={(data.items as Item[]) ?? []}
              onChange={(items) => set('items', items)}
              empty={{ title: '', text: '', image: '', href: '/p/' }}
              itemLabel='Painel'
              max={6}
              fields={[
                { key: 'image', label: 'Imagem', kind: 'image' },
                { key: 'title', label: 'Título' },
                { key: 'text', label: 'Texto' },
                { key: 'href', label: 'Link', placeholder: '/p/feito-a-mao' },
              ]}
            />
          </Card>
        ) : null}
      </div>

      <div className='flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start'>
        <Card>
          <div className='flex flex-col gap-4'>
            <AdminCheckbox
              name='active'
              label='Seção visível'
              defaultChecked={active}
            />
            <FormFeedback state={state} />
            <SubmitButton pendingLabel='Publicando…'>
              Publicar alterações
            </SubmitButton>
          </div>
        </Card>
      </div>
    </AdminForm>
  );
}

function Labeled({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label
      className={`flex flex-col gap-1.5 text-xs font-medium ${className ?? ''}`}>
      {label}
      {children}
    </label>
  );
}

function ControlledImage({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <ImageField
      name='__image'
      label='Imagem'
      defaultValue={value}
      onChange={onChange}
    />
  );
}

type FieldDef = {
  key: string;
  label: string;
  kind?: 'text' | 'textarea' | 'image';
  placeholder?: string;
};

function Repeater({
  items,
  onChange,
  empty,
  fields,
  itemLabel,
  max = 10,
}: {
  items: Item[];
  onChange: (items: Item[]) => void;
  empty: Item;
  fields: FieldDef[];
  itemLabel: string;
  max?: number;
}) {
  // Stable React keys, so image fields follow their item when items move or are removed.
  const [keys, setKeys] = useState(() => items.map((_, i) => i));
  const [nextKey, setNextKey] = useState(items.length);

  const update = (index: number, key: string, value: string) =>
    onChange(
      items.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );
  const reorder = <T,>(list: T[], index: number, delta: number) => {
    const next = [...list];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    return next;
  };
  const move = (index: number, delta: number) => {
    onChange(reorder(items, index, delta));
    setKeys((k) => reorder(k, index, delta));
  };
  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
    setKeys((k) => k.filter((_, i) => i !== index));
  };
  const add = () => {
    onChange([...items, { ...empty }]);
    setKeys((k) => [...k, nextKey]);
    setNextKey((n) => n + 1);
  };

  return (
    <div className='flex flex-col gap-4'>
      {items.map((item, index) => (
        <div
          key={keys[index] ?? `extra-${index}`}
          className='rounded-md border border-line p-4'>
          <div className='mb-3 flex items-center justify-between'>
            <p className='text-xs font-semibold'>
              {itemLabel} {index + 1}
            </p>
            <div className='flex gap-1 text-fg-muted'>
              <button
                type='button'
                aria-label='Mover para cima'
                disabled={index === 0}
                onClick={() => move(index, -1)}
                className='rounded p-1 hover:bg-areia disabled:opacity-30'>
                <ArrowUp className='size-4' />
              </button>
              <button
                type='button'
                aria-label='Mover para baixo'
                disabled={index === items.length - 1}
                onClick={() => move(index, 1)}
                className='rounded p-1 hover:bg-areia disabled:opacity-30'>
                <ArrowDown className='size-4' />
              </button>
              <button
                type='button'
                aria-label={`Remover ${itemLabel.toLowerCase()}`}
                onClick={() => remove(index)}
                className='rounded p-1 hover:bg-areia hover:text-bordo'>
                <Trash2 className='size-4' />
              </button>
            </div>
          </div>
          <div className='grid gap-3 sm:grid-cols-2'>
            {fields.map((field) =>
              field.kind === 'image' ? (
                <div key={field.key} className='sm:col-span-2'>
                  <ImageField
                    name={`__${field.key}_${index}`}
                    label={field.label}
                    defaultValue={item[field.key]}
                    onChange={(v) => update(index, field.key, v)}
                  />
                </div>
              ) : (
                <Labeled
                  key={field.key}
                  label={field.label}
                  className={
                    field.kind === 'textarea' ? 'sm:col-span-2' : undefined
                  }>
                  {field.kind === 'textarea' ? (
                    <textarea
                      value={item[field.key] ?? ''}
                      onChange={(e) => update(index, field.key, e.target.value)}
                      rows={2}
                      className={`${adminInput} h-auto py-2`}
                    />
                  ) : (
                    <input
                      value={item[field.key] ?? ''}
                      placeholder={field.placeholder}
                      onChange={(e) => update(index, field.key, e.target.value)}
                      className={adminInput}
                    />
                  )}
                </Labeled>
              )
            )}
          </div>
        </div>
      ))}
      {items.length < max ? (
        <button
          type='button'
          onClick={add}
          className={adminButton('secondary', 'w-fit')}>
          <Plus className='size-4' />
          Adicionar {itemLabel.toLowerCase()}
        </button>
      ) : null}
    </div>
  );
}
