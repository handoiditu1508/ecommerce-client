import CONFIG from "@/configs";

/**
 * Builds the absolute URL an RTK Query endpoint calls, e.g. `apiUrl("/auth/login")`.
 */
const apiUrl = (path: string) => `${CONFIG.API_URL}${path}`;

export default apiUrl;
