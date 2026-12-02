import { test, expect } from '@playwright/test';
import { Logger } from '../../utils/Logger';

test.describe('Security Redaction Utility Tests', () => {
  test('should redact sensitive keys in nested objects and arrays', () => {
    const rawData = {
      username: 'test_user',
      password: 'SUPER_SECRET_PASSWORD',
      nested: {
        apiKey: 'sk-1234567890abcdef',
        tokens: ['token_abc', 'token_xyz'],
        deep: {
          clientSecret: 'secret_val_999',
          normalField: 'safe_value',
        },
      },
    };

    const sanitized = Logger.redact(rawData);

    expect(sanitized.username).toBe('test_user');
    expect(sanitized.password).toBe('[REDACTED]');
    expect(sanitized.nested.apiKey).toBe('[REDACTED]');
    expect(sanitized.nested.tokens).toBe('[REDACTED]');
    expect(sanitized.nested.deep.clientSecret).toBe('[REDACTED]');
    expect(sanitized.nested.deep.normalField).toBe('safe_value');
  });

  test('should handle Error objects, stacks, and causes', () => {
    const causeError = new Error('Root cause with token=secret_token_123');
    const primaryError = new Error('Primary failure with password: my_password_xyz');
    (primaryError as any).cause = causeError;
    (primaryError as any).authorization = 'Bearer secret_jwt_token';

    const redactedError = Logger.redact(primaryError);

    expect(redactedError.message).toContain('[REDACTED]');
    expect(redactedError.message).not.toContain('my_password_xyz');
    expect(redactedError.cause.message).toContain('[REDACTED]');
    expect(redactedError.cause.message).not.toContain('secret_token_123');
    expect(redactedError.authorization).toBe('[REDACTED]');
  });

  test('should handle circular references safely without throwing', () => {
    const circularObj: any = {
      name: 'root',
      secret: 'top_secret_key',
    };
    circularObj.self = circularObj;

    const sanitized = Logger.redact(circularObj);

    expect(sanitized.name).toBe('root');
    expect(sanitized.secret).toBe('[REDACTED]');
    expect(sanitized.self).toBe('[Circular Reference: redacted]');

    // Verify it is fully JSON serializable
    const jsonString = JSON.stringify(sanitized);
    expect(jsonString).toBeDefined();
    expect(jsonString).not.toContain('top_secret_key');
  });

  test('should redact embedded secrets in free-text strings', () => {
    const freeText = 'Failed request with authorization: Bearer sk_live_987654321 and password = super_secret_pass';
    const sanitizedText = Logger.redact(freeText);

    expect(sanitizedText).toContain('[REDACTED]');
    expect(sanitizedText).not.toContain('sk_live_987654321');
    expect(sanitizedText).not.toContain('super_secret_pass');
  });
});
