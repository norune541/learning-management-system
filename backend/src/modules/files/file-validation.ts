import { BadRequestException, PayloadTooLargeException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import * as path from 'node:path';
import type { UploadedFilePayload } from './dto/file.dto.js';

export type ValidatedFile = {
  originalName: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  buffer: Buffer;
};

const utf8Decoder = new TextDecoder('utf-8', { fatal: true });

function hasPrefix(buffer: Buffer, bytes: number[]): boolean {
  if (buffer.length < bytes.length) {
    return false;
  }
  return bytes.every((byte, index) => buffer[index] === byte);
}

function isValidUtf8Text(buffer: Buffer): boolean {
  if (buffer.includes(0)) {
    return false;
  }
  try {
    utf8Decoder.decode(buffer);
    return true;
  } catch {
    return false;
  }
}

function normalizeMime(mimetype: string): string {
  return mimetype.split(';')[0]?.trim().toLowerCase() ?? '';
}

function sanitizeOriginalName(rawName: string): string {
  const normalizedSlashes = rawName.replace(/\\/g, '/');
  const base = path.posix.basename(normalizedSlashes);
  const cleaned = [...base]
    .filter((char) => {
      const code = char.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join('')
    .trim();
  return cleaned.slice(0, 180);
}

export function validateUploadedFile(
  file: UploadedFilePayload | undefined,
  maxBytes: number,
): ValidatedFile {
  if (!file) {
    throw new BadRequestException('File is required');
  }

  const sizeBytes = file.buffer?.length ?? file.size ?? 0;
  if (sizeBytes === 0) {
    throw new BadRequestException('Uploaded file must not be empty');
  }

  if (file.size > maxBytes || sizeBytes > maxBytes) {
    throw new PayloadTooLargeException(
      `File size exceeds the ${Math.floor(maxBytes / (1024 * 1024))} MB limit`,
    );
  }

  const originalName = sanitizeOriginalName(file.originalname || '');
  const extension = path.posix.extname(originalName).toLowerCase();
  const mime = normalizeMime(file.mimetype || '');

  if (!originalName || !extension) {
    throw new BadRequestException('File must have a valid name and extension');
  }

  let canonicalMime: string | null = null;

  switch (extension) {
    case '.pdf': {
      const allowedMimes = ['application/pdf', 'application/x-pdf'];
      if (
        allowedMimes.includes(mime) &&
        hasPrefix(file.buffer, [0x25, 0x50, 0x44, 0x46, 0x2d])
      ) {
        canonicalMime = 'application/pdf';
      }
      break;
    }
    case '.docx': {
      const allowedMimes = [
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/zip',
        'application/octet-stream',
      ];
      if (
        allowedMimes.includes(mime) &&
        hasPrefix(file.buffer, [0x50, 0x4b, 0x03, 0x04])
      ) {
        canonicalMime =
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      }
      break;
    }
    case '.png': {
      if (
        mime === 'image/png' &&
        hasPrefix(file.buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      ) {
        canonicalMime = 'image/png';
      }
      break;
    }
    case '.jpg':
    case '.jpeg': {
      const allowedMimes = ['image/jpeg', 'image/pjpeg'];
      if (
        allowedMimes.includes(mime) &&
        hasPrefix(file.buffer, [0xff, 0xd8, 0xff])
      ) {
        canonicalMime = 'image/jpeg';
      }
      break;
    }
    case '.txt': {
      const allowedMimes = ['text/plain', 'application/octet-stream'];
      if (allowedMimes.includes(mime) && isValidUtf8Text(file.buffer)) {
        canonicalMime = 'text/plain';
      }
      break;
    }
    case '.ino': {
      const allowedMimes = [
        'text/plain',
        'text/x-arduino',
        'text/x-c++src',
        'text/x-csrc',
        'application/octet-stream',
      ];
      if (allowedMimes.includes(mime) && isValidUtf8Text(file.buffer)) {
        canonicalMime = 'text/plain';
      }
      break;
    }
    default:
      break;
  }

  if (!canonicalMime) {
    throw new BadRequestException(
      'Unsupported or invalid file. Allowed formats: PDF, DOCX, PNG, JPEG, TXT, INO',
    );
  }

  const sha256 = createHash('sha256').update(file.buffer).digest('hex');

  return {
    originalName,
    extension,
    mimeType: canonicalMime,
    sizeBytes,
    sha256,
    buffer: file.buffer,
  };
}
