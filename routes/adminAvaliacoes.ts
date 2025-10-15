import { PrismaClient } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import nodemailer from "nodemailer";
import { verificaTokenAdmin } from "./middlewares/verificaTokenAdmin";

const prisma = new PrismaClient();
const router = Router();

// Middleware de verificação de token admin para todas as rotas
router.use(verificaTokenAdmin);

// Schema para validação da resposta do admin
const respostaSchema = z.object({
    resposta: z.string().min(5, {
        message: "A resposta deve possuir no mínimo 5 caracteres",
    }),
});

// Função para envio de email quando admin responde avaliação
async function enviaEmailResposta(
    nome: string,
    email: string,
    comentario: string,
    resposta: string
) {
    const transporter = nodemailer.createTransport({
        host: "sandbox.smtp.mailtrap.io",
        port: 587,
        secure: false,
        auth: {
            user: "a2b0ccaf2296a9",
            pass: "cb36f65953b0cb",
        },
    });

    const info = await transporter.sendMail({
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
}

// GET - Listar todas as avaliações (para administradores)
router.get("/", async (req, res) => {
    try {
        const avaliacoes = await prisma.avaliacao.findMany({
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
    } catch (error) {
        console.error("Erro ao buscar avaliações:", error);
        res.status(400).json({ erro: "Erro ao buscar avaliações" });
    }
});

// PATCH - Admin responder a uma avaliação
router.patch("/:id/responder", async (req, res) => {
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
        const avaliacaoExistente = await prisma.avaliacao.findUnique({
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
        const avaliacao = await prisma.avaliacao.update({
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
            await enviaEmailResposta(
                avaliacaoExistente.cliente.nome,
                avaliacaoExistente.cliente.email,
                avaliacaoExistente.comentario,
                resposta
            );
        } catch (emailError) {
            console.error("Erro ao enviar email:", emailError);
            // Continua mesmo se o email falhar
        }

        res.status(200).json({
            message: "Resposta enviada com sucesso",
            avaliacao,
        });
    } catch (error) {
        console.error("Erro ao responder avaliação:", error);
        res.status(400).json({ erro: "Erro ao responder avaliação" });
    }
});

// GET - Buscar avaliações não respondidas
router.get("/nao-respondidas", async (req, res) => {
    try {
        const avaliacoes = await prisma.avaliacao.findMany({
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
    } catch (error) {
        console.error("Erro ao buscar avaliações não respondidas:", error);
        res.status(400).json({ erro: "Erro ao buscar avaliações não respondidas" });
    }
});

// DELETE - Admin excluir uma avaliação
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const avaliacaoExistente = await prisma.avaliacao.findUnique({
            where: { id: Number(id) },
        });

        if (!avaliacaoExistente) {
            res.status(404).json({ erro: "Avaliação não encontrada" });
            return;
        }

        const avaliacao = await prisma.avaliacao.delete({
            where: { id: Number(id) },
        });

        res.status(200).json({
            message: "Avaliação excluída com sucesso",
            avaliacao,
        });
    } catch (error) {
        console.error("Erro ao excluir avaliação:", error);
        res.status(400).json({ erro: "Erro ao excluir avaliação" });
    }
});

export default router;
