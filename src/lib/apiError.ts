import axios from 'axios';

export function apiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.error?.message;
    if (typeof message === 'string' && message.length > 0) return message;
  }
  return fallback;
}

export function apiErrorStatus(error: unknown) {
  if (axios.isAxiosError(error)) return error.response?.status;
  return undefined;
}
