import '@testing-library/jest-dom';
import { vi } from 'vitest';

vi.mock('next-auth', () => ({
  default: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
  handlers: {},
}));

