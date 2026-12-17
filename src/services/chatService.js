
import { getApiUrl } from '../config/env';

const ENDPOINT = getApiUrl('/api/chat');

export async function sendChatMessage(messages, schemes = []) {
  let response;

  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        schemes,
      }),
      signal: AbortSignal.timeout(45000),
    });
  } catch (err) {
    if (err.name === 'TimeoutError') {
      const error = new Error('The request timed out. Please try again.');
      error.code = 'TIMEOUT';
      throw error;
    }
    const error = new Error('Network error: Unable to reach Welfora Assistant server.');
    error.code = 'NETWORK_ERROR';
    throw error;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    const error = new Error(`Server returned invalid response (status ${response.status}).`);
    error.code = 'INVALID_RESPONSE';
    error.status = response.status;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Assistant request failed with status ${response.status}`);
    error.code = data?.error || 'REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }

  if (!data?.reply || typeof data.reply !== 'string') {
    const error = new Error('Assistant returned an empty response. Please try asking again.');
    error.code = 'EMPTY_RESPONSE';
    throw error;
  }

  return data.reply;
}
