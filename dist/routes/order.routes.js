"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const order_service_1 = require("../services/order.service");
const response_1 = require("../lib/response");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
router.post('/', async (req, res) => {
    try {
        const { shippingAddress, items } = req.body;
        if (!shippingAddress || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json((0, response_1.errorResponse)('Valid shippingAddress and items array required', 400));
        }
        const order = await (0, order_service_1.createOrder)({
            userId: req.user.id,
            shippingAddress,
            items,
        });
        res.status(201).json((0, response_1.successResponse)('Order placed', order));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
router.get('/', async (req, res) => {
    try {
        const orders = await (0, order_service_1.getOrdersForUser)(req.user.id);
        res.json((0, response_1.successResponse)('Orders retrieved', orders));
    }
    catch (err) {
        res.status(500).json((0, response_1.errorResponse)(err.message));
    }
});
router.get('/:id', async (req, res) => {
    try {
        const order = await (0, order_service_1.getOrderById)(req.params.id, req.user.id);
        res.json((0, response_1.successResponse)('Order retrieved', order));
    }
    catch (err) {
        res.status(404).json((0, response_1.errorResponse)(err.message, 404));
    }
});
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        if (!status)
            return res.status(400).json((0, response_1.errorResponse)('Status required', 400));
        const order = await (0, order_service_1.updateOrderStatus)(req.params.id, status, req.user.id);
        res.json((0, response_1.successResponse)('Order status updated', order));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
router.delete('/:id', async (req, res) => {
    try {
        await (0, order_service_1.softDeleteOrder)(req.params.id, req.user.id);
        res.json((0, response_1.successResponse)('Order soft-deleted', null));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
exports.default = router;
