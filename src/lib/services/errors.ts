export class ServiceError extends Error {
  statusCode: number;
  fieldErrors?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode: number = 400,
    fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ServiceError";
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}
