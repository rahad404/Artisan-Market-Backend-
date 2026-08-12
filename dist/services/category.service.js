"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.softDeleteCategory = exports.updateCategory = exports.createCategory = exports.getCategoryById = exports.getAllCategories = void 0;
const prisma_1 = require("../lib/prisma");
const getAllCategories = async () => {
    return prisma_1.prisma.category.findMany({
        where: { isDeleted: false },
        orderBy: { name: 'asc' },
    });
};
exports.getAllCategories = getAllCategories;
const getCategoryById = async (id) => {
    const category = await prisma_1.prisma.category.findUnique({
        where: { id, isDeleted: false },
    });
    if (!category)
        throw new Error('Category not found');
    return category;
};
exports.getCategoryById = getCategoryById;
const createCategory = async (data) => {
    return prisma_1.prisma.category.create({ data });
};
exports.createCategory = createCategory;
const updateCategory = async (id, data) => {
    await (0, exports.getCategoryById)(id); // ensure exists
    return prisma_1.prisma.category.update({ where: { id }, data });
};
exports.updateCategory = updateCategory;
const softDeleteCategory = async (id) => {
    await (0, exports.getCategoryById)(id);
    return prisma_1.prisma.category.update({ where: { id }, data: { isDeleted: true } });
};
exports.softDeleteCategory = softDeleteCategory;
