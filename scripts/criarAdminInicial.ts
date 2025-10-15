import { PrismaClient, NivelAdmin } from "@prisma/client"
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function criarAdminInicial() {
    try {
        // Verifica se já existe algum super admin
        const superAdminExistente = await prisma.admin.findFirst({
            where: {
                nivel: NivelAdmin.SUPER_ADMIN
            }
        })

        if (superAdminExistente) {
            console.log("Já existe um super administrador cadastrado.")
            return
        }

        // Criar senha hash
        const salt = bcrypt.genSaltSync(12)
        const senhaHash = bcrypt.hashSync("SuperAdmin123!", salt)

        // Criar super admin inicial
        const superAdmin = await prisma.admin.create({
            data: {
                nome: "Super Administrador",
                email: "superadmin@restaurante.com",
                senha: senhaHash,
                nivel: NivelAdmin.SUPER_ADMIN,
                ativo: true
            }
        })

        console.log("Super Administrador criado com sucesso:")
        console.log("Email: superadmin@restaurante.com")
        console.log("Senha: SuperAdmin123!")
        console.log("Nível: 1 (Super Admin - pode gerenciar tudo)")
        console.log("ID:", superAdmin.id)

        // Criar também um admin moderador de exemplo
        const senhaModeradorHash = bcrypt.hashSync("Moderador123!", salt)
        const moderador = await prisma.admin.create({
            data: {
                nome: "Administrador Moderador",
                email: "moderador@restaurante.com",
                senha: senhaModeradorHash,
                nivel: NivelAdmin.MODERADOR,
                ativo: true
            }
        })

        console.log("\nAdministrador Moderador criado com sucesso:")
        console.log("Email: moderador@restaurante.com")
        console.log("Senha: Moderador123!")
        console.log("Nível: 2 (Moderador - permissões intermediárias)")
        console.log("ID:", moderador.id)

    } catch (error) {
        console.error("Erro ao criar administradores:", error)
    } finally {
        await prisma.$disconnect()
    }
}

criarAdminInicial()
