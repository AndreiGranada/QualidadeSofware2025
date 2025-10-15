"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>'],
    testMatch: ['**/__tests__/**/*.test.ts'],
    moduleFileExtensions: ['ts', 'js', 'json'],
    setupFiles: ['<rootDir>/test/setup-env.ts'],
    collectCoverage: true,
    collectCoverageFrom: [
        'routes/**/*.ts',
        '!routes/**/index.ts',
        '!**/node_modules/**'
    ],
    coverageDirectory: 'coverage',
};
exports.default = config;
