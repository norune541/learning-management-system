import { copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const source = join(process.cwd(), 'src', 'types', 'api.d.ts');
const destinationDirectory = join(process.cwd(), 'dist', 'types');

await mkdir(destinationDirectory, { recursive: true });
await copyFile(source, join(destinationDirectory, 'api.d.ts'));
