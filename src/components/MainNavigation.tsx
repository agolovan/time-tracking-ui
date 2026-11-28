import { useState } from 'react'

function MainNavigation() {
  const [result, setResult] = useState<unknown>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState('')

  // This function is used to call the API endpoints and handle the response
  const runEndpoint = async (name: string, url: string) => {
    setLoading(name)
    setError('')
    setResult(null)

    try {
      const response = await fetch(url)

      const contentType = response.headers.get('content-type')
      const data: unknown = contentType?.includes('application/json')
        ? await response.json()
        : await response.text()

      if (!response.ok) {
        HandleErrors(data, response)
      }

      setResult(data)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to call the endpoint',
      )
    } finally {
      setLoading('')
    }
  }

  const HandleErrors = (data: unknown, response: Response) => {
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
        messages.join('\n') || `Request failed with status ${response.status}`
      )
    }

  return (
    <section className="navigation-panel">
      <nav className="navigation" aria-label="Main navigation">
        <button
          type="button"
          className="nav-button"
          disabled={loading !== ''}
          onClick={() => runEndpoint('Departments', '/api/Departments')}
        >
          {loading === 'Departments' ? 'Loading...' : 'Departments'}
        </button>
        <button
          type="button"
          className="nav-button"
          disabled={loading !== ''}
          onClick={() => runEndpoint('Time Entries', '/api/timeentries')}
        >
          {loading === 'Time Entries' ? 'Loading...' : 'Time Entries'}
        </button>
      </nav>

      {error && <p className="endpoint-error" role="alert">{error}</p>}
      {result !== null && (
        <pre className="endpoint-result" aria-live="polite">
          {typeof result === 'string' ? result : JSON.stringify(result, null, 2)}
        </pre>
      )}
    </section>
  )
}

export default MainNavigation
