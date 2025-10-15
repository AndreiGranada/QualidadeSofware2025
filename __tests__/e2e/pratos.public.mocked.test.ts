import request from 'supertest'

// Mock do Prisma para pratos públicos
const pratosData = [
  { id: 1, nome: 'Bife', tipo: 'CARNE', num_pessoas: 2, preco: '49.90', acompanhamento: 'Arroz', descricao: 'Delícia', foto: 'http://img', destaque: true, createdAt: new Date(), updatedAt: new Date() },
]

jest.mock('@prisma/client', () => {
  const mockPrisma = {
    prato: {
      findMany: jest.fn().mockResolvedValue(pratosData),
    },
  }
  return {
    PrismaClient: jest.fn(() => mockPrisma),
    Tipo: { CARNE: 'CARNE' },
  }
})

import app from '../../app'

describe('Pratos público (mocked Prisma)', () => {
  it('GET /pratos retorna lista', async () => {
    const res = await request(app).get('/pratos')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body[0]).toHaveProperty('nome', 'Bife')
  })
})
