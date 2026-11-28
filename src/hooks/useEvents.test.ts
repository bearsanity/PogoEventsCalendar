import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { sampleFeed } from '../test/fixtures';
import { useEvents } from './useEvents';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useEvents', () => {
  it('starts loading, then returns the parsed events', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(sampleFeed));
    const { result } = renderHook(() => useEvents('https://example.test/events.json'));

    expect(result.current.state.status).toBe('loading');
    await waitFor(() => expect(result.current.state.status).toBe('success'));
    expect(result.current.state.status === 'success' && result.current.state.events).toHaveLength(
      15,
    );
    expect(fetchMock).toHaveBeenCalledWith('https://example.test/events.json', expect.anything());
  });

  it('reports HTTP errors and recovers on retry', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({}, 503))
      .mockResolvedValueOnce(jsonResponse(sampleFeed));
    const { result } = renderHook(() => useEvents('https://example.test/events.json'));

    await waitFor(() => expect(result.current.state.status).toBe('error'));
    expect(result.current.state).toEqual({
      status: 'error',
      message: 'The event server responded with 503.',
    });

    act(() => result.current.retry());
    expect(result.current.state.status).toBe('loading');
    await waitFor(() => expect(result.current.state.status).toBe('success'));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('reports network failures and malformed data', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const { result } = renderHook(() => useEvents('https://example.test/a.json'));
    await waitFor(() =>
      expect(result.current.state).toEqual({ status: 'error', message: 'Failed to fetch' }),
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(jsonResponse({ not: 'an array' }));
    act(() => result.current.retry());
    await waitFor(() =>
      expect(result.current.state).toEqual({
        status: 'error',
        message: 'Unexpected event data format',
      }),
    );
  });
});
