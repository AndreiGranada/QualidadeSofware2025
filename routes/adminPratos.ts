import { Tipo, PrismaClient } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { verificaTokenAdmin, AuthenticatedRequest } from "./middlewares/verificaTokenAdmin";

const prisma = new PrismaClient();
const router = Router();

const pratoSchema = z.object({
    nome: z.string().min(3, { message: "Nome deve ter no mínimo 3 caracteres" }).max(50, { message: "Nome deve ter no máximo 50 caracteres" }),
    tipo: z.nativeEnum(Tipo, { message: "Tipo deve ser um valor válido" }),
    num_pessoas: z.number().int().min(1, { message: "Número de pessoas deve ser no mínimo 1" }).max(10, { message: "Número de pessoas deve ser no máximo 10" }),
    preco: z.number().min(0.01, { message: "Preço deve ser maior que 0" }).max(1000, { message: "Preço deve ser no máximo R$ 1000" }),
    acompanhamento: z.string().optional(),
    descricao: z.string().optional(),
    foto: z.string().url({ message: "URL da foto deve ser válida" }).min(1, { message: "URL da foto é obrigatória" }),
    destaque: z.boolean().default(true)
});

// Listar todos os pratos (público)
router.get("/", async (req, res) => {
    try {
        const pratos = await prisma.prato.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                fotos: true,
                avaliacao: {
                    include: {
                        cliente: {
                            select: {
                                nome: true
                            }
                        }
                    }
                }
            }
        });
        res.status(200).json(pratos);
    } catch (error) {
        res.status(500).json({ erro: error });
    }
});

// Criar novo prato (apenas admin)
router.post("/", verificaTokenAdmin, async (req: AuthenticatedRequest, res) => {
    const valida = pratoSchema.safeParse(req.body);
    if (!valida.success) {
        res.status(400).json({ erro: valida.error });
        return;
    }

    const {
        nome,
        tipo,
        num_pessoas,
        preco,
        acompanhamento,
        descricao,
        foto,
        destaque
    } = valida.data;

    try {
        const prato = await prisma.prato.create({
            data: {
                nome,
                tipo,
                num_pessoas,
                preco,
                acompanhamento: acompanhamento || "",
                descricao: descricao || "",
                foto,
                destaque: destaque ?? true
            }
        });
        res.status(201).json(prato);
    } catch (error) {
        res.status(400).json({ erro: error });
    }
});

// Atualizar prato (apenas admin)
router.put("/:id", verificaTokenAdmin, async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;

    console.log("Dados recebidos para atualização:", req.body);

    const valida = pratoSchema.safeParse(req.body);
    if (!valida.success) {
        console.error("Erro de validação:", valida.error);
        res.status(400).json({
            erro: {
                message: "Dados inválidos",
                issues: valida.error.issues
            }
        });
        return;
    }

    const { nome, tipo, num_pessoas, preco, acompanhamento, descricao, foto, destaque } =
        valida.data;

    try {
        // Verifica se o prato existe
        const pratoExiste = await prisma.prato.findUnique({
            where: { id: Number(id) },
        });

        if (!pratoExiste) {
            res.status(404).json({ erro: "Prato não encontrado" });
            return;
        }

        const prato = await prisma.prato.update({
            where: { id: Number(id) },
            data: {
                nome,
                tipo,
                num_pessoas,
                preco,
                acompanhamento: acompanhamento || "",
                descricao: descricao || "",
                foto,
                destaque: destaque ?? true
            },
        });

        console.log("Prato atualizado com sucesso:", prato);
        res.status(200).json(prato);
    } catch (error) {
        console.error("Erro ao atualizar prato:", error);
        res.status(500).json({ erro: "Erro interno do servidor" });
    }
});

// Deletar prato (apenas admin)
router.delete("/:id", verificaTokenAdmin, async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;

    try {
        // Primeiro verifica se o prato existe
        const pratoExiste = await prisma.prato.findUnique({
            where: { id: Number(id) },
        });

        if (!pratoExiste) {
            res.status(404).json({ erro: "Prato não encontrado" });
            return;
        }

        // Deleta o prato (as fotos e avaliações serão deletadas automaticamente devido ao cascade)
        const prato = await prisma.prato.delete({
            where: { id: Number(id) },
        });

        res.status(200).json({ mensagem: "Prato deletado com sucesso", prato });
    } catch (error) {
        res.status(400).json({ erro: error });
    }
});

// Buscar prato por ID (público)
router.get("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const prato = await prisma.prato.findUnique({
            where: { id: Number(id) },
            include: {
                fotos: true,
                avaliacao: {
                    include: {
                        cliente: {
                            select: {
                                nome: true
                            }
                        }
                    },
                    orderBy: {
                        createdAt: "desc"
                    }
                }
            }
        });

        if (!prato) {
            res.status(404).json({ erro: "Prato não encontrado" });
            return;
        }

        res.status(200).json(prato);
    } catch (error) {
        res.status(400).json({ erro: error });
    }
});

// Pesquisar pratos (público)
router.get("/pesquisa/:termo", async (req, res) => {
    const { termo } = req.params;

    // tenta converter para número
    const termoNumero = Number(termo);

    // is Not a Number, ou seja, se não é um número: filtra por texto
    if (isNaN(termoNumero)) {
        try {
            const pratos = await prisma.prato.findMany({
                where: {
                    OR: [
                        { nome: { contains: termo } },
                        { descricao: { contains: termo } },
                        { acompanhamento: { contains: termo } }
                    ]
                },
                include: {
                    fotos: true
                }
            });
            res.status(200).json(pratos);
        } catch (error) {
            res.status(500).json({ erro: error });
        }
    } else {
        if (termoNumero <= 10) {
            try {
                const pratos = await prisma.prato.findMany({
                    where: { num_pessoas: termoNumero },
                    include: {
                        fotos: true
                    }
                });
                res.status(200).json(pratos);
            } catch (error) {
                res.status(500).json({ erro: error });
            }
        } else {
            try {
                const pratos = await prisma.prato.findMany({
                    where: { preco: { lte: termoNumero } },
                    include: {
                        fotos: true
                    }
                });
                res.status(200).json(pratos);
            } catch (error) {
                res.status(500).json({ erro: error });
            }
        }
    }
});

// Listar pratos por tipo (público)
router.get("/tipo/:tipo", async (req, res) => {
    const { tipo } = req.params;

    try {
        const pratos = await prisma.prato.findMany({
            where: {
                tipo: tipo.toUpperCase() as Tipo
            },
            include: {
                fotos: true
            },
            orderBy: { nome: "asc" }
        });
        res.status(200).json(pratos);
    } catch (error) {
        res.status(500).json({ erro: error });
    }
});

export default router;
