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
const client_1 = require("@prisma/client");
const express_1 = require("express");
const zod_1 = require("zod");
const nodemailer_1 = __importDefault(require("nodemailer"));
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
// const mailtrap = new MailtrapClient
const avaliacaoSchema = zod_1.z.object({
    clienteId: zod_1.z.string(),
    pratoId: zod_1.z.number(),
    comentario: zod_1.z.string().min(10, {
        message: "O comentario avaliativo deve possuir no mínimo, 10 caracteres",
    }),
});
router.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const avaliacoes = yield prisma.avaliacao.findMany({
            include: {
                cliente: true,
                prato: true,
            },
            orderBy: { id: "desc" },
        });
        res.status(200).json(avaliacoes);
    }
    catch (error) {
        res.status(400).json(error);
    }
}));
router.post("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const valida = avaliacaoSchema.safeParse(req.body);
    if (!valida.success) {
        res.status(400).json({ erro: valida.error });
        return;
    }
    const { clienteId, pratoId, comentario } = valida.data;
    try {
        const avaliacao = yield prisma.avaliacao.create({
            data: { clienteId, pratoId, comentario },
        });
        res.status(201).json(avaliacao);
    }
    catch (error) {
        res.status(400).json(error);
    }
}));
function enviaEmail(nome, email, comentario, resposta) {
    return __awaiter(this, void 0, void 0, function* () {
        const transporter = nodemailer_1.default.createTransport({
            host: "sandbox.smtp.mailtrap.io",
            port: 587,
            secure: false,
            auth: {
                user: "a2b0ccaf2296a9",
                pass: "cb36f65953b0cb",
            },
        });
        const info = yield transporter.sendMail({
            from: "andrei.granada89@gmail.com", // sender address
            to: email, // list of receivers
            subject: "Re: Avaliação Restaurante Granada Bistrot", // Subject line
            text: resposta, // plain text body
            html: `<h3>Estimado Cliente: ${nome}</h3>
           <h3>Avaliação: ${comentario}</h3>
           <h3>Resposta da avaliação: ${resposta}</h3>
           <p>Muito obrigado pela sua avaliação</p>
           <p>Restaurante Granada Bistrot</p>`,
        });
        console.log("Message sent: %s", info.messageId);
    });
}
// Função de envio de email movida para ser usada apenas pelo admin
router.get("/:clienteId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { clienteId } = req.params;
    try {
        const avaliacoes = yield prisma.avaliacao.findMany({
            where: { clienteId },
            include: {
                prato: true,
            },
        });
        res.status(200).json(avaliacoes);
    }
    catch (error) {
        res.status(400).json(error);
    }
}));
router.delete("/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const avaliacao = yield prisma.avaliacao.delete({
            where: { id: Number(id) },
        });
        res.status(200).json(avaliacao);
    }
    catch (error) {
        res.status(400).json(error);
    }
}));
exports.default = router;
