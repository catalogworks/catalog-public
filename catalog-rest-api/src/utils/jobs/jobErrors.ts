import type { JobError } from "../../constants/jobErrors";

export class CustomError extends Error {
  messageText: string;
  code: JobError;

  constructor(code: JobError, message: string) {
    super(code);
    this.messageText = message;
    this.code = code;
  }
}
