import { PrismaClient, NivelAdmin } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function createAdmin() {
    try {
        // Verificar se já existe um admin
        const existingAdmin = await prisma.admin.findFirst({
            where: { email: 'admin@restaurante.com' }
        })

        if (existingAdmin) {
            console.log('Admin já existe:', existingAdmin.email)
            return
        }

        // Criar hash da senha
        const hashedPassword = bcrypt.hashSync('admin123', 10)

        // Criar o admin
        const admin = await prisma.admin.create({
            data: {
                nome: 'Administrador',
                email: 'admin@restaurante.com',
                senha: hashedPassword,
                nivel: NivelAdmin.SUPER_ADMIN,
                ativo: true
            }
        })

        console.log('Admin criado com sucesso:', admin.email)
        console.log('Senha: admin123')
    } catch (error) {
        console.error('Erro ao criar admin:', error)
    } finally {
        await prisma.$disconnect()
    }
}

createAdmin()
