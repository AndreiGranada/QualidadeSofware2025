import { PrismaClient, NivelAdmin } from "@prisma/client"
import { Router } from "express"
import bcrypt from 'bcrypt'
import { z } from 'zod'
import { verificaTokenAdmin, verificaNivelAdmin, verificaSuperAdmin, AuthenticatedRequest } from './middlewares/verificaTokenAdmin'

const prisma = new PrismaClient()
const router = Router()

const adminSchema = z.object({
    nome: z.string().min(10,
        { message: "Nome deve possuir, no mínimo, 10 caracteres" }),
    email: z.string().email(),
    senha: z.string(),
    nivel: z.nativeEnum(NivelAdmin, { message: "Nível deve ser um valor válido" })
})

const adminUpdateSchema = z.object({
    nome: z.string().min(10,
        { message: "Nome deve possuir, no mínimo, 10 caracteres" }).optional(),
    email: z.string().email().optional(),
    senha: z.string().optional(),
    nivel: z.nativeEnum(NivelAdmin, { message: "Nível deve ser um valor válido" }).optional(),
    ativo: z.boolean().optional()
})

// Listar todos os admins (apenas super admin pode ver todos)
router.get("/", verificaTokenAdmin, verificaSuperAdmin, async (req, res) => {
    try {
        const admins = await prisma.admin.findMany({
            select: {
                id: true,
                nome: true,
                email: true,
                nivel: true,
                ativo: true,
                createdAt: true,
                updatedAt: true
            }
        })
        res.status(200).json(admins)
    } catch (error) {
        res.status(400).json(error)
    }
})

function validaSenha(senha: string) {

    const mensa: string[] = []

    // .length: retorna o tamanho da string (da senha)
    if (senha.length < 8) {
        mensa.push("Erro... senha deve possuir, no mínimo, 8 caracteres")
    }

    // contadores
    let pequenas = 0
    let grandes = 0
    let numeros = 0
    let simbolos = 0

    // senha = "abc123"
    // letra = "a"

    // percorre as letras da variável senha
    for (const letra of senha) {
        // expressão regular
        if ((/[a-z]/).test(letra)) {
            pequenas++
        }
        else if ((/[A-Z]/).test(letra)) {
            grandes++
        }
        else if ((/[0-9]/).test(letra)) {
            numeros++
        } else {
            simbolos++
        }
    }

    if (pequenas == 0) {
        mensa.push("Erro... senha deve possuir letra(s) minúscula(s)")
    }

    if (grandes == 0) {
        mensa.push("Erro... senha deve possuir letra(s) maiúscula(s)")
    }

    if (numeros == 0) {
        mensa.push("Erro... senha deve possuir número(s)")
    }

    if (simbolos == 0) {
        mensa.push("Erro... senha deve possuir símbolo(s)")
    }

    return mensa
}

// Criar novo admin (apenas super admin pode criar outros admins)
router.post("/", verificaTokenAdmin, verificaSuperAdmin, async (req, res) => {

    const valida = adminSchema.safeParse(req.body)
    if (!valida.success) {
        res.status(400).json({ erro: valida.error })
        return
    }

    const erros = validaSenha(valida.data.senha)
    if (erros.length > 0) {
        res.status(400).json({ erro: erros.join("; ") })
        return
    }

    // 12 é o número de voltas (repetições) que o algoritmo faz
    // para gerar o salt (sal/tempero)
    const salt = bcrypt.genSaltSync(12)
    // gera o hash da senha acrescida do salt
    const hash = bcrypt.hashSync(valida.data.senha, salt)

    const { nome, email, nivel } = valida.data

    // para o campo senha, atribui o hash gerado
    try {
        const admin = await prisma.admin.create({
            data: { nome, email, senha: hash, nivel }
        })

        // Não retornar a senha hash na resposta
        const { senha: _, ...adminSemSenha } = admin
        res.status(201).json(adminSemSenha)
    } catch (error) {
        res.status(400).json(error)
    }
})

// Obter admin por ID (super admin pode ver qualquer admin, outros só podem ver a si mesmos)
router.get("/:id", verificaTokenAdmin, async (req: AuthenticatedRequest, res) => {
    const { id } = req.params

    // Verificar se o admin está tentando acessar seus próprios dados ou se é super admin
    if (req.adminLogadoId !== id && req.adminLogadoNivel !== NivelAdmin.SUPER_ADMIN) {
        res.status(403).json({ erro: "Acesso negado" })
        return
    }

    try {
        const admin = await prisma.admin.findFirst({
            where: { id },
            select: {
                id: true,
                nome: true,
                email: true,
                nivel: true,
                ativo: true,
                createdAt: true,
                updatedAt: true
            }
        })

        if (!admin) {
            res.status(404).json({ erro: "Admin não encontrado" })
            return
        }

        res.status(200).json(admin)
    } catch (error) {
        res.status(400).json(error)
    }
})

// Atualizar admin (super admin pode atualizar qualquer admin, outros só podem atualizar a si mesmos)
router.put("/:id", verificaTokenAdmin, async (req: AuthenticatedRequest, res) => {
    const { id } = req.params

    // Verificar se o admin está tentando atualizar seus próprios dados ou se é super admin
    if (req.adminLogadoId !== id && req.adminLogadoNivel !== NivelAdmin.SUPER_ADMIN) {
        res.status(403).json({ erro: "Acesso negado" })
        return
    }

    const valida = adminUpdateSchema.safeParse(req.body)
    if (!valida.success) {
        res.status(400).json({ erro: valida.error })
        return
    }

    const dadosAtualizacao: any = {}

    if (valida.data.nome) {
        dadosAtualizacao.nome = valida.data.nome
    }

    if (valida.data.email) {
        dadosAtualizacao.email = valida.data.email
    }

    if (valida.data.senha) {
        const erros = validaSenha(valida.data.senha)
        if (erros.length > 0) {
            res.status(400).json({ erro: erros.join("; ") })
            return
        }

        const salt = bcrypt.genSaltSync(12)
        dadosAtualizacao.senha = bcrypt.hashSync(valida.data.senha, salt)
    }

    // Apenas super admin pode alterar nível e status ativo
    if (req.adminLogadoNivel === NivelAdmin.SUPER_ADMIN) {
        if (valida.data.nivel !== undefined) {
            dadosAtualizacao.nivel = valida.data.nivel
        }
        if (valida.data.ativo !== undefined) {
            dadosAtualizacao.ativo = valida.data.ativo
        }
    }

    try {
        const admin = await prisma.admin.update({
            where: { id },
            data: dadosAtualizacao,
            select: {
                id: true,
                nome: true,
                email: true,
                nivel: true,
                ativo: true,
                createdAt: true,
                updatedAt: true
            }
        })

        res.status(200).json(admin)
    } catch (error) {
        res.status(400).json(error)
    }
})

// Desativar admin (apenas super admin pode desativar outros admins)
router.patch("/:id/desativar", verificaTokenAdmin, verificaSuperAdmin, async (req, res) => {
    const { id } = req.params

    try {
        const admin = await prisma.admin.update({
            where: { id },
            data: { ativo: false },
            select: {
                id: true,
                nome: true,
                email: true,
                nivel: true,
                ativo: true,
                updatedAt: true
            }
        })

        res.status(200).json({ message: "Admin desativado com sucesso", admin })
    } catch (error) {
        res.status(400).json(error)
    }
})

// Ativar admin (apenas super admin pode ativar outros admins)
router.patch("/:id/ativar", verificaTokenAdmin, verificaSuperAdmin, async (req, res) => {
    const { id } = req.params

    try {
        const admin = await prisma.admin.update({
            where: { id },
            data: { ativo: true },
            select: {
                id: true,
                nome: true,
                email: true,
                nivel: true,
                ativo: true,
                updatedAt: true
            }
        })

        res.status(200).json({ message: "Admin ativado com sucesso", admin })
    } catch (error) {
        res.status(400).json(error)
    }
})

// Listar permissões disponíveis
router.get("/meta/permissoes", verificaTokenAdmin, async (req, res) => {
    const permissoes = {
        [NivelAdmin.OPERADOR]: {
            nome: "Operador",
            descricao: "Permissões básicas - pode visualizar dados",
            nivel: 1
        },
        [NivelAdmin.MODERADOR]: {
            nome: "Moderador",
            descricao: "Permissões intermediárias - pode modificar dados básicos",
            nivel: 2
        },
        [NivelAdmin.ADMINISTRADOR]: {
            nome: "Administrador",
            descricao: "Permissões avançadas - pode gerenciar a maior parte do sistema",
            nivel: 3
        },
        [NivelAdmin.SUPER_ADMIN]: {
            nome: "Super Administrador",
            descricao: "Permissões completas - pode gerenciar tudo no sistema",
            nivel: 4
        }
    }

    res.status(200).json(permissoes)
})

export default router
