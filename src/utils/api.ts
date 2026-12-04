export function handleResponseErrors(data: unknown, response: Response): never {
  const body = typeof data === 'object' && data !== null ? data : {};
  const messages: string[] = [];

  if ('message' in body && typeof body.message === 'string' && body.message) {
    messages.push(body.message);
  }

  if ('errors' in body && Array.isArray(body.errors)) {
    for (const error of body.errors) {
      if (typeof error === 'string' && error) {
        messages.push(error);
      }
    }
  }

  throw new Error(
    messages.join('\n') || `Request failed with status ${response.status}`,
  );
}

export async function fetchEndpoint(url: string): Promise<unknown> {
  const response = await fetch(url);
  const contentType = response.headers.get('content-type');
  const data: unknown = contentType?.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    handleResponseErrors(data, response);
  }

  return data;
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to call the endpoint';
}

export function formatResult(result: unknown): string {
  return typeof result === 'string'
    ? result
    : JSON.stringify(result, null, 2);
}
