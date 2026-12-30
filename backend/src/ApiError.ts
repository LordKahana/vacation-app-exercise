/** An error the user should see, such as "Wrong email or password". Any other error is shown as a plain 500. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
