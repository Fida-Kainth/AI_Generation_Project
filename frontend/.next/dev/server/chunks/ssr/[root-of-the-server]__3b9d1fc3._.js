module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[project]/src/hooks/useInactivityTimer.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useInactivityTimer",
    ()=>useInactivityTimer
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
'use client';
;
const INACTIVITY_TIMEOUT = 60 * 60 * 1000 // 1 hour (60 minutes) in milliseconds
;
const ACTIVITY_STORAGE_KEY = 'last_activity_time';
function useInactivityTimer({ onInactive, timeout = INACTIVITY_TIMEOUT, enabled = true }) {
    const timeoutRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const lastActivityRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(Date.now());
    const onInactiveRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(onInactive);
    const enabledRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(enabled);
    const timeoutRefValue = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(timeout);
    // Keep refs updated
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        onInactiveRef.current = onInactive;
        enabledRef.current = enabled;
        timeoutRefValue.current = timeout;
    }, [
        onInactive,
        enabled,
        timeout
    ]);
    // Reset activity timer
    const resetTimer = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        if (!enabledRef.current) return;
        const now = Date.now();
        lastActivityRef.current = now;
        // Store last activity time in localStorage for cross-tab sync
        localStorage.setItem(ACTIVITY_STORAGE_KEY, now.toString());
        // Clear existing timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        // Set new timeout
        timeoutRef.current = setTimeout(()=>{
            onInactiveRef.current();
        }, timeoutRefValue.current);
    }, []);
    // Check for inactivity on mount and when storage changes (cross-tab sync)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!enabledRef.current) return;
        // Check last activity from localStorage
        const storedActivityTime = localStorage.getItem(ACTIVITY_STORAGE_KEY);
        const currentTimeout = timeoutRefValue.current;
        if (storedActivityTime) {
            const lastActivity = parseInt(storedActivityTime, 10);
            const now = Date.now();
            const timeSinceActivity = now - lastActivity;
            // If more than timeout has passed, log out immediately
            if (timeSinceActivity >= currentTimeout) {
                onInactiveRef.current();
                return;
            }
            // Otherwise, set timer for remaining time
            const remainingTime = currentTimeout - timeSinceActivity;
            lastActivityRef.current = lastActivity;
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            timeoutRef.current = setTimeout(()=>{
                onInactiveRef.current();
            }, remainingTime);
        } else {
            // No stored activity, start fresh
            resetTimer();
        }
        // Listen for storage changes (activity in other tabs)
        const handleStorageChange = (e)=>{
            if (e.key === ACTIVITY_STORAGE_KEY && e.newValue) {
                const newActivityTime = parseInt(e.newValue, 10);
                const now = Date.now();
                const timeSinceActivity = now - newActivityTime;
                const currentTimeout = timeoutRefValue.current;
                if (timeSinceActivity >= currentTimeout) {
                    onInactiveRef.current();
                    return;
                }
                lastActivityRef.current = newActivityTime;
                if (timeoutRef.current) {
                    clearTimeout(timeoutRef.current);
                }
                timeoutRef.current = setTimeout(()=>{
                    onInactiveRef.current();
                }, currentTimeout - timeSinceActivity);
            }
        };
        window.addEventListener('storage', handleStorageChange);
        // Track user activity events
        const activityEvents = [
            'mousedown',
            'mousemove',
            'keypress',
            'scroll',
            'touchstart',
            'click'
        ];
        // Throttle activity tracking to avoid excessive resets (max once per 5 seconds)
        let lastResetTime = 0;
        const THROTTLE_MS = 5000;
        const handleActivity = ()=>{
            const now = Date.now();
            if (now - lastResetTime < THROTTLE_MS) {
                return;
            }
            lastResetTime = now;
            resetTimer();
        };
        // Attach activity listeners
        activityEvents.forEach((event)=>{
            window.addEventListener(event, handleActivity, {
                passive: true
            });
        });
        // Cleanup
        return ()=>{
            window.removeEventListener('storage', handleStorageChange);
            activityEvents.forEach((event)=>{
                window.removeEventListener(event, handleActivity);
            });
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [
        enabled,
        resetTimer
    ]); // enabled is checked via ref inside, resetTimer is stable
    // Cleanup on unmount
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        return ()=>{
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);
    return {
        resetTimer
    };
}
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/https [external] (https, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/assert [external] (assert, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("assert", () => require("assert"));

module.exports = mod;
}),
"[externals]/tty [external] (tty, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tty", () => require("tty"));

module.exports = mod;
}),
"[externals]/os [external] (os, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[project]/src/lib/api.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "adminAPI",
    ()=>adminAPI,
    "aiAPI",
    ()=>aiAPI,
    "authAPI",
    ()=>authAPI,
    "billingAPI",
    ()=>billingAPI,
    "campaignsAPI",
    ()=>campaignsAPI,
    "clientsAPI",
    ()=>clientsAPI,
    "default",
    ()=>__TURBOPACK__default__export__,
    "reportsAPI",
    ()=>reportsAPI,
    "usersAPI",
    ()=>usersAPI,
    "workflowsAPI",
    ()=>workflowsAPI
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/axios/lib/axios.js [app-ssr] (ecmascript)");
;
// Create axios instance with base configuration
// Default to backend port 3001 (NestJS backend) when NEXT_PUBLIC_API_URL is not set
const baseURL = ("TURBOPACK compile-time value", "http://localhost:3001") || 'http://localhost:3001';
console.log('Axios configured with baseURL:', baseURL);
const api = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].create({
    baseURL: baseURL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});
// Request interceptor to add auth token and update activity time
api.interceptors.request.use((config)=>{
    // Update activity time on any API request
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    // Check both 'auth_token' and 'token' for compatibility
    const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
    if (token) {
        // Merge existing headers with Authorization header in a type-safe way
        const existing = config.headers ?? {};
        config.headers = {
            ...existing,
            Authorization: `Bearer ${token}`
        };
    }
    return config;
}, (error)=>{
    return Promise.reject(error);
});
// Response interceptor to handle common errors
api.interceptors.response.use((response)=>{
    // Check if response is HTML (wrong endpoint) - happens when Next.js routes catch API calls
    const contentType = response.headers['content-type'] || '';
    if (typeof response.data === 'string' && (contentType.includes('text/html') || response.data.trim().startsWith('<!DOCTYPE'))) {
        const apiUrl = ("TURBOPACK compile-time value", "http://localhost:3001") || 'http://localhost:3001';
        const error = new Error(`Received HTML response instead of JSON. This usually means:\n` + `1. The backend server at ${apiUrl} is not running\n` + `2. NEXT_PUBLIC_API_URL is incorrect\n` + `3. The API request is being intercepted by Next.js routing\n\n` + `Please check that the backend server is running and accessible.`);
        return Promise.reject(error);
    }
    return response;
}, (error)=>{
    // Handle network errors (no response from server)
    if (!error.response) {
        const apiUrl = ("TURBOPACK compile-time value", "http://localhost:3001") || 'http://localhost:3001';
        if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
            error.message = `Cannot connect to the server at ${apiUrl}. Please ensure:\n` + `1. The backend server is running (check http://localhost:3001/auth/health)\n` + `2. NEXT_PUBLIC_API_URL is set correctly in your .env.local file\n` + `3. There are no firewall or CORS issues blocking the connection`;
        }
        return Promise.reject(error);
    }
    // Check if error response is HTML
    if (error.response?.data && typeof error.response.data === 'string' && error.response.data.trim().startsWith('<!DOCTYPE')) {
        const apiUrl = ("TURBOPACK compile-time value", "http://localhost:3001") || 'http://localhost:3001';
        error.message = `Backend server not responding correctly. Received HTML instead of JSON. ` + `Please verify the backend is running at ${apiUrl} and NEXT_PUBLIC_API_URL is set correctly.`;
    }
    if (error.response?.status === 401) {
        // Handle unauthorized access - clear tokens and redirect to login
        localStorage.removeItem('auth_token');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('user_data');
        localStorage.removeItem('last_activity_time');
        // Only redirect if we're not already on login page
        if (("TURBOPACK compile-time value", "undefined") !== 'undefined' && !window.location.pathname.includes('/auth/login')) //TURBOPACK unreachable
        ;
    }
    return Promise.reject(error);
});
const authAPI = {
    login: (email, password)=>api.post('/auth/login', {
            email,
            password
        }, {
            timeout: 30000
        }),
    register: (userData)=>api.post('/auth/register', userData, {
            timeout: 30000
        }),
    getProfile: ()=>api.get('/auth/profile'),
    forgotPassword: (email)=>api.post('/auth/forgot-password', {
            email
        }),
    resetPassword: (data)=>api.post('/auth/reset-password', data)
};
const aiAPI = {
    generateContent: (data)=>api.post('/ai/content/generate', data, {
            timeout: 30000
        }),
    generateBlogPost: (data)=>api.post('/ai/content/blog', data, {
            timeout: 30000
        }),
    generateAdCopy: (data)=>api.post('/ai/content/ad-copy', data, {
            timeout: 30000
        }),
    generateVideoScript: (data)=>api.post('/ai/content/video-script', data, {
            timeout: 30000
        }),
    generateCaptions: (data)=>api.post('/ai/content/captions', data, {
            timeout: 30000
        }),
    generateImages: (data)=>api.post('/ai/images/generate', data, {
            timeout: 60000
        }),
    generateSEO: (data)=>api.post('/ai/seo/generate', data, {
            timeout: 30000
        }),
    generateSocial: (data)=>api.post('/ai/social/generate', data, {
            timeout: 30000
        }),
    getUserContent: (params)=>api.get('/ai/content', {
            params
        }),
    getContentById: (id)=>api.get(`/ai/content/${id}`),
    createChatbot: (data)=>api.post('/ai/chatbot/create', data),
    getAnalytics: (params)=>api.get('/ai/analytics', {
            params
        }),
    getUsageStats: (params)=>api.get('/ai/usage', {
            params
        })
};
const clientsAPI = {
    getAll: (params)=>api.get('/clients', {
            params
        }),
    getById: (id)=>api.get(`/clients/${id}`),
    create: (clientData)=>api.post('/clients', clientData),
    update: (id, clientData)=>api.patch(`/clients/${id}`, clientData),
    delete: (id)=>api.delete(`/clients/${id}`),
    getAnalytics: (id)=>api.get(`/clients/${id}/analytics`),
    getDashboard: (id)=>api.get(`/clients/${id}/dashboard`)
};
const campaignsAPI = {
    getAll: ()=>api.get('/campaigns'),
    getById: (id)=>api.get(`/campaigns/${id}`),
    create: (campaignData)=>api.post('/campaigns', campaignData),
    update: (id, campaignData)=>api.patch(`/campaigns/${id}`, campaignData),
    delete: (id)=>api.delete(`/campaigns/${id}`)
};
const billingAPI = {
    createCheckout: (data)=>api.post('/billing/intent', data),
    createSubscriptionSession: (data)=>api.post('/billing/create-subscription-session', data),
    createPortalSession: (data)=>api.post('/billing/create-portal-session', data || {}),
    getSubscription: (userId)=>api.get(`/billing/subscription/${userId}`),
    cancelSubscription: (data)=>api.post('/billing/cancel-subscription', data || {}),
    getInvoices: ()=>api.get('/billing/invoices')
};
const reportsAPI = {
    generate: (data)=>api.post('/reports/generate', data),
    getAll: ()=>api.get('/reports'),
    getById: (id)=>api.get(`/reports/${id}`)
};
const usersAPI = {
    getAll: (params)=>api.get('/users', {
            params
        }),
    getById: (id)=>api.get(`/users/${id}`),
    create: (userData)=>api.post('/users', userData),
    update: (id, userData)=>api.patch(`/users/${id}`, userData),
    delete: (id)=>api.delete(`/users/${id}`)
};
const adminAPI = {
    getLastLoggedInUser: ()=>api.get('/admin/users/last-logged-in')
};
const workflowsAPI = {
    listRuns: (params)=>api.get('/workflows/runs', {
            params
        }),
    getRun: (id)=>api.get(`/workflows/runs/${id}`),
    pauseRun: (id)=>api.post(`/workflows/runs/${id}/pause`),
    resumeRun: (id)=>api.post(`/workflows/runs/${id}/resume`),
    retryJob: (id)=>api.post(`/workflows/jobs/${id}/retry`)
};
const __TURBOPACK__default__export__ = api;
}),
"[project]/src/lib/auth.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthService",
    ()=>AuthService
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-ssr] (ecmascript)");
;
class AuthService {
    /**
   * Secure login implementation
   */ static async login(credentials) {
        const apiUrl = ("TURBOPACK compile-time value", "http://localhost:3001") || 'http://localhost:3001';
        try {
            const response = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authAPI"].login(credentials.email.trim().toLowerCase(), credentials.password);
            const responseData = response.data;
            // Check if response is HTML (wrong endpoint)
            if (typeof responseData === 'string' && responseData.trim().startsWith('<!DOCTYPE')) {
                throw new Error('Backend server not responding correctly. Please check your connection.');
            }
            // Extract token and user data
            const token = responseData?.access_token || responseData?.token;
            const user = responseData?.user || responseData?.data?.user;
            if (!token) {
                throw new Error('No access token received from server.');
            }
            // Store token and user data
            localStorage.setItem('auth_token', token);
            localStorage.setItem('token', token);
            if (user) {
                localStorage.setItem('user', JSON.stringify(user));
                localStorage.setItem('user_data', JSON.stringify(user));
            }
            // Reset inactivity timer on login - set to current time
            const now = Date.now();
            localStorage.setItem('last_activity_time', now.toString());
            return {
                access_token: token,
                user
            };
        } catch (error) {
            const message = error?.response?.data?.message || error?.message || 'Login failed. Please check your credentials.';
            throw new Error(message);
        }
    }
    static async register(userData) {
        try {
            const response = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authAPI"].register(userData);
            return response.data;
        } catch (error) {
            // Handle axios errors
            if (error.response) {
                // Server responded with error status
                const message = error.response.data?.message || (Array.isArray(error.response.data?.message) ? error.response.data.message.join(', ') : error.response.data?.error || error.message || 'Registration failed');
                throw new Error(message);
            } else if (error.request) {
                // Request was made but no response received
                throw new Error('Cannot connect to the server. Please ensure the backend is running on port 3001.');
            } else {
                // Something else happened
                throw new Error(error.message || 'Registration failed. Please try again.');
            }
        }
    }
    static async getProfile() {
        try {
            const response = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authAPI"].getProfile();
            return response.data;
        } catch (error) {
            console.error('Profile fetch error:', error);
            throw new Error('Failed to fetch user profile');
        }
    }
    static logout() {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('user_data');
        localStorage.removeItem('last_activity_time');
        window.location.href = '/auth/login';
    }
    static isAuthenticated() {
        return !!(localStorage.getItem('auth_token') || localStorage.getItem('token'));
    }
    static getToken() {
        return localStorage.getItem('token') || localStorage.getItem('auth_token');
    }
}
}),
"[project]/src/lib/auth-context.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useInactivityTimer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/hooks/useInactivityTimer.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$auth$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/auth.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(undefined);
function AuthProvider({ children }) {
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [token, setToken] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    // Handle inactivity logout - 1 hour timeout
    const handleInactivity = ()=>{
        console.log('User inactive for 1 hour, logging out...');
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$auth$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AuthService"].logout();
    };
    // Enable inactivity timer only when user is authenticated
    // Timeout: 1 hour (60 minutes) of inactivity - user will be logged out automatically
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useInactivityTimer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useInactivityTimer"])({
        onInactive: handleInactivity,
        enabled: !!token && !!user,
        timeout: 60 * 60 * 1000 // 1 hour in milliseconds
    });
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        // Check for existing auth on mount
        const storedToken = localStorage.getItem('token') || localStorage.getItem('auth_token');
        const storedUser = localStorage.getItem('user') || localStorage.getItem('user_data');
        if (storedToken && storedUser) {
            try {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));
                // Reset activity timer on mount if user is authenticated
                const now = Date.now();
                localStorage.setItem('last_activity_time', now.toString());
            } catch  {
                // Error parsing user data, clear invalid data
                localStorage.removeItem('token');
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user');
                localStorage.removeItem('user_data');
            }
        }
        setIsLoading(false);
    }, []);
    const login = (newToken, newUser)=>{
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('token', newToken);
        localStorage.setItem('auth_token', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));
        // Reset activity timer on login
        const now = Date.now();
        localStorage.setItem('last_activity_time', now.toString());
    };
    const logout = ()=>{
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        localStorage.removeItem('user_data');
        localStorage.removeItem('last_activity_time');
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$auth$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AuthService"].logout();
    };
    const checkAuth = async ()=>{
        const storedToken = localStorage.getItem('token') || localStorage.getItem('auth_token');
        if (!storedToken) return false;
        try {
            // Verify token is still valid
            const apiUrl = ("TURBOPACK compile-time value", "http://localhost:3001") || 'http://localhost:3001';
            const response = await fetch(`${apiUrl}/auth/verify`, {
                headers: {
                    'Authorization': `Bearer ${storedToken}`
                }
            });
            if (response.ok) {
                // Reset activity timer on successful auth check
                const now = Date.now();
                localStorage.setItem('last_activity_time', now.toString());
                return true;
            } else {
                logout();
                return false;
            }
        } catch  {
            // If verification fails, assume token is valid (offline mode)
            return !!storedToken;
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            token,
            isAuthenticated: !!token && !!user,
            isLoading,
            login,
            logout,
            checkAuth
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/lib/auth-context.tsx",
        lineNumber: 121,
        columnNumber: 5
    }, this);
}
function useAuth() {
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__3b9d1fc3._.js.map