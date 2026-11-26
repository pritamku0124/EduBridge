// Throw this anywhere in a route to send a specific status + friendly message.
// The error handler middleware turns it into a JSON response.
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
