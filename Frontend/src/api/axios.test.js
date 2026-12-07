import { beforeEach, describe, expect, it, vi } from 'vitest';
import api, { clearStoredSession } from './axios';

describe('api axios client', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('attaches Bearer token from localStorage to outgoing requests', async () => {
    localStorage.setItem('token', 'jwt-123');
    const requestHandler = api.interceptors.request.handlers[0].fulfilled;

    const config = await requestHandler({ headers: {} });

    expect(config.headers.Authorization).toBe('Bearer jwt-123');
  });

  it('clears session and redirects to /login on 401 for non-auth endpoints', async () => {
    localStorage.setItem('token', 'expired-token');
    localStorage.setItem('username', 'admin');
    localStorage.setItem('role', 'ADMIN');

    const assignMock = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { assign: assignMock },
      writable: true,
    });

    const responseErrorHandler = api.interceptors.response.handlers[0].rejected;
    const error = {
      config: { url: '/tasks' },
      response: { status: 401 },
    };

    await expect(responseErrorHandler(error)).rejects.toBe(error);
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('username')).toBeNull();
    expect(localStorage.getItem('role')).toBeNull();
    expect(assignMock).toHaveBeenCalledWith('/login');
  });

  it('does not clear session or redirect on 401 for /auth/login', async () => {
    localStorage.setItem('token', 'existing');
    const assignMock = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { assign: assignMock },
      writable: true,
    });

    const responseErrorHandler = api.interceptors.response.handlers[0].rejected;
    const error = {
      config: { url: '/auth/login' },
      response: { status: 401 },
    };

    await expect(responseErrorHandler(error)).rejects.toBe(error);
    expect(localStorage.getItem('token')).toBe('existing');
    expect(assignMock).not.toHaveBeenCalled();
  });

  it('clearStoredSession removes token, username, and role', () => {
    localStorage.setItem('token', 't');
    localStorage.setItem('username', 'u');
    localStorage.setItem('role', 'USER');

    clearStoredSession();

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('username')).toBeNull();
    expect(localStorage.getItem('role')).toBeNull();
  });
});
