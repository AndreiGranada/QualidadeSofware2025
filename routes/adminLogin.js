"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const client_1 = require("@prisma/client");
const express_1 = require("express");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
// Login do admin - versão corrigida
router.post("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, senha } = req.body;
    // em termos de segurança, o recomendado é exibir uma mensagem padrão
    // a fim de evitar de dar "dicas" sobre o processo de login para hackers
    const mensaPadrao = "Login ou senha incorretos";
    if (!email || !senha) {
        // res.status(400).json({ erro: "Informe e-mail e senha do usuário" })
        res.status(400).json({ erro: mensaPadrao });
        return;
    }
    try {
        const admin = yield prisma.admin.findFirst({
            where: { email }
        });
        if (admin == null) {
            // res.status(400).json({ erro: "E-mail inválido" })
            res.status(400).json({ erro: mensaPadrao });
            return;
        }
        // Verificar se a senha está correta
        if (bcrypt_1.default.compareSync(senha, admin.senha)) {
            // se confere, gera e retorna o token
            const token = jsonwebtoken_1.default.sign({
                adminLogadoId: admin.id,
                adminLogadoNome: admin.nome,
                adminLogadoNivel: admin.nivel
            }, process.env.JWT_KEY, { expiresIn: "1h" });
            res.status(200).json({
                id: admin.id,
                nome: admin.nome,
                email: admin.email,
                nivel: admin.nivel,
                token
            });
        }
        else {
            res.status(400).json({ erro: mensaPadrao });
        }
    }
    catch (error) {
        res.status(400).json(error);
    }
}));
exports.default = router;
