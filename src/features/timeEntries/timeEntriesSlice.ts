import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface TimeEntriesState {
  data: unknown | null;
}

const initialState: TimeEntriesState = {
  data: null,
};

const timeEntriesSlice = createSlice({
  name: 'timeEntries',
  initialState,
  reducers: {
    setTimeEntries(state, action: PayloadAction<unknown | null>) {
      state.data = action.payload;
    },
  },
});

export const { setTimeEntries } = timeEntriesSlice.actions;
export default timeEntriesSlice.reducer;
