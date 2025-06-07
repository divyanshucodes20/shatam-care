class ErrorHandler extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ErrorHandler';
    
    // This is needed to properly capture the stack trace
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ErrorHandler;
