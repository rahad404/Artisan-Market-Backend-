"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const category_service_1 = require("../services/category.service");
const response_1 = require("../lib/response");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    try {
        const categories = await (0, category_service_1.getAllCategories)();
        res.json((0, response_1.successResponse)('Categories retrieved', categories));
    }
    catch (err) {
        res.status(500).json((0, response_1.errorResponse)(err.message));
    }
});
router.get('/:id', async (req, res) => {
    try {
        const category = await (0, category_service_1.getCategoryById)(req.params.id);
        res.json((0, response_1.successResponse)('Category retrieved', category));
    }
    catch (err) {
        res.status(404).json((0, response_1.errorResponse)(err.message, 404));
    }
});
router.post('/', auth_middleware_1.authenticate, async (req, res) => {
    try {
        const { name, description } = req.body;
        if (!name)
            return res.status(400).json((0, response_1.errorResponse)('Name is required', 400));
        const category = await (0, category_service_1.createCategory)({ name, description });
        res.status(201).json((0, response_1.successResponse)('Category created', category));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
router.put('/:id', auth_middleware_1.authenticate, async (req, res) => {
    try {
        const { name, description } = req.body;
        const id = req.params.id;
        const category = await (0, category_service_1.updateCategory)(id, { name, description });
        res.json((0, response_1.successResponse)('Category updated', category));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
router.delete('/:id', auth_middleware_1.authenticate, async (req, res) => {
    try {
        const id = req.params.id;
        await (0, category_service_1.softDeleteCategory)(id);
        res.json((0, response_1.successResponse)('Category soft-deleted', null));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
exports.default = router;
