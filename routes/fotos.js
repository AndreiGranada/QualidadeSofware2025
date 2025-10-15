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
const multer_1 = __importDefault(require("multer"));
const multer_storage_cloudinary_1 = require("multer-storage-cloudinary");
const cloudinary_1 = require("cloudinary");
cloudinary_1.v2.config({
    cloud_name: 'restaurante',
    api_key: '472927127781476',
    api_secret: '_M0vGvTyoITPWdzonYjbNhXtfHM' // Click 'View API Keys' above to copy your API secret
});
const storage = new multer_storage_cloudinary_1.CloudinaryStorage({
    cloudinary: cloudinary_1.v2,
    params: (req, file) => __awaiter(void 0, void 0, void 0, function* () {
        return {
            folder: 'restaurante',
            allowed_formats: ['jpg', 'jpeg', 'png'],
            public_id: `${Date.now()}-${file.originalname.split(".")[0]}`,
        };
    }),
});
const upload = (0, multer_1.default)({ storage });
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
const fotoSchema = zod_1.z.object({
    descricao: zod_1.z.string().min(5, { message: "Descrição da Foto deve possuir, no mínimo, 5 caracteres" }),
    pratoId: zod_1.z.coerce.number(),
});
router.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const fotos = yield prisma.foto.findMany({
            include: {
                prato: true,
            }
        });
        res.status(200).json(fotos);
    }
    catch (error) {
        res.status(500).json({ erro: error });
    }
}));
router.post("/", upload.single('imagem'), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const valida = fotoSchema.safeParse(req.body);
    if (!valida.success) {
        res.status(400).json({ erro: valida.error });
        return;
    }
    if (!req.file || !req.file.path) {
        res.status(400).json({ erro: "Envio da imagem é obrigatório" });
        return;
    }
    const { descricao, pratoId } = valida.data;
    const urlFoto = req.file.path;
    try {
        const foto = yield prisma.foto.create({
            data: { descricao, pratoId, url: urlFoto }
        });
        res.status(201).json(foto);
    }
    catch (error) {
        res.status(400).json({ error });
    }
}));
/*
router.delete("/:id", async (req, res) => {
  const { id } = req.params

  try {
    const carro = await prisma.carro.delete({
      where: { id: Number(id) }
    })
    res.status(200).json(carro)
  } catch (error) {
    res.status(400).json({ erro: error })
  }
})

router.put("/:id", async (req, res) => {
  const { id } = req.params

  const valida = carroSchema.safeParse(req.body)
  if (!valida.success) {
    res.status(400).json({ erro: valida.error })
    return
  }

  const { modelo, ano, preco, km, foto, acessorios,
    destaque, combustivel, marcaId } = valida.data

  try {
    const carro = await prisma.carro.update({
      where: { id: Number(id) },
      data: {
        modelo, ano, preco, km, foto, acessorios,
        destaque, combustivel, marcaId
      }
    })
    res.status(200).json(carro)
  } catch (error) {
    res.status(400).json({ error })
  }
})

router.get("/pesquisa/:termo", async (req, res) => {
  const { termo } = req.params

  // tenta converter para número
  const termoNumero = Number(termo)

  // is Not a Number, ou seja, se não é um número: filtra por texto
  if (isNaN(termoNumero)) {
    try {
      const carros = await prisma.carro.findMany({
        include: {
          marca: true,
        },
        where: {
          OR: [
            // mode: "insensitive" - para pesquisas no PostgreSQL não diferenciarem
            // caracteres maiúsculas de minúsculas (MySQL, não precisa)
            { modelo: { contains: termo, mode: "insensitive" } },
            { marca: { nome: { equals: termo, mode: "insensitive" } } }
          ]
        }
      })
      res.status(200).json(carros)
    } catch (error) {
      res.status(500).json({ erro: error })
    }
  } else {
    // Para números "pequenos", pesquisa por ano
    if (termoNumero <= 3000) {
      try {
        const carros = await prisma.carro.findMany({
          include: {
            marca: true,
          },
          where: { ano: termoNumero }
        })
        res.status(200).json(carros)
      } catch (error) {
        res.status(500).json({ erro: error })
      }
      // else: para números "maiores", pesquisa por preço
    } else {
      try {
        const carros = await prisma.carro.findMany({
          include: {
            marca: true,
          },
          where: { preco: { lte: termoNumero } }
        })
        res.status(200).json(carros)
      } catch (error) {
        res.status(500).json({ erro: error })
      }
    }
  }
})

router.get("/:id", async (req, res) => {
  const { id } = req.params

  try {
    const carro = await prisma.carro.findUnique({
      where: { id: Number(id)},
      include: {
        marca: true
      }
    })
    res.status(200).json(carro)
  } catch (error) {
    res.status(400).json(error)
  }
})
*/
exports.default = router;
