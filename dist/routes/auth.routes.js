"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_1 = require("../services/auth.service");
const response_1 = require("../lib/response");
const router = (0, express_1.Router)();
router.post('/register', async (req, res) => {
    try {
        const { email, password, firstName, lastName } = req.body;
        if (!email || !password || !firstName || !lastName) {
            return res.status(400).json((0, response_1.errorResponse)('All fields are required', 400));
        }
        const user = await (0, auth_service_1.registerUser)({ email, password, firstName, lastName });
        return res.status(201).json((0, response_1.successResponse)('User registered successfully', user));
    }
    catch (err) {
        return res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json((0, response_1.errorResponse)('Email and password required', 400));
        }
        const result = await (0, auth_service_1.loginUser)(email, password);
        return res.status(200).json((0, response_1.successResponse)('Login successful', result));
    }
    catch (err) {
        return res.status(401).json((0, response_1.errorResponse)(err.message, 401));
    }
});
exports.default = router;
