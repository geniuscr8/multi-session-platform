import { AppError } from '../../shared/errors.js';
import type { FileSystemPort, RandomSource } from '../platform/types.js';
import { readEncrypted, writeEncrypted } from '../security/envelope.js';
import type { KeyId } from '../security/encryption.js';

/**
 * One-store plaintext → encrypted migration (plan Phase 17). Idempotent:
 * safe to retry after a crash. The plaintext file is deleted only after
 * the encrypted file decrypts and matches. If both exist and differ, a
 * conflict is reported and nothing is deleted.
 */
export interface EncryptionMigrationOptions {
  fs: FileSystemPort;
  random: RandomSource;
  plaintextFile: string;
  encryptedFile: string;
  keyId: KeyId;
  key: Uint8Array;
  /** Throws when the plaintext content is invalid (do not migrate garbage). */
  validate(plaintext: string): void;
}

export type MigrationOutcome = 'migrated' | 'already-migrated' | 'nothing';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export async function migratePlaintextToEncrypted(
  options: EncryptionMigrationOptions,
): Promise<MigrationOutcome> {
  const { fs, random, plaintextFile, encryptedFile, keyId, key, validate } = options;
  const deps = { fs, random };

  const plainExists = await fs.exists(plaintextFile);
  const encExists = await fs.exists(encryptedFile);

  if (!plainExists) return encExists ? 'already-migrated' : 'nothing';

  const plaintext = await fs.readText(plaintextFile);
  validate(plaintext);

  if (encExists) {
    const existing = await readEncrypted(encryptedFile, keyId, key, deps);
    if (existing !== null && decoder.decode(existing) === plaintext) {
      await fs.remove(plaintextFile);
      return 'already-migrated';
    }
    throw new AppError(
      'STORE_CORRUPT',
      'plaintext and encrypted store differ; refusing to delete plaintext',
    );
  }

  await writeEncrypted(encryptedFile, keyId, key, encoder.encode(plaintext), deps);

  // Verify before deleting the only other copy.
  const verified = await readEncrypted(encryptedFile, keyId, key, deps);
  if (verified === null || decoder.decode(verified) !== plaintext) {
    throw new AppError('STORE_WRITE_FAILED', 'encrypted store failed verification');
  }
  await fs.remove(plaintextFile);
  return 'migrated';
}
