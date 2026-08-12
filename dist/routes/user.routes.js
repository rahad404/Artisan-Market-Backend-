"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const user_service_1 = require("../services/user.service");
const response_1 = require("../lib/response");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
router.get('/me', async (req, res) => {
    try {
        const user = await (0, user_service_1.getProfile)(req.user.id);
        res.json((0, response_1.successResponse)('Profile retrieved', user));
    }
    catch (err) {
        res.status(404).json((0, response_1.errorResponse)(err.message, 404));
    }
});
router.put('/me', async (req, res) => {
    try {
        const { firstName, lastName, avatar } = req.body;
        const user = await (0, user_service_1.updateProfile)(req.user.id, { firstName, lastName, avatar });
        res.json((0, response_1.successResponse)('Profile updated', user));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
router.delete('/me', async (req, res) => {
    try {
        await (0, user_service_1.softDeleteUser)(req.user.id);
        res.json((0, response_1.successResponse)('Account soft-deleted', null));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
exports.default = router;
