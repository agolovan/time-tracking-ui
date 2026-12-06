import { configureStore } from '@reduxjs/toolkit';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Provider } from 'react-redux';
import timeEntriesReducer from '../features/timeEntries/timeEntriesSlice';
import TimeEntriesEndpointContext from '../contexts/TimeEntriesEndpointContext';
import TimeEntries from './TimeEntries';

const endpoint = '/api/time-entries';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('TimeEntries', () => {
  it('fetches time entries and stores the response', async () => {
    const entries = [{ id: 1, description: 'Sample entry' }];
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(entries), {
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const store = configureStore({
      reducer: { timeEntries: timeEntriesReducer },
    });

    render(
      <Provider store={store}>
        <TimeEntriesEndpointContext.Provider value={endpoint}>
          <TimeEntries title="Recent time entries" />
        </TimeEntriesEndpointContext.Provider>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Load Time Entries' }));

    await waitFor(() => {
      expect(store.getState().timeEntries.data).toEqual(entries);
    });
    expect(fetchMock).toHaveBeenCalledWith(endpoint);
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Load Time Entries' }).hasAttribute('disabled'),
      ).toBe(false);
    });
  });
});
