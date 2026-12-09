import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { createReadStream, type ReadStream } from 'node:fs';
import { access, mkdir, unlink, writeFile } from 'node:fs/promises';
import * as path from 'node:path';
import { env } from '../../config/env.js';

@Injectable()
export class FileStorageService {
  private readonly baseDir = path.resolve(env.FILE_STORAGE_DIR);

  private resolveSafePath(storageKey: string): string {
    const resolved = path.resolve(this.baseDir, storageKey);
    if (!resolved.startsWith(this.baseDir + path.sep)) {
      throw new NotFoundException('File not found');
    }
    return resolved;
  }

  async save(buffer: Buffer, extension: string): Promise<string> {
    const now = new Date();
    const year = String(now.getUTCFullYear());
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const storageKey = path.posix.join(
      year,
      month,
      `${randomUUID()}${extension}`,
    );

    const targetPath = this.resolveSafePath(storageKey);
    await mkdir(path.dirname(targetPath), { recursive: true });
    await writeFile(targetPath, buffer);
    return storageKey;
  }

  async openReadStream(storageKey: string): Promise<ReadStream> {
    const targetPath = this.resolveSafePath(storageKey);
    try {
      await access(targetPath);
    } catch {
      throw new NotFoundException('Stored file content not found');
    }
    return createReadStream(targetPath);
  }

  async delete(storageKey: string): Promise<void> {
    const targetPath = this.resolveSafePath(storageKey);
    try {
      await unlink(targetPath);
    } catch {
      // Best-effort cleanup; ignore missing file
    }
  }
}
