"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getErrorMessage = getErrorMessage;
exports.logError = logError;
function getErrorMessage(error) {
    if (error instanceof Error) {
        return error.message;
    }
    return String(error);
}
function logError(logger, context, error) {
    const message = getErrorMessage(error);
    logger.error(`${context}: ${message}`);
}
//# sourceMappingURL=error-handler.js.map