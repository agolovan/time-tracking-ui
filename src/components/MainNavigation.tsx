import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { API_ENDPOINTS } from '../config/api';
import type { RootState } from '../app/store';
import TimeEntriesEndpointContext from '../contexts/TimeEntriesEndpointContext';
import TimeEntries from './TimeEntries';
import {
  fetchEndpoint,
  formatResult,
  getErrorMessage,
} from '../utils/api';

function MainNavigation() {
  const timeEntries = useSelector(
    (state: RootState) => state.timeEntries.data,
  );
  const [departments, setDepartments] = useState<unknown>(null);
  const [departmentsError, setDepartmentsError] = useState('');
  const [departmentsLoading, setDepartmentsLoading] = useState(true);

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const data = await fetchEndpoint(API_ENDPOINTS.departments);
        setDepartments(data);
      } catch (error) {
        setDepartmentsError(getErrorMessage(error));
      } finally {
        setDepartmentsLoading(false);
      }
    };

    void loadDepartments();
  }, []);

  return (
    <section className="navigation-panel">
      <div className="endpoint-grid">
        <section className="endpoint-panel" aria-labelledby="departments-heading">
          <h2 id="departments-heading">Departments</h2>
          {departmentsLoading && <p>Loading departments...</p>}
          {departmentsError && (
            <p className="endpoint-error" role="alert">
              {departmentsError}
            </p>
          )}
          {departments !== null && (
            <pre className="endpoint-result" aria-live="polite">
              {formatResult(departments)}
            </pre>
          )}
        </section>

        <TimeEntriesEndpointContext.Provider value={API_ENDPOINTS.timeEntries}>
          <TimeEntries title="Time Entries" />
        </TimeEntriesEndpointContext.Provider>

        <section className="endpoint-panel" aria-labelledby="time-entries-result-heading">
          <h2 id="time-entries-result-heading">Time Entries Result</h2>
          {timeEntries !== null && (
            <pre className="endpoint-result" aria-live="polite">
              {formatResult(timeEntries)}
            </pre>
          )}
        </section>
      </div>
    </section>
  );
}

export default MainNavigation;
