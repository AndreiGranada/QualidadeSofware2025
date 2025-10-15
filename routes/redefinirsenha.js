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
// routes/redefinirsenha.ts
const express_1 = require("express");
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
const schema = zod_1.z.object({
    token: zod_1.z.string(),
    novaSenha: zod_1.z.string().min(6),
});
router.post("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ erro: parsed.error.flatten().fieldErrors });
    }
    const { token, novaSenha } = parsed.data;
    const tokenValido = yield prisma.tokenRecuperacao.findFirst({
        where: { token },
        include: { cliente: true },
    });
    if (!tokenValido || tokenValido.expiracao < new Date()) {
        return res.status(400).json({ erro: "Token inválido ou expirado." });
    }
    const novaSenhaHash = yield bcrypt_1.default.hash(novaSenha, 10);
    yield prisma.cliente.update({
        where: { id: tokenValido.clienteId },
        data: { senha: novaSenhaHash },
    });
    yield prisma.tokenRecuperacao.deleteMany({
        where: { clienteId: tokenValido.clienteId },
    });
    return res.status(200).json({ mensagem: "Senha redefinida com sucesso." });
}));
exports.default = router;
