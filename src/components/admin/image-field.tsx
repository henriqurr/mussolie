'use client';

/* eslint-disable @next/next/no-img-element -- admin previews accept any URL, including ones next/image isn't configured for */

import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState, useTransition } from 'react';

import { uploadImage } from '@/server/actions/admin/upload';

import { adminButton, adminInput } from './ui';

function useUploader(onUploaded: (url: string) => void) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const picker = (
    <input
      ref={inputRef}
      type='file'
      accept='image/*'
      hidden
      onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        setError(null);
        const fd = new FormData();
        fd.set('file', file);
        startTransition(async () => {
          const result = await uploadImage(fd);
          if (result.ok) onUploaded(result.url);
          else setError(result.error);
        });
      }}
    />
  );
  return { picker, open: () => inputRef.current?.click(), pending, error };
}

/** Single image: upload or paste a URL. Submits as a hidden input named `name`. */
export function ImageField({
  name,
  defaultValue,
  label = 'Imagem',
  onChange,
}: {
  name: string;
  defaultValue?: string | null;
  label?: string;
  /** Optional observer, for editors that keep the value in their own state. */
  onChange?: (url: string) => void;
}) {
  const [url, setUrlState] = useState(defaultValue ?? '');
  const setUrl = (next: string) => {
    setUrlState(next);
    onChange?.(next);
  };
  const uploader = useUploader(setUrl);

  return (
    <div className='flex flex-col gap-2'>
      <span className='text-xs font-medium'>{label}</span>
      <div className='flex gap-3'>
        <div className='flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-areia'>
          {url ? (
            <img src={url} alt='' className='size-full object-cover' />
          ) : (
            <ImagePlus className='size-5 text-fg-muted' />
          )}
        </div>
        <div className='flex flex-1 flex-col gap-2'>
          <input
            name={name}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder='https://… ou envie um arquivo'
            className={adminInput}
            aria-label={`${label}: URL`}
          />
          <div className='flex gap-2'>
            <button
              type='button'
              onClick={uploader.open}
              disabled={uploader.pending}
              className={adminButton('secondary')}>
              {uploader.pending ? 'Enviando…' : 'Enviar arquivo'}
            </button>
            {url ? (
              <button
                type='button'
                onClick={() => setUrl('')}
                className={adminButton('ghost')}>
                Remover
              </button>
            ) : null}
          </div>
          {uploader.error ? (
            <p className='text-xs text-bordo'>{uploader.error}</p>
          ) : null}
        </div>
      </div>
      {uploader.picker}
    </div>
  );
}

export type GalleryImage = { url: string; alt: string };

/** Ordered gallery; value is serialized as JSON in a hidden input named `name`. */
export function GalleryField({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue: GalleryImage[];
}) {
  const [images, setImages] = useState<GalleryImage[]>(defaultValue);
  const [urlDraft, setUrlDraft] = useState('');
  const uploader = useUploader((url) =>
    setImages((list) => [...list, { url, alt: '' }])
  );

  const move = (index: number, delta: number) =>
    setImages((list) => {
      const next = [...list];
      const [item] = next.splice(index, 1);
      next.splice(index + delta, 0, item);
      return next;
    });

  return (
    <div className='flex flex-col gap-3'>
      <input type='hidden' name={name} value={JSON.stringify(images)} />
      {images.length ? (
        <ul className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
          {images.map((image, index) => (
            <li
              key={image.url + index}
              className='flex gap-3 rounded-md border border-line p-2'>
              <img
                src={image.url}
                alt=''
                className='size-20 shrink-0 rounded object-cover'
              />
              <div className='flex min-w-0 flex-1 flex-col gap-2'>
                <input
                  value={image.alt}
                  onChange={(e) =>
                    setImages((list) =>
                      list.map((img, i) =>
                        i === index ? { ...img, alt: e.target.value } : img
                      )
                    )
                  }
                  placeholder='Texto alternativo'
                  aria-label={`Texto alternativo da imagem ${index + 1}`}
                  className={`${adminInput} h-8 text-xs`}
                />
                <div className='flex items-center gap-1 text-fg-muted'>
                  {index === 0 ? (
                    <span className='mr-auto text-[11px]'>Capa</span>
                  ) : (
                    <span className='mr-auto' />
                  )}
                  <IconButton
                    label='Mover para cima'
                    disabled={index === 0}
                    onClick={() => move(index, -1)}>
                    <ArrowUp className='size-3.5' />
                  </IconButton>
                  <IconButton
                    label='Mover para baixo'
                    disabled={index === images.length - 1}
                    onClick={() => move(index, 1)}>
                    <ArrowDown className='size-3.5' />
                  </IconButton>
                  <IconButton
                    label='Remover imagem'
                    onClick={() =>
                      setImages((list) => list.filter((_, i) => i !== index))
                    }>
                    <Trash2 className='size-3.5' />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className='text-xs text-fg-muted'>
          Nenhuma imagem. A primeira imagem é usada como capa.
        </p>
      )}
      <div className='flex flex-wrap gap-2'>
        <button
          type='button'
          onClick={uploader.open}
          disabled={uploader.pending}
          className={adminButton('secondary')}>
          <ImagePlus className='size-4' />
          {uploader.pending ? 'Enviando…' : 'Enviar imagem'}
        </button>
        <input
          value={urlDraft}
          onChange={(e) => setUrlDraft(e.target.value)}
          placeholder='ou cole uma URL'
          aria-label='URL da imagem'
          className={`${adminInput} max-w-xs`}
        />
        <button
          type='button'
          className={adminButton('ghost')}
          disabled={!urlDraft}
          onClick={() => {
            setImages((list) => [...list, { url: urlDraft.trim(), alt: '' }]);
            setUrlDraft('');
          }}>
          Adicionar URL
        </button>
      </div>
      {uploader.error ? (
        <p className='text-xs text-bordo'>{uploader.error}</p>
      ) : null}
      {uploader.picker}
    </div>
  );
}

function IconButton({
  label,
  children,
  ...props
}: React.ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type='button'
      aria-label={label}
      title={label}
      className='rounded p-1 hover:bg-areia disabled:opacity-30'
      {...props}>
      {children}
    </button>
  );
}
