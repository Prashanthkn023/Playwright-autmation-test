export class Logger {
  static redact(data: any, visited = new WeakSet()): any {
    if (data === null || data === undefined) {
      return data;
    }

    const sensitiveKeyRegex = /^(password|token|api[_-]?key|secret|authorization|cookie|otp|credential|auth|client[_-]?secret|access[_-]?token|refresh[_-]?token)/i;

    // Primitives
    if (typeof data !== 'object') {
      if (typeof data === 'string') {
        // Redact key-value patterns in free text, including Bearer tokens and values after colon/equals
        return data
          .replace(
            /((?:password|token|api[_-]?key|secret|authorization|cookie|otp|credential|auth|client[_-]?secret|access[_-]?token|refresh[_-]?token)[\s\w_:\-\/\.]*[:=]\s*)(?:Bearer\s+)?([^\s&,]+)/gi,
            '$1[REDACTED]'
          )
          .replace(
            /(Bearer\s+)([a-zA-Z0-9_\-\.]{10,})/gi,
            '$1[REDACTED]'
          );
      }
      return data;
    }

    // Circular reference check
    if (visited.has(data)) {
      return '[Circular Reference: redacted]';
    }
    visited.add(data);

    // Error object handling
    if (data instanceof Error) {
      const redactedError = new Error(Logger.redact(data.message, visited));
      redactedError.name = data.name;
      if (data.stack) {
        redactedError.stack = Logger.redact(data.stack, visited);
      }
      if ('cause' in data && data.cause !== undefined) {
        (redactedError as any).cause = Logger.redact(data.cause, visited);
      }
      // Copy custom properties
      for (const key of Object.getOwnPropertyNames(data)) {
        if (key !== 'message' && key !== 'stack' && key !== 'name' && key !== 'cause') {
          if (sensitiveKeyRegex.test(key)) {
            (redactedError as any)[key] = '[REDACTED]';
          } else {
            try {
              (redactedError as any)[key] = Logger.redact((data as any)[key], visited);
            } catch {
              (redactedError as any)[key] = '[RedactedProperty]';
            }
          }
        }
      }
      return redactedError;
    }

    // Date, RegExp, etc.
    if (data instanceof Date || data instanceof RegExp) {
      return data;
    }

    // Array handling
    if (Array.isArray(data)) {
      return data.map(item => Logger.redact(item, visited));
    }

    // Plain object handling
    const sanitizedObj: Record<string, any> = {};

    for (const key of Object.keys(data)) {
      if (sensitiveKeyRegex.test(key)) {
        sanitizedObj[key] = '[REDACTED]';
      } else {
        try {
          sanitizedObj[key] = Logger.redact(data[key], visited);
        } catch {
          sanitizedObj[key] = '[RedactedProperty]';
        }
      }
    }

    return sanitizedObj;
  }

  static info(message: string) {
    console.log(`[INFO] ${Logger.redact(message)}`);
  }

  static pass(message: string) {
    console.log(`✅ ${Logger.redact(message)}`);
  }

  static fail(message: string) {
    console.log(`❌ ${Logger.redact(message)}`);
  }
}
