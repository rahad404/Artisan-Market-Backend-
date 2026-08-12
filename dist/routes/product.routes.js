"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const product_service_1 = require("../services/product.service");
const response_1 = require("../lib/response");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    try {
        const { categoryId, status } = req.query;
        const products = await (0, product_service_1.getAllProducts)({
            categoryId: categoryId,
            status: status,
        });
        res.json((0, response_1.successResponse)('Products retrieved', products));
    }
    catch (err) {
        res.status(500).json((0, response_1.errorResponse)(err.message));
    }
});
router.get('/:id', async (req, res) => {
    try {
        const product = await (0, product_service_1.getProductById)(req.params.id);
        res.json((0, response_1.successResponse)('Product retrieved', product));
    }
    catch (err) {
        res.status(404).json((0, response_1.errorResponse)(err.message, 404));
    }
});
router.post('/', auth_middleware_1.authenticate, async (req, res) => {
    try {
        const { name, description, price, stock, categoryId, status } = req.body;
        if (!name || !description || !price || !stock || !categoryId) {
            return res.status(400).json((0, response_1.errorResponse)('Missing required fields', 400));
        }
        const product = await (0, product_service_1.createProduct)({
            name,
            description,
            price: parseFloat(price),
            stock: parseInt(stock),
            categoryId,
            sellerId: req.user.id,
            status,
        });
        res.status(201).json((0, response_1.successResponse)('Product created', product));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
router.put('/:id', auth_middleware_1.authenticate, async (req, res) => {
    try {
        const { name, description, price, stock, categoryId, status } = req.body;
        const id = req.params.id;
        const product = await (0, product_service_1.updateProduct)(id, {
            name,
            description,
            price: price ? parseFloat(price) : undefined,
            stock: stock ? parseInt(stock) : undefined,
            categoryId,
            status,
        });
        res.json((0, response_1.successResponse)('Product updated', product));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
router.delete('/:id', auth_middleware_1.authenticate, async (req, res) => {
    try {
        const id = req.params.id;
        await (0, product_service_1.softDeleteProduct)(id);
        res.json((0, response_1.successResponse)('Product soft-deleted', null));
    }
    catch (err) {
        res.status(400).json((0, response_1.errorResponse)(err.message, 400));
    }
});
exports.default = router;
