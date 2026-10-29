import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { ImageResponse } from 'next/og';

export const alt = 'Mussoi, joalheria autoral';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  const logo = await readFile(
    path.join(process.cwd(), 'public/brand/mussoi-white.png')
  );
  const src = `data:image/png;base64,${logo.toString('base64')}`;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#500404',
        gap: 40,
      }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img */}
      <img src={src} width={692} height={131} alt='' />
      <div
        style={{
          color: 'rgba(255,255,255,0.8)',
          fontSize: 30,
          letterSpacing: 8,
        }}>
        JOALHERIA AUTORAL
      </div>
    </div>,
    size
  );
}
