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
// routes/recuperasenha.ts
const express_1 = require("express");
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const crypto_1 = require("crypto");
const nodemailer_1 = __importDefault(require("nodemailer"));
const dayjs_1 = __importDefault(require("dayjs"));
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
const recoverSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
});
function sendEmail(to, subject, html) {
    return __awaiter(this, void 0, void 0, function* () {
        const transporter = nodemailer_1.default.createTransport({
            host: "sandbox.smtp.mailtrap.io",
            port: 587,
            auth: {
                user: process.env.MAILTRAP_USER,
                pass: process.env.MAILTRAP_PASS,
            },
        });
        yield transporter.sendMail({
            from: '"Restaurante Granada Bistrot" <andrei.granada89@gmail.com>',
            to,
            subject,
            html,
        });
    });
}
router.post("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const validation = recoverSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({ error: validation.error });
    }
    const { email } = validation.data;
    const cliente = yield prisma.cliente.findUnique({ where: { email } });
    if (!cliente) {
        return res.status(400).json({ error: "Email não encontrado." });
    }
    const token = (0, crypto_1.randomBytes)(32).toString("hex");
    const expiracao = (0, dayjs_1.default)().add(1, "hour").toDate();
    yield prisma.tokenRecuperacao.create({
        data: {
            token,
            expiracao,
            clienteId: cliente.id,
        },
    });
    const resetLink = `${process.env.FRONTEND_URL}/recuperasenha/${token}`;
    yield sendEmail(email, "Recuperação de senha", `<p>Olá, ${cliente.nome},</p>
     <p>Para redefinir sua senha, clique no link abaixo:</p>
     <a href="${resetLink}">${resetLink}</a>
     <p>Este link expira em 1 hora.</p>`);
    return res.status(200).json({ message: "Email de recuperação enviado." });
}));
exports.default = router;
