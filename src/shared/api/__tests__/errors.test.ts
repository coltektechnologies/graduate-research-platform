import { describe, expect, it } from 'vitest';
import { errorMessage, messageForCode } from '../errors';
import { ApiError } from '../types';

describe('messageForCode', () => {
  it('uses the readable text for a known code', () => {
    expect(messageForCode('CONCURRENT_MODIFICATION', 409, 'revision mismatch')).not.toBe('revision mismatch');
  });

  it('falls back to the server message, then to the status', () => {
    expect(messageForCode('SOMETHING_NEW', 400, 'Pick a date first.')).toBe('Pick a date first.');
    expect(messageForCode('SOMETHING_NEW', 403)).toBe('You do not have permission to do this.');
    expect(messageForCode('SOMETHING_NEW', 418)).toBe('Something went wrong. Try again.');
  });

  it('explains a stale recent verification, which the backend sends as FORBIDDEN', () => {
    expect(messageForCode('FORBIDDEN', 403, 'Sign in again for recent verification')).toMatch(/fresh sign-in/);
  });

  it('never shows raw text for server faults without a message', () => {
    expect(messageForCode('SOMETHING_NEW', 503)).toMatch(/\w/);
    expect(messageForCode('SOMETHING_NEW', 503)).not.toBe('Something went wrong. Try again.');
  });
});

describe('errorMessage', () => {
  it('adds the request reference to server faults only', () => {
    const fault = new ApiError({ status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'Server problem.', requestId: 'req-1' });
    const denied = new ApiError({ status: 403, code: 'FORBIDDEN', message: 'No access.', requestId: 'req-2' });
    expect(errorMessage(fault)).toBe('Server problem. (Reference: req-1)');
    expect(errorMessage(denied)).toBe('No access.');
  });

  it('handles plain errors and other values', () => {
    expect(errorMessage(new Error('Plain'))).toBe('Plain');
    expect(errorMessage('text')).toBe('text');
  });
});
