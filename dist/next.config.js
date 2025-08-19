"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/** @type {import('next').NextConfig} */
module.exports = {
    reactStrictMode: true,
    images: {
        domains: ["localhost", "images.unsplash.com"]
    }
};
const { i18n } = require('./next-i18next.config');
module.exports = {
    i18n,
    reactStrictMode: true
};
