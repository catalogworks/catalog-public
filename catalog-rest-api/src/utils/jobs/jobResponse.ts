import { t } from "elysia";

export const JOB_ROUTE_RESPONSE = {
  200: t.Object({
    jobId: t.String(),
  }),
  400: t.Object({
    jobId: t.Optional(t.String()),
    error: t.String(),
    errorCode: t.Optional(t.String()),
  }),
  401: t.Object({
    error: t.String(),
  }),
  500: t.Object({
    error: t.String(),
  }),
};

const ERROR_DETAILS = {
  401: {
    description: "Unauthorized",
    content: {
      "application/json": {
        schema: t.Object({
          error: t.String(),
        }),
      },
    },
  },
  500: {
    description: "Internal server error",
    content: {
      "application/json": {
        schema: t.Object({
          error: t.String(),
        }),
      },
    },
  },
};

export const JOB_ROUTE_RESPONSE_DETAIL = {
  200: {
    description: "The id of the upload job",
    content: {
      "application/json": {
        schema: t.Object({
          jobId: t.String(),
        }),
      },
    },
  },
  400: {
    description: "Bad request",
    content: {
      "application/json": {
        schema: t.Object({
          jobId: t.Optional(t.String()),
          error: t.String(),
          errorCode: t.Optional(t.String()),
        }),
      },
    },
  },
  ...ERROR_DETAILS,
};

export const REMOVE_JOBS_ROUTE_RESPONSE = {
  200: t.Object({
    success: t.Boolean(),
  }),
  400: t.Object({
    error: t.String(),
    errorCode: t.Optional(t.String()),
  }),
  401: t.Object({
    error: t.String(),
  }),
  500: t.Object({
    error: t.String(),
  }),
};

export const REMOVE_JOBS_ROUTE_RESPONSE_DETAIL = {
  200: {
    description: "Whether we successfully removed a list of jobs",
    content: {
      "application/json": {
        schema: t.Object({
          success: t.Boolean(),
        }),
      },
    },
  },
  400: {
    description: "Bad request",
    content: {
      "application/json": {
        schema: t.Object({
          error: t.String(),
          errorCode: t.Optional(t.String()),
        }),
      },
    },
  },
  ...ERROR_DETAILS,
};
