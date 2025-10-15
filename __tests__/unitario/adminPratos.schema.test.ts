import { z } from 'zod'
import { Tipo } from '@prisma/client'

afterAll(() => {
  jest.resetAllMocks()
})

// Replica do schema de adminPratos.ts
const pratoSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter no mínimo 3 caracteres' }).max(50, { message: 'Nome deve ter no máximo 50 caracteres' }),
  tipo: z.nativeEnum(Tipo, { message: 'Tipo deve ser um valor válido' }),
  num_pessoas: z.number().int().min(1, { message: 'Número de pessoas deve ser no mínimo 1' }).max(10, { message: 'Número de pessoas deve ser no máximo 10' }),
  preco: z.number().min(0.01, { message: 'Preço deve ser maior que 0' }).max(1000, { message: 'Preço deve ser no máximo R$ 1000' }),
  acompanhamento: z.string().optional(),
  descricao: z.string().optional(),
  foto: z.string().url({ message: 'URL da foto deve ser válida' }).min(1, { message: 'URL da foto é obrigatória' }),
  destaque: z.boolean().default(true)
})

describe('adminPratos schema - valores válidos, inválidos e extremos', () => {
  const base = {
    nome: 'Feijoada Tradicional',
    tipo: 'CARNE' as const,
    num_pessoas: 4,
    preco: 59.9,
    acompanhamento: 'Arroz, farofa',
    descricao: 'Porção para 4 pessoas',
    foto: 'https://exemplo.com/foto.jpg',
  }

  it('aceita payload válido (sem destaque, usa default)', () => {
    const res = pratoSchema.safeParse(base)
    expect(res.success).toBe(true)
    if (res.success) {
      expect(res.data.destaque).toBe(true)
    }
  })

  it('limites de nome (3, 50) e falha em 2 e 51', () => {
    expect(pratoSchema.safeParse({ ...base, nome: 'Abc' }).success).toBe(true)
    expect(pratoSchema.safeParse({ ...base, nome: 'A'.repeat(50) }).success).toBe(true)
    expect(pratoSchema.safeParse({ ...base, nome: 'Ab' }).success).toBe(false)
    expect(pratoSchema.safeParse({ ...base, nome: 'A'.repeat(51) }).success).toBe(false)
  })

  it('limites de num_pessoas (1,10) e falha fora', () => {
    expect(pratoSchema.safeParse({ ...base, num_pessoas: 1 }).success).toBe(true)
    expect(pratoSchema.safeParse({ ...base, num_pessoas: 10 }).success).toBe(true)
    expect(pratoSchema.safeParse({ ...base, num_pessoas: 0 }).success).toBe(false)
    expect(pratoSchema.safeParse({ ...base, num_pessoas: 11 }).success).toBe(false)
  })

  it('limites de preço (0.01,1000) e falha fora', () => {
    expect(pratoSchema.safeParse({ ...base, preco: 0.01 }).success).toBe(true)
    expect(pratoSchema.safeParse({ ...base, preco: 1000 }).success).toBe(true)
    expect(pratoSchema.safeParse({ ...base, preco: 0 }).success).toBe(false)
    expect(pratoSchema.safeParse({ ...base, preco: 1000.01 }).success).toBe(false)
  })

  it('falha com tipo inválido e URL inválida', () => {
    expect(pratoSchema.safeParse({ ...base, tipo: 'INVALIDO' as any }).success).toBe(false)
    expect(pratoSchema.safeParse({ ...base, foto: 'not-an-url' }).success).toBe(false)
  })
})
