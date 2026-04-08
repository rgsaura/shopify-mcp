/**
 * Utility functions for Shopify MCP tools
 */

/**
 * Check for userErrors in Shopify GraphQL responses and throw if any exist
 * @param {Array<{field: string, message: string}>} userErrors - Array of user errors from Shopify
 * @param {string} context - Context string for error message (e.g., "create collection")
 */
export function checkUserErrors(userErrors, context) {
    if (userErrors && userErrors.length > 0) {
        const messages = userErrors.map(e => e.message || JSON.stringify(e)).join("; ");
        throw new Error(`Shopify ${context} failed: ${messages}`);
    }
}

/**
 * Handle errors from tool execution
 * @param {string} context - Context string for error message
 * @param {Error} error - The error that occurred
 */
export function handleToolError(context, error) {
    if (error instanceof Error) {
        throw new Error(`Shopify ${context} error: ${error.message}`);
    }
    throw new Error(`Shopify ${context} error: ${JSON.stringify(error)}`);
}
