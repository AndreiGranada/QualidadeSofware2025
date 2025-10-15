// routes/redefinirsenha.ts
import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const router = Router();

const schema = z.object({
    token: z.string(),
    novaSenha: z.string().min(6),
});

router.post("/", async (req, res) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ erro: parsed.error.flatten().fieldErrors });
    }

    const { token, novaSenha } = parsed.data;

    const tokenValido = await prisma.tokenRecuperacao.findFirst({
        where: { token },
        include: { cliente: true },
    });

    if (!tokenValido || tokenValido.expiracao < new Date()) {
        return res.status(400).json({ erro: "Token inválido ou expirado." });
    }

    const novaSenhaHash = await bcrypt.hash(novaSenha, 10);

    await prisma.cliente.update({
        where: { id: tokenValido.clienteId },
        data: { senha: novaSenhaHash },
    });

    await prisma.tokenRecuperacao.deleteMany({
        where: { clienteId: tokenValido.clienteId },
    });

    return res.status(200).json({ mensagem: "Senha redefinida com sucesso." });
});

export default router;
