"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.NivelAdmin = void 0;
exports.verificaTokenAdmin = verificaTokenAdmin;
exports.verificaNivelAdmin = verificaNivelAdmin;
exports.verificaSuperAdmin = verificaSuperAdmin;
const jwt = __importStar(require("jsonwebtoken"));
const client_1 = require("@prisma/client");
Object.defineProperty(exports, "NivelAdmin", { enumerable: true, get: function () { return client_1.NivelAdmin; } });
function verificaTokenAdmin(req, res, next) {
    const { authorization } = req.headers;
    if (!authorization) {
        res.status(401).json({ erro: "Token não informado" });
        return;
    }
    const token = authorization.split(" ")[1];
    try {
        const decode = jwt.verify(token, process.env.JWT_KEY);
        // Adiciona as informações do admin logado ao request
        req.adminLogadoId = decode.adminLogadoId;
        req.adminLogadoNome = decode.adminLogadoNome;
        req.adminLogadoNivel = decode.adminLogadoNivel;
        next();
    }
    catch (error) {
        res.status(401).json({ erro: "Token inválido" });
    }
}
// Middleware para verificar se o admin tem nível suficiente
function verificaNivelAdmin(nivelMinimo) {
    return (req, res, next) => {
        const nivelAtual = req.adminLogadoNivel;
        // Hierarquia de níveis: OPERADOR < MODERADOR < ADMINISTRADOR < SUPER_ADMIN
        const hierarquia = {
            [client_1.NivelAdmin.OPERADOR]: 1,
            [client_1.NivelAdmin.MODERADOR]: 2,
            [client_1.NivelAdmin.ADMINISTRADOR]: 3,
            [client_1.NivelAdmin.SUPER_ADMIN]: 4
        };
        if (!nivelAtual || hierarquia[nivelAtual] < hierarquia[nivelMinimo]) {
            res.status(403).json({ erro: "Nível de acesso insuficiente" });
            return;
        }
        next();
    };
}
// Middleware específico para super admin
function verificaSuperAdmin(req, res, next) {
    if (req.adminLogadoNivel !== client_1.NivelAdmin.SUPER_ADMIN) {
        res.status(403).json({ erro: "Acesso restrito a Super Administradores" });
        return;
    }
    next();
}
