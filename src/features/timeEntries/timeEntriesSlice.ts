import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

const initialState: { data: unknown | null } = {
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
