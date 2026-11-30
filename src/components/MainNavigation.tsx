import { useEffect, useState } from 'react'
import { API_ENDPOINTS } from '../config/api'

function handleResponseErrors(data: unknown, response: Response): never {
  const body = typeof data === 'object' && data !== null ? data : {}
  const messages: string[] = []

  if ('message' in body && typeof body.message === 'string' && body.message) {
    messages.push(body.message)
  }

  if ('errors' in body && Array.isArray(body.errors)) {
    for (const error of body.errors) {
      if (typeof error === 'string' && error) {
        messages.push(error)
      }
    }
  }

  throw new Error(
    messages.join('\n') || `Request failed with status ${response.status}`,
  )
}

async function fetchEndpoint(url: string): Promise<unknown> {
  const response = await fetch(url)
  const contentType = response.headers.get('content-type')
  const data: unknown = contentType?.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    handleResponseErrors(data, response)
  }

  return data
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to call the endpoint'
}

function formatResult(result: unknown): string {
  return typeof result === 'string'
    ? result
    : JSON.stringify(result, null, 2)
}

function MainNavigation() {
  const [departments, setDepartments] = useState<unknown>(null)
  const [departmentsError, setDepartmentsError] = useState('')
  const [departmentsLoading, setDepartmentsLoading] = useState(true)
  const [timeEntries, setTimeEntries] = useState<unknown>(null)
  const [timeEntriesError, setTimeEntriesError] = useState('')
  const [timeEntriesLoading, setTimeEntriesLoading] = useState(false)

  useEffect(() => {
    let active = true

    async function loadDepartments() {
      try {
        const data = await fetchEndpoint(API_ENDPOINTS.departments)
        if (active) {
          setDepartments(data)
        }
      } catch (error) {
        if (active) {
          setDepartmentsError(getErrorMessage(error))
        }
      } finally {
        if (active) {
          setDepartmentsLoading(false)
        }
      }
    }

    void loadDepartments()

    return () => {
      active = false
    }
  }, [])

  const loadTimeEntries = async () => {
    setTimeEntriesLoading(true)
    setTimeEntriesError('')
    setTimeEntries(null)

    try {
      const data = await fetchEndpoint(API_ENDPOINTS.timeEntries)
      setTimeEntries(data)
    } catch (error) {
      setTimeEntriesError(getErrorMessage(error))
    } finally {
      setTimeEntriesLoading(false)
    }
  }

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

        <section className="endpoint-panel" aria-labelledby="time-entries-heading">
          <h2 id="time-entries-heading">Time Entries</h2>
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
      </div>
    </section>
  )
}

export default MainNavigation
