import { useContext, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../app/store';
import TimeEntriesEndpointContext from '../contexts/TimeEntriesEndpointContext';
import { setTimeEntries } from '../features/timeEntries/timeEntriesSlice';
import {
  fetchEndpoint,
  formatResult,
  getErrorMessage,
} from '../utils/api';

interface TimeEntriesProps {
  title: string;
}

function belongsToDepartment(entry: unknown, departmentName: string): boolean {
  return (
    typeof entry === 'object' &&
    entry !== null &&
    'department' in entry &&
    typeof entry.department === 'string' &&
    entry.department.trim().toLowerCase() === departmentName.toLowerCase()
  );
}

const TimeEntries = ({ title }: TimeEntriesProps) => {
  const endpoint = useContext(TimeEntriesEndpointContext);
  if (endpoint === undefined) {
    throw new Error('TimeEntries must be rendered within a TimeEntriesEndpointContext provider.');
  }

  const dispatch = useDispatch<AppDispatch>();
  const timeEntries = useSelector(
    (state: RootState) => state.timeEntries.data,
  );
  const timeEntryCount = Array.isArray(timeEntries) ? timeEntries.length : null;
  const [department, setDepartment] = useState('');
  const [timeEntriesError, setTimeEntriesError] = useState('');
  const [timeEntriesLoading, setTimeEntriesLoading] = useState(false);

  const loadTimeEntries = async () => {
    const departmentName = department.trim();

    setTimeEntriesLoading(true);
    setTimeEntriesError('');
    dispatch(setTimeEntries(null));

    try {
      const data = await fetchEndpoint(endpoint);
      if (departmentName) {
        if (!Array.isArray(data)) {
          throw new Error('Unable to filter time entries because the API response is not a list.');
        }

        const filteredEntries = data.filter((entry) =>
          belongsToDepartment(entry, departmentName),
        );
        dispatch(setTimeEntries(filteredEntries));

        if (filteredEntries.length === 0) {
          setTimeEntriesError(`No time entries found for department "${departmentName}".`);
        }
      } else {
        dispatch(setTimeEntries(data));
      }
    } catch (error) {
      setTimeEntriesError(getErrorMessage(error));
    } finally {
      setTimeEntriesLoading(false);
    }
  };

  return (
    <section className="endpoint-panel" aria-labelledby="time-entries-heading">
      <h2 id="time-entries-heading">{title}</h2>
      <div className="department-field">
        <label htmlFor="department-name">Department</label>
        <input
          id="department-name"
          className="department-input"
          type="text"
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          placeholder="Leave blank for all departments"
        />
      </div>
      <button
        type="button"
        className="nav-button"
        disabled={timeEntriesLoading}
        onClick={loadTimeEntries}
      >
        {timeEntriesLoading ? 'Loading...' : 'Load Time Entries'}
      </button>
      <div className="time-entries-result" aria-labelledby="time-entries-result-heading">
        <h3 id="time-entries-result-heading">
          Time Entries Result
          {timeEntryCount !== null && ` (${timeEntryCount})`}
        </h3>
        {timeEntries !== null && (
          <pre className="endpoint-result" aria-live="polite">
            {formatResult(timeEntries)}
          </pre>
        )}
      </div>
      {timeEntriesError && (
        <p className="endpoint-error" role="alert">
          {timeEntriesError}
        </p>
      )}
    </section>
  );
}

export default TimeEntries;
