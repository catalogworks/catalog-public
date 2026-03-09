import { Elysia, ElysiaFile } from "elysia"
import { opentelemetry } from '@elysiajs/opentelemetry';
import * as Sentry from "@sentry/bun"

const strippedFile: ElysiaFile = {
    path: 'stripped',
    value: 'stripped',
    stats: undefined,
    type: 'stripped',
    length: 0,
}

/**
 * Check if a value is a file object
 * @param value the body value to check
 * @returns whether the value is a file object
 */
const isFileObject = (value: unknown): boolean => {
    if (!value || typeof value !== 'object') return false;

    if (value instanceof ElysiaFile || value instanceof File) return true;

    if ('name' in value && 'size' in value && 'type' in value) {
        if (
            'lastModified' in value ||
            'arrayBuffer' in value ||
            'stream' in value ||
            'slice' in value
        ) {
            return true;
        }
    }
    return false;
}

/**
 * Recursively strip file objects from input data
 * @param data input data to strip files from
 * @returns input data with all file objects replaced with a stripped file object
 */
const stripFilesRecursive = (data: unknown): unknown => {
    // handle primitives
    if (data === null || data === undefined) return data;
    if (typeof data !== 'object') return data;

    if (Array.isArray(data)) {
        return data.map(item => stripFilesRecursive(item))
    }

    // handle file objects
    if (isFileObject(data)) {
        return strippedFile
    }

    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(data)) {
        const isLikelyFileField = [
            'audioFile', 'imageFile', 'file',
            'audioFileChunk', 'imageFileChunk', 'fileChunk',
        ].some(fileKey => key === fileKey)

        if (isLikelyFileField && value && typeof value === 'object') {
            if ('stats' in value || 'type' in value || 'length' in value) {
                result[key] = strippedFile
                continue;
            }
        }

        result[key] = stripFilesRecursive(value);
    }
    return result;
}

/**
 * Configuration options for the Sentry error capture middleware
 */
interface SentryRouteErrorCaptureConfig {
    /**
     * Optional flag to capture body validation errors
     */
    captureValidationErrors?: boolean
    /**
     * Optional flag to capture body parse errors
     */
    captureParseErrors?: boolean
    /**
     * Optional flag to include request details in the Sentry error report
     */
    includeRequestDetails?: boolean
    /**
     * Optional flag to include request bodies in the Sentry error report
     */
    includeBodies?: boolean
    /**
     * Optional flag to strip file objects from request bodies
     */
    stripFilesFromBodies?: boolean
    /**
     * Optional custom error handler function
     */
    customErrorHandler?: (code: number | "UNKNOWN" | "VALIDATION" | "NOT_FOUND" | "PARSE" | "INTERNAL_SERVER_ERROR" | "INVALID_COOKIE_SIGNATURE", error: unknown, set: unknown) => unknown
}

/**
 * Sentry error handler middleware plugin for Elysia
 * @param options Options for configuring the error capture
 * @returns Elysia error handler middleware plugin
 */
export const sentryRouteErrorCapture = (options: SentryRouteErrorCaptureConfig = {}) => {

    return new Elysia({
        name: "Service.sentryRouteErrorCapture",
    })
        .use(opentelemetry())
        .onError(
            { as: 'global' },
            ({ code, error, set, path, request, body, query, headers }) => {
                if (options.customErrorHandler) {
                    return options.customErrorHandler(code, error, set)
                }

                if (
                    (code === "VALIDATION" && options.captureValidationErrors !== false) ||
                    (code === "PARSE" && options.captureParseErrors !== false) ||
                    (code !== 'VALIDATION' && code !== 'PARSE')
                ) {

                    Sentry.withScope(scope => {
                        scope.setTag('errorCode', code)
                        scope.setExtras({
                            code: code,
                            path: path,
                            cause: code === "VALIDATION" || code === "PARSE" ? error.cause : "unknown",
                            errorDetails: error,
                        });

                        if (options.includeRequestDetails) {
                            if (options.includeBodies) {
                                try {
                                    const bodyClone = JSON.parse(JSON.stringify(body))
                                    const sanitizedBody = options.stripFilesFromBodies ? stripFilesRecursive(bodyClone) : bodyClone
                                    scope.setExtra('requestBody', sanitizedBody)
                                } catch (e) {
                                    scope.setExtra('requestBody', '[error parsing body]')
                                    scope.setExtra('bodySanitizationError', e)
                                }
                            }
                            scope.setExtras({
                                requestQuery: query,
                                requestHeaders: headers,
                                requestMethod: request.method,
                                requestUrl: request.url,
                            })
                        }

                        scope.setLevel('error')
                        Sentry.captureException(error)
                    })
                }
            })
}