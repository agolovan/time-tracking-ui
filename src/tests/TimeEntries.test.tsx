import { configureStore } from '@reduxjs/toolkit';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Provider } from 'react-redux';
import timeEntriesReducer from '../features/timeEntries/timeEntriesSlice';
import TimeEntriesEndpointContext from '../contexts/TimeEntriesEndpointContext';
import TimeEntries from '../components/TimeEntries';

const endpoint = '/api/timeentries';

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
    expect(await screen.findByText(/Sample entry/)).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Time Entries Result (1)' }),
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(endpoint);
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Load Time Entries' }).hasAttribute('disabled'),
      ).toBe(false);
    });
  });

  it('filters time entries by department on the client', async () => {
    const entries = [
      { id: 1, department: 'Engineering' },
      { id: 2, department: 'QA' },
    ];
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

    fireEvent.change(screen.getByRole('textbox', { name: 'Department' }), {
      target: { value: 'QA' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Load Time Entries' }));

    await waitFor(() => {
      expect(store.getState().timeEntries.data).toEqual([entries[1]]);
    });
    expect(
      screen.getByRole('heading', { name: 'Time Entries Result (1)' }),
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(endpoint);
    expect(screen.getByText(/QA/)).toBeTruthy();
    expect(screen.queryByText(/Engineering/)).toBeNull();
  });

  it('shows a message when no entries match the department', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([{ id: 1, department: 'QA' }]), {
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

    fireEvent.change(screen.getByRole('textbox', { name: 'Department' }), {
      target: { value: 'Unknown Department' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Load Time Entries' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'No time entries found for department "Unknown Department".',
    );
    await waitFor(() => {
      expect(store.getState().timeEntries.data).toEqual([]);
    });
    expect(
      screen.getByRole('heading', { name: 'Time Entries Result (0)' }),
    ).toBeTruthy();
  });
});
