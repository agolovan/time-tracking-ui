import { useContext, useState } from 'react';
import TimeEntriesEndpointContext from '../contexts/TimeEntriesEndpointContext';
import {
  fetchEndpoint,
  formatResult,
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

  const [timeEntries, setTimeEntries] = useState<unknown>(null);
  const [timeEntriesError, setTimeEntriesError] = useState('');
  const [timeEntriesLoading, setTimeEntriesLoading] = useState(false);

  const loadTimeEntries = async () => {
    setTimeEntriesLoading(true);
    setTimeEntriesError('');
    setTimeEntries(null);

    try {
      const data = await fetchEndpoint(endpoint);
      setTimeEntries(data);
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
      {timeEntries !== null && (
        <pre className="endpoint-result" aria-live="polite">
          {formatResult(timeEntries)}
        </pre>
      )}
    </section>
  );
}

export default TimeEntries;
