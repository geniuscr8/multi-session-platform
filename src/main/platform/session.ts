import { session } from 'electron';
import type { SessionPort } from './types.js';

export function createSessionAdapter(): SessionPort {
  return {
    fromPartition: (partition) => session.fromPartition(partition),
  };
}
