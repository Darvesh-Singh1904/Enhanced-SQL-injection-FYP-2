import { Scan } from '../../entities/Scan';

// Local app client.
// This keeps the copied UI decoupled from any hosted backend while preserving a
// clear seam for future API work: swap these methods with real HTTP calls later.
export const appClient = {
  entities: {
    Scan
  }
};
