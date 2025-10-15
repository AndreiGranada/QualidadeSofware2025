import { PrismaClient } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import nodemailer from "nodemailer";

const prisma = new PrismaClient();
const router = Router();

// const mailtrap = new MailtrapClient

const avaliacaoSchema = z.object({
  clienteId: z.string(),
  pratoId: z.number(),
  comentario: z.string().min(10, {
    message: "O comentario avaliativo deve possuir no mínimo, 10 caracteres",
  }),
});

router.get("/", async (req, res) => {
  try {
    const avaliacoes = await prisma.avaliacao.findMany({
      include: {
        cliente: true,
        prato: true,
      },
      orderBy: { id: "desc" },
    });

    res.status(200).json(avaliacoes);
  } catch (error) {
    res.status(400).json(error);
  }
});

router.post("/", async (req, res) => {
  const valida = avaliacaoSchema.safeParse(req.body);
  if (!valida.success) {
    res.status(400).json({ erro: valida.error });
    return;
  }
  const { clienteId, pratoId, comentario } = valida.data;

  try {
    const avaliacao = await prisma.avaliacao.create({
      data: { clienteId, pratoId, comentario },
    });
    res.status(201).json(avaliacao);
  } catch (error) {
    res.status(400).json(error);
  }
});

async function enviaEmail(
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
}

// Função de envio de email movida para ser usada apenas pelo admin

router.get("/:clienteId", async (req, res) => {
  const { clienteId } = req.params;
  try {
    const avaliacoes = await prisma.avaliacao.findMany({
      where: { clienteId },
      include: {
        prato: true,
      },
    });

    res.status(200).json(avaliacoes);
  } catch (error) {
    res.status(400).json(error);
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const avaliacao = await prisma.avaliacao.delete({
      where: { id: Number(id) },
    });
    res.status(200).json(avaliacao);
  } catch (error) {
    res.status(400).json(error);
  }
});

export default router;
