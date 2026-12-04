import { useContext, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../app/store';
import TimeEntriesEndpointContext from '../contexts/TimeEntriesEndpointContext';
import { setTimeEntries } from '../features/timeEntries/timeEntriesSlice';
import {
  fetchEndpoint,
  getErrorMessage,
} from '../utils/api';

interface TimeEntriesProps {
  title: string;
}

const TimeEntries = ({ title }: TimeEntriesProps) => {
  const endpoint = useContext(TimeEntriesEndpointContext);
  if (endpoint === undefined) {
    throw new Error('TimeEntries must be rendered within a TimeEntriesEndpointContext provider.');
  }

  const dispatch = useDispatch<AppDispatch>();
  const [timeEntriesError, setTimeEntriesError] = useState('');
  const [timeEntriesLoading, setTimeEntriesLoading] = useState(false);

  const loadTimeEntries = async () => {
    setTimeEntriesLoading(true);
    setTimeEntriesError('');
    dispatch(setTimeEntries(null));

    try {
      const data = await fetchEndpoint(endpoint);
      dispatch(setTimeEntries(data));
    } catch (error) {
      setTimeEntriesError(getErrorMessage(error));
    } finally {
      setTimeEntriesLoading(false);
    }
  };

  return (
    <section className="endpoint-panel" aria-labelledby="time-entries-heading">
      <h2 id="time-entries-heading">{title}</h2>
      <button
        type="button"
        className="nav-button"
        disabled={timeEntriesLoading}
        onClick={loadTimeEntries}
      >
        {timeEntriesLoading ? 'Loading...' : 'Load Time Entries'}
      </button>
      {timeEntriesError && (
        <p className="endpoint-error" role="alert">
          {timeEntriesError}
        </p>
      )}
    </section>
  );
}

export default TimeEntries;
