"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const response_1 = require("../lib/response");
const errorHandler = (err, req, res, next) => {
    console.error(err);
    return res.status(500).json((0, response_1.errorResponse)('Internal Server Error', 500));
};
exports.errorHandler = errorHandler;
