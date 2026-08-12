"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const routes_1 = __importDefault(require("./routes"));
const error_middleware_1 = require("./middlewares/error.middleware");
dotenv_1.default.config();
const app = (0, express_1.default)();
// Middleware
app.use((0, cors_1.default)({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express_1.default.json());
// Routes
app.use('/api', routes_1.default);
// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Artisan Market API is running' });
});
// Root info
app.get('/', (req, res) => {
    res.json({
        name: 'Artisan Market API',
        version: '1.0.0',
        status: 'running',
        endpoints: {
            auth: '/api/auth/register, /api/auth/login',
            users: '/api/users/me',
            categories: '/api/categories',
            products: '/api/products',
            reviews: '/api/reviews',
            orders: '/api/orders',
            health: '/health',
        },
    });
});
// Error handler
app.use(error_middleware_1.errorHandler);
exports.default = app;
