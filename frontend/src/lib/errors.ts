import { ApiError } from '../api/client';

export const getErrorMessage = (error: unknown): string =>
  error instanceof ApiError
    ? error.message
    : 'Something went wrong. Please try again in a moment.';
