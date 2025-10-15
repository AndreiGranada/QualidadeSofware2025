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
const verificaTokenAdmin_1 = require("./middlewares/verificaTokenAdmin");
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
// Middleware de verificação de token admin para todas as rotas
router.use(verificaTokenAdmin_1.verificaTokenAdmin);
// Schema para validação da resposta do admin
const respostaSchema = zod_1.z.object({
    resposta: zod_1.z.string().min(5, {
        message: "A resposta deve possuir no mínimo 5 caracteres",
    }),
});
// Função para envio de email quando admin responde avaliação
function enviaEmailResposta(nome, email, comentario, resposta) {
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
            from: "andrei.granada89@gmail.com",
            to: email,
            subject: "Re: Avaliação Restaurante Granada Bistrot",
            text: resposta,
            html: `<h3>Estimado Cliente: ${nome}</h3>
           <h3>Sua Avaliação: ${comentario}</h3>
           <h3>Resposta da Administração: ${resposta}</h3>
           <p>Muito obrigado pela sua avaliação e confiança!</p>
           <p>Atenciosamente,<br/>Restaurante Granada Bistrot</p>`,
        });
        console.log("Email de resposta enviado: %s", info.messageId);
    });
}
// GET - Listar todas as avaliações (para administradores)
router.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const avaliacoes = yield prisma.avaliacao.findMany({
            include: {
                cliente: {
                    select: {
                        id: true,
                        nome: true,
                        email: true,
                    },
                },
                prato: {
                    select: {
                        id: true,
                        nome: true,
                        foto: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });
        res.status(200).json(avaliacoes);
    }
    catch (error) {
        console.error("Erro ao buscar avaliações:", error);
        res.status(400).json({ erro: "Erro ao buscar avaliações" });
    }
}));
// PATCH - Admin responder a uma avaliação
router.patch("/:id/responder", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    console.log('=== PATCH /admin/avaliacoes/:id/responder ===');
    console.log('ID da avaliação:', id);
    console.log('Body da requisição:', req.body);
    console.log('Headers:', req.headers);
    const valida = respostaSchema.safeParse(req.body);
    if (!valida.success) {
        console.log('Erro de validação:', valida.error);
        res.status(400).json({ erro: valida.error });
        return;
    }
    const { resposta } = valida.data;
    try {
        // Verificar se a avaliação existe
        const avaliacaoExistente = yield prisma.avaliacao.findUnique({
            where: { id: Number(id) },
            include: {
                cliente: true,
            },
        });
        if (!avaliacaoExistente) {
            res.status(404).json({ erro: "Avaliação não encontrada" });
            return;
        }
        // Atualizar a avaliação com a resposta do admin
        const avaliacao = yield prisma.avaliacao.update({
            where: { id: Number(id) },
            data: { resposta },
            include: {
                cliente: {
                    select: {
                        id: true,
                        nome: true,
                        email: true,
                    },
                },
                prato: {
                    select: {
                        id: true,
                        nome: true,
                    },
                },
            },
        });
        // Enviar email de notificação para o cliente
        try {
            yield enviaEmailResposta(avaliacaoExistente.cliente.nome, avaliacaoExistente.cliente.email, avaliacaoExistente.comentario, resposta);
        }
        catch (emailError) {
            console.error("Erro ao enviar email:", emailError);
            // Continua mesmo se o email falhar
        }
        res.status(200).json({
            message: "Resposta enviada com sucesso",
            avaliacao,
        });
    }
    catch (error) {
        console.error("Erro ao responder avaliação:", error);
        res.status(400).json({ erro: "Erro ao responder avaliação" });
    }
}));
// GET - Buscar avaliações não respondidas
router.get("/nao-respondidas", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const avaliacoes = yield prisma.avaliacao.findMany({
            where: {
                resposta: null,
            },
            include: {
                cliente: {
                    select: {
                        id: true,
                        nome: true,
                        email: true,
                    },
                },
                prato: {
                    select: {
                        id: true,
                        nome: true,
                        foto: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });
        res.status(200).json(avaliacoes);
    }
    catch (error) {
        console.error("Erro ao buscar avaliações não respondidas:", error);
        res.status(400).json({ erro: "Erro ao buscar avaliações não respondidas" });
    }
}));
// DELETE - Admin excluir uma avaliação
router.delete("/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const avaliacaoExistente = yield prisma.avaliacao.findUnique({
            where: { id: Number(id) },
        });
        if (!avaliacaoExistente) {
            res.status(404).json({ erro: "Avaliação não encontrada" });
            return;
        }
        const avaliacao = yield prisma.avaliacao.delete({
            where: { id: Number(id) },
        });
        res.status(200).json({
            message: "Avaliação excluída com sucesso",
            avaliacao,
        });
    }
    catch (error) {
        console.error("Erro ao excluir avaliação:", error);
        res.status(400).json({ erro: "Erro ao excluir avaliação" });
    }
}));
exports.default = router;
