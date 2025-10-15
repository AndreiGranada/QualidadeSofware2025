import request from 'supertest'

// Mock Prisma para login de admin
const mockAdmin = { id: '1', nome: 'Admin', email: 'admin@ex.com', senha: '$2b$12$abcdefghijkABCDEFGHIJK1234567890abcdefghijkABCDEFGHIJK12', nivel: 'SUPER_ADMIN' }

jest.mock('@prisma/client', () => {
  const mockPrisma = {
    admin: {
      findFirst: jest.fn().mockImplementation(async ({ where: { email } }: any) => {
        if (email === mockAdmin.email) return mockAdmin
        return null
      })
    },
  }
  return {
    PrismaClient: jest.fn(() => mockPrisma),
  }
})

// Mock do bcrypt para controle do compare
jest.mock('bcrypt', () => ({
  compareSync: (senha: string, hash: string) => senha === 'SenhaCorreta1!',
  genSaltSync: () => 'salt',
  hashSync: () => 'hash'
}))

import app from '../../app'

describe('Admin Login (mocked)', () => {
  it('falha com email/senha ausentes', async () => {
    const res = await request(app).post('/admins/login').send({})
    expect(res.status).toBe(400)
  })

  it('falha com credenciais incorretas', async () => {
    const res = await request(app).post('/admins/login').send({ email: 'admin@ex.com', senha: 'Errada' })
    expect(res.status).toBe(400)
  })

  it('sucesso com credenciais corretas retorna token', async () => {
    const res = await request(app).post('/admins/login').send({ email: 'admin@ex.com', senha: 'SenhaCorreta1!' })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('token')
  })
})
