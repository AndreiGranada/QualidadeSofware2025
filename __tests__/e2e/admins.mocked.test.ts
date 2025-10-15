import request from 'supertest'
import jwt from 'jsonwebtoken'

// Mock do PrismaClient antes de importar o app
const adminsData = [
  { id: '1', nome: 'Super Admin', email: 'sa@ex.com', senha: 'hash', nivel: 'SUPER_ADMIN', ativo: true, createdAt: new Date(), updatedAt: new Date() },
]

jest.mock('@prisma/client', () => {
  const mockPrisma = {
    admin: {
      findMany: jest.fn().mockImplementation(async (args: any) => {
        if (args && args.select) {
          // Retorna apenas os campos selecionados
          return adminsData.map((a) => {
            const obj: any = {}
            for (const key of Object.keys(args.select)) {
              if (args.select[key]) obj[key] = (a as any)[key]
            }
            return obj
          })
        }
        return adminsData
      }),
    },
  }
  return {
    PrismaClient: jest.fn(() => mockPrisma),
    NivelAdmin: { OPERADOR: 'OPERADOR', MODERADOR: 'MODERADOR', ADMINISTRADOR: 'ADMINISTRADOR', SUPER_ADMIN: 'SUPER_ADMIN' },
    Tipo: { CARNE: 'CARNE', MASSAS: 'MASSAS', FRUTOS_DO_MAR: 'FRUTOS_DO_MAR', VEGETARIANO: 'VEGETARIANO', VEGANO: 'VEGANO', SALADA: 'SALADA', DOCE: 'DOCE', BEBIDAS: 'BEBIDAS' },
  }
})

import app from '../../app'

describe('Admins (mocked Prisma)', () => {
  const secret = process.env.JWT_KEY || 'test-secret'
  const superToken = jwt.sign({ adminLogadoId: '1', adminLogadoNome: 'SA', adminLogadoNivel: 'SUPER_ADMIN' }, secret, { expiresIn: '1h' })

  it('GET /admins com token SUPER_ADMIN retorna 200 e lista', async () => {
    const res = await request(app)
      .get('/admins')
      .set('Authorization', `Bearer ${superToken}`)

    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBe(1)
    expect(res.body[0]).not.toHaveProperty('senha')
  })
})
