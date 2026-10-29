'use client';

import { useActionState } from 'react';

import { CategoryGroup, PublishStatus } from '@/lib/catalog';
import { initialFormState } from '@/lib/validators/forms';
import { saveCategory, saveCollection } from '@/server/actions/admin/catalog';
import { savePage, saveStore } from '@/server/actions/admin/content';

import {
  AdminForm,
  FormFeedback,
  SubmitButton,
  submittedValues,
} from './form-controls';
import { ImageField } from './image-field';
import { RichTextEditor } from './rich-text-editor';
import {
  AdminCheckbox,
  AdminField,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  Card,
} from './ui';

type Category = {
  id?: number;
  name: string;
  slug: string;
  group: CategoryGroup;
  description: string | null;
  image: string | null;
  bannerImage: string | null;
  sortOrder: number;
  showInMenu: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
};

export function CategoryForm({ category }: { category: Category }) {
  const [state, action] = useActionState(saveCategory, initialFormState);
  const errors = state.fieldErrors ?? {};
  const { val, checked } = submittedValues(state);

  return (
    <AdminForm action={action} className='grid gap-6 lg:grid-cols-[1fr_300px]'>
      {category.id ? (
        <input type='hidden' name='id' value={category.id} />
      ) : null}
      <div className='flex flex-col gap-6'>
        <Card title='Categoria'>
          <div className='grid gap-4 sm:grid-cols-2'>
            <AdminField label='Nome' name='name' error={errors.name}>
              <AdminInput
                name='name'
                defaultValue={val('name', category.name)}
                required
                error={errors.name}
              />
            </AdminField>
            <AdminField
              label='Endereço (slug)'
              name='slug'
              error={errors.slug}
              hint='Vira o endereço da página, ex.: /aneis-de-noivado'>
              <AdminInput
                name='slug'
                defaultValue={val('slug', category.slug)}
                error={errors.slug}
              />
            </AdminField>
            <AdminField
              label='Descrição'
              name='description'
              className='sm:col-span-2'>
              <AdminTextarea
                name='description'
                defaultValue={val('description', category.description ?? '')}
                rows={3}
              />
            </AdminField>
          </div>
        </Card>
        <Card title='Imagens'>
          <div className='grid gap-6 sm:grid-cols-2'>
            <ImageField
              name='image'
              label='Miniatura (menu e home)'
              defaultValue={category.image}
            />
            <ImageField
              name='bannerImage'
              label='Banner da página'
              defaultValue={category.bannerImage}
            />
          </div>
        </Card>
        <SeoCard
          seoTitle={val('seoTitle', category.seoTitle ?? '')}
          seoDescription={val('seoDescription', category.seoDescription ?? '')}
        />
      </div>
      <div className='flex flex-col gap-6'>
        <Card>
          <div className='flex flex-col gap-4'>
            <AdminField label='Grupo' name='group'>
              <AdminSelect
                name='group'
                defaultValue={val('group', category.group)}>
                <option value={CategoryGroup.Bridal}>Noivas</option>
                <option value={CategoryGroup.Jewelry}>Joias</option>
              </AdminSelect>
            </AdminField>
            <AdminField
              label='Ordem'
              name='sortOrder'
              hint='Menor aparece primeiro.'>
              <AdminInput
                name='sortOrder'
                type='number'
                defaultValue={val('sortOrder', category.sortOrder)}
              />
            </AdminField>
            <AdminCheckbox
              name='showInMenu'
              label='Mostrar no menu'
              defaultChecked={checked('showInMenu', category.showInMenu)}
            />
            <FormFeedback state={state} />
            <SubmitButton>
              {category.id ? 'Salvar alterações' : 'Criar categoria'}
            </SubmitButton>
          </div>
        </Card>
      </div>
    </AdminForm>
  );
}

type Collection = {
  id?: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  sortOrder: number;
};

export function CollectionForm({ collection }: { collection: Collection }) {
  const [state, action] = useActionState(saveCollection, initialFormState);
  const errors = state.fieldErrors ?? {};
  const { val } = submittedValues(state);

  return (
    <AdminForm action={action} className='grid gap-6 lg:grid-cols-[1fr_300px]'>
      {collection.id ? (
        <input type='hidden' name='id' value={collection.id} />
      ) : null}
      <Card title='Coleção'>
        <div className='grid gap-4 sm:grid-cols-2'>
          <AdminField label='Nome' name='name' error={errors.name}>
            <AdminInput
              name='name'
              defaultValue={val('name', collection.name)}
              required
              error={errors.name}
            />
          </AdminField>
          <AdminField label='Endereço (slug)' name='slug' error={errors.slug}>
            <AdminInput
              name='slug'
              defaultValue={val('slug', collection.slug)}
              error={errors.slug}
            />
          </AdminField>
          <AdminField
            label='Descrição'
            name='description'
            className='sm:col-span-2'>
            <AdminTextarea
              name='description'
              defaultValue={val('description', collection.description ?? '')}
              rows={3}
            />
          </AdminField>
          <div className='sm:col-span-2'>
            <ImageField
              name='image'
              label='Imagem'
              defaultValue={collection.image}
            />
          </div>
        </div>
      </Card>
      <Card>
        <div className='flex flex-col gap-4'>
          <AdminField label='Ordem' name='sortOrder'>
            <AdminInput
              name='sortOrder'
              type='number'
              defaultValue={val('sortOrder', collection.sortOrder)}
            />
          </AdminField>
          <FormFeedback state={state} />
          <SubmitButton>
            {collection.id ? 'Salvar alterações' : 'Criar coleção'}
          </SubmitButton>
        </div>
      </Card>
    </AdminForm>
  );
}

type Page = {
  id?: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  status: PublishStatus;
  showInFooter: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
};

export function PageForm({ page }: { page: Page }) {
  const [state, action] = useActionState(savePage, initialFormState);
  const errors = state.fieldErrors ?? {};
  const { val, checked } = submittedValues(state);

  return (
    <AdminForm action={action} className='grid gap-6 lg:grid-cols-[1fr_300px]'>
      {page.id ? <input type='hidden' name='id' value={page.id} /> : null}
      <div className='flex min-w-0 flex-col gap-6'>
        <Card>
          <div className='grid gap-4 sm:grid-cols-2'>
            <AdminField label='Título' name='title' error={errors.title}>
              <AdminInput
                name='title'
                defaultValue={val('title', page.title)}
                required
                error={errors.title}
              />
            </AdminField>
            <AdminField
              label='Endereço (slug)'
              name='slug'
              error={errors.slug}
              hint='A página fica em /p/slug'>
              <AdminInput
                name='slug'
                defaultValue={val('slug', page.slug)}
                error={errors.slug}
              />
            </AdminField>
            <AdminField label='Resumo' name='excerpt' className='sm:col-span-2'>
              <AdminTextarea
                name='excerpt'
                defaultValue={val('excerpt', page.excerpt ?? '')}
                rows={2}
              />
            </AdminField>
          </div>
        </Card>
        <Card title='Conteúdo'>
          <RichTextEditor name='content' defaultValue={page.content} />
        </Card>
        <SeoCard
          seoTitle={val('seoTitle', page.seoTitle ?? '')}
          seoDescription={val('seoDescription', page.seoDescription ?? '')}
        />
      </div>
      <div className='flex flex-col gap-6'>
        <Card>
          <div className='flex flex-col gap-4'>
            <AdminField label='Status' name='status'>
              <AdminSelect
                name='status'
                defaultValue={val('status', page.status)}>
                <option value={PublishStatus.Published}>Publicada</option>
                <option value={PublishStatus.Draft}>Rascunho</option>
              </AdminSelect>
            </AdminField>
            <AdminCheckbox
              name='showInFooter'
              label='Link no rodapé'
              defaultChecked={checked('showInFooter', page.showInFooter)}
            />
            <FormFeedback state={state} />
            <SubmitButton>
              {page.id ? 'Salvar alterações' : 'Criar página'}
            </SubmitButton>
          </div>
        </Card>
        <Card title='Imagem de capa'>
          <ImageField
            name='coverImage'
            label='Capa'
            defaultValue={page.coverImage}
          />
        </Card>
      </div>
    </AdminForm>
  );
}

type StoreValue = {
  id?: number;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string | null;
  phone: string | null;
  whatsapp: string | null;
  hours: string | null;
  image: string | null;
  mapUrl: string | null;
  active: boolean;
  sortOrder: number;
};

export function StoreForm({ store }: { store: StoreValue }) {
  const [state, action] = useActionState(saveStore, initialFormState);
  const errors = state.fieldErrors ?? {};
  const { val, checked } = submittedValues(state);
  const required = new Set<keyof StoreValue>([
    'name',
    'address',
    'city',
    'state',
  ]);
  const text = (
    name: keyof StoreValue,
    label: string,
    className?: string,
    hint?: string
  ) => (
    <AdminField
      label={label}
      name={name}
      error={errors[name]}
      className={className}
      hint={hint}>
      <AdminInput
        name={name}
        defaultValue={val(name, (store[name] as string | null) ?? '')}
        required={required.has(name)}
        error={errors[name]}
      />
    </AdminField>
  );

  return (
    <AdminForm action={action} className='grid gap-6 lg:grid-cols-[1fr_300px]'>
      {store.id ? <input type='hidden' name='id' value={store.id} /> : null}
      <Card title='Loja'>
        <div className='grid gap-4 sm:grid-cols-2'>
          {text('name', 'Nome', 'sm:col-span-2')}
          {text('address', 'Endereço', 'sm:col-span-2')}
          {text('city', 'Cidade')}
          {text('state', 'UF')}
          {text('zip', 'CEP')}
          {text('phone', 'Telefone')}
          {text(
            'whatsapp',
            'WhatsApp',
            undefined,
            'Com DDI e DDD, ex.: 5511999999999'
          )}
          {text('hours', 'Horário de atendimento')}
          {text('mapUrl', 'Link do mapa', 'sm:col-span-2')}
          <div className='sm:col-span-2'>
            <ImageField name='image' label='Foto' defaultValue={store.image} />
          </div>
        </div>
      </Card>
      <Card>
        <div className='flex flex-col gap-4'>
          <AdminField label='Ordem' name='sortOrder'>
            <AdminInput
              name='sortOrder'
              type='number'
              defaultValue={val('sortOrder', store.sortOrder)}
            />
          </AdminField>
          <AdminCheckbox
            name='active'
            label='Visível no site'
            defaultChecked={checked('active', store.active)}
          />
          <FormFeedback state={state} />
          <SubmitButton>
            {store.id ? 'Salvar alterações' : 'Criar loja'}
          </SubmitButton>
        </div>
      </Card>
    </AdminForm>
  );
}

function SeoCard({
  seoTitle,
  seoDescription,
}: {
  seoTitle: string;
  seoDescription: string;
}) {
  return (
    <Card title='SEO' description='Opcional.'>
      <div className='grid gap-4'>
        <AdminField label='Título para buscadores' name='seoTitle'>
          <AdminInput name='seoTitle' defaultValue={seoTitle} maxLength={70} />
        </AdminField>
        <AdminField label='Descrição para buscadores' name='seoDescription'>
          <AdminTextarea
            name='seoDescription'
            defaultValue={seoDescription}
            maxLength={170}
            rows={2}
          />
        </AdminField>
      </div>
    </Card>
  );
}
