'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useActionState, useState } from 'react';

import {
  Metal,
  metalOptions,
  PriceMode,
  PublishStatus,
  shapeOptions,
  styleOptions,
} from '@/lib/catalog';
import { formatPrice, parsePriceToCents } from '@/lib/format';
import type { VariantInput } from '@/lib/validators/admin';
import { initialFormState } from '@/lib/validators/forms';
import { saveProduct } from '@/server/actions/admin/products';

import {
  AdminForm,
  FormFeedback,
  SubmitButton,
  submittedValues,
} from './form-controls';
import { GalleryField, type GalleryImage } from './image-field';
import { RichTextEditor } from './rich-text-editor';
import {
  adminButton,
  AdminCheckbox,
  AdminField,
  AdminInput,
  adminInput,
  AdminSelect,
  AdminTextarea,
  Card,
} from './ui';

type Option = { id: number; name: string };

export type ProductFormValue = {
  id?: number;
  name: string;
  sku: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  categoryId: number | null;
  collectionId: number | null;
  style: string | null;
  shapes: string[];
  priceMode: PriceMode;
  sellOnline: boolean;
  featured: boolean;
  isNew: boolean;
  status: PublishStatus;
  seoTitle: string | null;
  seoDescription: string | null;
  images: GalleryImage[];
  variants: VariantInput[];
  relations: { matching: number[]; completeLook: number[]; related: number[] };
};

export function ProductForm({
  product,
  categories,
  collections,
  products,
}: {
  product: ProductFormValue;
  categories: Option[];
  collections: Option[];
  products: { id: number; name: string; sku: string }[];
}) {
  const [state, action] = useActionState(saveProduct, initialFormState);
  const errors = state.fieldErrors ?? {};
  const { val, checked } = submittedValues(state);
  const [variants, setVariants] = useState<VariantInput[]>(product.variants);
  // After a save the server sends fresh variants (with database ids); adopt them.
  // Compared by content: the props object can be re-created without any data change.
  const serverKey = JSON.stringify(product.variants);
  const [lastServerKey, setLastServerKey] = useState(serverKey);
  if (serverKey !== lastServerKey) {
    setLastServerKey(serverKey);
    setVariants(product.variants);
  }

  const others = products.filter((p) => p.id !== product.id);

  return (
    <AdminForm action={action} className='grid gap-6 lg:grid-cols-[1fr_320px]'>
      {product.id ? <input type='hidden' name='id' value={product.id} /> : null}
      <input type='hidden' name='variants' value={JSON.stringify(variants)} />

      <div className='flex min-w-0 flex-col gap-6'>
        <Card title='Informações'>
          <div className='grid gap-4 sm:grid-cols-2'>
            <AdminField label='Nome' name='name' error={errors.name}>
              <AdminInput
                name='name'
                defaultValue={val('name', product.name)}
                required
                error={errors.name}
              />
            </AdminField>
            <AdminField label='Código (SKU)' name='sku' error={errors.sku}>
              <AdminInput
                name='sku'
                defaultValue={val('sku', product.sku)}
                required
                error={errors.sku}
              />
            </AdminField>
            <AdminField
              label='Subtítulo'
              name='subtitle'
              className='sm:col-span-2'
              hint='Aparece abaixo do nome na página do produto.'>
              <AdminInput
                name='subtitle'
                defaultValue={val('subtitle', product.subtitle ?? '')}
              />
            </AdminField>
            <AdminField
              label='Endereço (slug)'
              name='slug'
              error={errors.slug}
              className='sm:col-span-2'
              hint='Deixe em branco para gerar a partir do nome e do código.'>
              <AdminInput
                name='slug'
                defaultValue={val('slug', product.slug)}
                error={errors.slug}
              />
            </AdminField>
          </div>
        </Card>

        <Card title='Descrição'>
          <RichTextEditor
            name='description'
            defaultValue={product.description}
          />
        </Card>

        <Card
          title='Imagens'
          description='Arraste a ordem com as setas. A primeira imagem é a capa; a segunda aparece ao passar o mouse.'>
          <GalleryField name='images' defaultValue={product.images} />
        </Card>

        <Card
          title='Variações e preços'
          description='Cada combinação de metal e largura tem seu próprio preço e estoque.'>
          {errors.variants && (
            <p className='mb-3 text-xs text-bordo'>{errors.variants[0]}</p>
          )}
          <VariantsEditor
            variants={variants}
            onChange={setVariants}
            sku={product.sku}
          />
        </Card>

        <Card
          title='Produtos relacionados'
          description='Segure Ctrl (ou Cmd) para selecionar vários.'>
          <div className='grid gap-4 md:grid-cols-3'>
            {(
              [
                ['matching', 'Alianças combinando', product.relations.matching],
                [
                  'completeLook',
                  'Complete o look',
                  product.relations.completeLook,
                ],
                ['related', 'Estilos relacionados', product.relations.related],
              ] as const
            ).map(([name, label, selected]) => (
              <AdminField key={name} label={label} name={name}>
                <select
                  name={name}
                  multiple
                  defaultValue={selected.map(String)}
                  className={`${adminInput} h-48 py-1`}>
                  {others.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </AdminField>
            ))}
          </div>
        </Card>

        <Card
          title='SEO'
          description='Opcional. Sem preenchimento, usamos o nome e o subtítulo.'>
          <div className='grid gap-4'>
            <AdminField label='Título para buscadores' name='seoTitle'>
              <AdminInput
                name='seoTitle'
                defaultValue={val('seoTitle', product.seoTitle ?? '')}
                maxLength={70}
              />
            </AdminField>
            <AdminField label='Descrição para buscadores' name='seoDescription'>
              <AdminTextarea
                name='seoDescription'
                defaultValue={val(
                  'seoDescription',
                  product.seoDescription ?? ''
                )}
                maxLength={170}
                rows={2}
              />
            </AdminField>
          </div>
        </Card>
      </div>

      <div className='flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start'>
        <Card>
          <div className='flex flex-col gap-4'>
            <AdminField label='Status' name='status'>
              <AdminSelect
                name='status'
                defaultValue={val('status', product.status)}>
                <option value={PublishStatus.Published}>Publicado</option>
                <option value={PublishStatus.Draft}>
                  Rascunho (oculto no site)
                </option>
              </AdminSelect>
            </AdminField>
            <FormFeedback state={state} />
            <SubmitButton>
              {product.id ? 'Salvar alterações' : 'Criar produto'}
            </SubmitButton>
          </div>
        </Card>

        <Card title='Organização'>
          <div className='flex flex-col gap-4'>
            <AdminField
              label='Categoria'
              name='categoryId'
              error={errors.categoryId}>
              <AdminSelect
                name='categoryId'
                defaultValue={val('categoryId', product.categoryId ?? '')}
                required
                error={errors.categoryId}>
                <option value='' disabled>
                  Escolha…
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
            <AdminField label='Coleção' name='collectionId'>
              <AdminSelect
                name='collectionId'
                defaultValue={val('collectionId', product.collectionId ?? '')}>
                <option value=''>Sem coleção</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
            <AdminField label='Estilo' name='style'>
              <AdminSelect
                name='style'
                defaultValue={val('style', product.style ?? '')}>
                <option value=''>Nenhum</option>
                {styleOptions().map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
            <fieldset>
              <legend className='mb-2 text-xs font-medium'>
                Formatos de pedra
              </legend>
              <div className='grid grid-cols-2 gap-2'>
                {shapeOptions().map((s) => (
                  <AdminCheckbox
                    key={s.value}
                    name='shapes'
                    value={s.value}
                    label={s.label}
                    defaultChecked={product.shapes.includes(s.value)}
                  />
                ))}
              </div>
            </fieldset>
          </div>
        </Card>

        <Card title='Venda'>
          <div className='flex flex-col gap-4'>
            <AdminField label='Preço no site' name='priceMode'>
              <AdminSelect
                name='priceMode'
                defaultValue={val('priceMode', product.priceMode)}>
                <option value={PriceMode.Display}>Exibir preço</option>
                <option value={PriceMode.OnRequest}>Sob consulta</option>
              </AdminSelect>
            </AdminField>
            <AdminCheckbox
              name='sellOnline'
              label='Vender on-line'
              hint='Mostra o botão de sacola quando o preço é exibido e há estoque.'
              defaultChecked={checked('sellOnline', product.sellOnline)}
            />
            <AdminCheckbox
              name='isNew'
              label='Novidade'
              hint='Aparece no carrossel de novidades da home.'
              defaultChecked={checked('isNew', product.isNew)}
            />
            <AdminCheckbox
              name='featured'
              label='Destaque'
              hint='Prioridade na ordenação padrão.'
              defaultChecked={checked('featured', product.featured)}
            />
          </div>
        </Card>
      </div>
    </AdminForm>
  );
}

function VariantsEditor({
  variants,
  onChange,
  sku,
}: {
  variants: VariantInput[];
  onChange: (next: VariantInput[]) => void;
  sku: string;
}) {
  const update = (index: number, patch: Partial<VariantInput>) =>
    onChange(
      variants.map((v, i) => {
        if (patch.isDefault)
          return i === index ? { ...v, ...patch } : { ...v, isDefault: false };
        return i === index ? { ...v, ...patch } : v;
      })
    );

  return (
    <div className='flex flex-col gap-3'>
      <div className='overflow-x-auto'>
        <table className='w-full min-w-180 text-sm'>
          <thead>
            <tr className='text-left text-xs text-fg-muted'>
              <th className='pb-2 font-medium'>Metal</th>
              <th className='pb-2 font-medium'>Teor</th>
              <th className='pb-2 font-medium'>Largura</th>
              <th className='pb-2 font-medium'>Preço (R$)</th>
              <th className='pb-2 font-medium'>Estoque</th>
              <th className='pb-2 font-medium'>SKU</th>
              <th className='pb-2 font-medium'>Padrão</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {variants.map((variant, index) => (
              <tr key={variant.id ?? `new-${index}`} className='align-top'>
                <td className='py-1 pr-2'>
                  <select
                    aria-label='Metal'
                    value={variant.metal}
                    onChange={(e) =>
                      update(index, {
                        metal: e.target.value as VariantInput['metal'],
                      })
                    }
                    className={`${adminInput} h-9`}>
                    {metalOptions().map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className='py-1 pr-2'>
                  <input
                    aria-label='Teor'
                    value={variant.karat}
                    onChange={(e) => update(index, { karat: e.target.value })}
                    className={`${adminInput} h-9 w-20`}
                  />
                </td>
                <td className='py-1 pr-2'>
                  <input
                    aria-label='Largura'
                    value={variant.width ?? ''}
                    placeholder='—'
                    onChange={(e) =>
                      update(index, { width: e.target.value || null })
                    }
                    className={`${adminInput} h-9 w-24`}
                  />
                </td>
                <td className='py-1 pr-2'>
                  <PriceInput
                    cents={variant.priceCents}
                    onChange={(priceCents) => update(index, { priceCents })}
                  />
                </td>
                <td className='py-1 pr-2'>
                  <input
                    aria-label='Estoque'
                    type='number'
                    min={0}
                    value={variant.stock}
                    onChange={(e) =>
                      update(index, {
                        stock: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className={`${adminInput} h-9 w-20`}
                  />
                </td>
                <td className='py-1 pr-2'>
                  <input
                    aria-label='SKU da variação'
                    value={variant.sku}
                    onChange={(e) => update(index, { sku: e.target.value })}
                    className={`${adminInput} h-9 w-36`}
                  />
                </td>
                <td className='py-1 pr-2 text-center'>
                  <input
                    type='radio'
                    name='defaultVariant'
                    aria-label='Variação padrão'
                    checked={variant.isDefault}
                    onChange={() => update(index, { isDefault: true })}
                    className='mt-3 accent-espresso'
                  />
                </td>
                <td className='py-1'>
                  <button
                    type='button'
                    aria-label='Remover variação'
                    disabled={variants.length === 1}
                    onClick={() =>
                      onChange(variants.filter((_, i) => i !== index))
                    }
                    className='mt-1 rounded p-2 text-fg-muted hover:bg-areia hover:text-bordo disabled:opacity-30'>
                    <Trash2 className='size-4' />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        type='button'
        className={adminButton('secondary', 'w-fit')}
        onClick={() => {
          const last = variants.at(-1);
          onChange([
            ...variants,
            {
              sku: `${sku || 'SKU'}-${variants.length + 1}`,
              metal: last?.metal ?? Metal.YellowGold,
              karat: last?.karat ?? '18K',
              width: last?.width ?? null,
              priceCents: last?.priceCents ?? 0,
              stock: 0,
              isDefault: variants.length === 0,
            },
          ]);
        }}>
        <Plus className='size-4' />
        Adicionar variação
      </button>
    </div>
  );
}

function PriceInput({
  cents,
  onChange,
}: {
  cents: number;
  onChange: (cents: number) => void;
}) {
  const format = (value: number) => formatPrice(value).replace(/^R\$\s?/, '');
  const [text, setText] = useState(format(cents));
  // Follow changes that didn't come from typing here (e.g. values returned after saving).
  const [lastCents, setLastCents] = useState(cents);
  if (cents !== lastCents) {
    setLastCents(cents);
    if (parsePriceToCents(text) !== cents) setText(format(cents));
  }
  return (
    <input
      aria-label='Preço'
      inputMode='decimal'
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parsePriceToCents(e.target.value));
      }}
      onBlur={() => setText(format(cents))}
      className={`${adminInput} h-9 w-32`}
    />
  );
}
