import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import png2icons from 'png2icons';

const root = join(import.meta.dirname, '..');
const output = join(root, 'public');
const source = process.argv[2]
    ? resolve(process.argv[2])
    : join(output, 'icon.svg');

console.log('Generating favicons from:', source);

const png = await sharp(source)
    .resize(512, 512, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

const ico = png2icons.createICO(png, png2icons.BILINEAR, 0, true, true);

if (!ico) {
    throw new Error('Could not generate favicon.ico.');
}

const sizes = [
    { name: 'favicon-16x16.png', size: 16 },
    { name: 'favicon-32x32.png', size: 32 },
    { name: 'favicon-96x96.png', size: 96 },
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'android-chrome-192x192.png', size: 192 },
    { name: 'android-chrome-512x512.png', size: 512 },
];

await mkdir(output, { recursive: true });

for (const { name, size } of sizes) {
    const bytes =
        size === 512
            ? png
            : await sharp(png).resize(size, size).png().toBuffer();
    await writeFile(join(output, name), bytes);
    console.log('Written:', name);
}

await writeFile(join(output, 'favicon.ico'), ico);
console.log('Written: favicon.ico');
