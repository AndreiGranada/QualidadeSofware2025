import { z } from 'zod'
import { Tipo } from '@prisma/client'

// Reproduz schema do routes/pratos.ts para teste unitário de validação
const pratoSchema = z.object({
  nome: z.string(),
  tipo: z.nativeEnum(Tipo),
  num_pessoas: z.number(),
  preco: z.number(),
  acompanhamento: z.string(),
  descricao: z.string(),
  foto: z.string(),
})

describe('Schema de Prato (Zod)', () => {
  it('valida um payload válido', () => {
    const payload = {
      nome: 'Bife acebolado',
      tipo: 'CARNE',
      num_pessoas: 2,
      preco: 49.9,
      acompanhamento: 'Arroz',
      descricao: 'Delícia',
      foto: 'http://img'
    }
    const res = pratoSchema.safeParse(payload)
    expect(res.success).toBe(true)
  })

  it('reprova um tipo inválido', () => {
    const res = pratoSchema.safeParse({
      nome: 'Bife', tipo: 'INVALIDO', num_pessoas: 2, preco: 10, acompanhamento: 'A', descricao: 'D', foto: 'x'
    } as any)
    expect(res.success).toBe(false)
  })

  it('reprova quando faltam campos', () => {
    const res = pratoSchema.safeParse({ nome: 'Bife' } as any)
    expect(res.success).toBe(false)
  })
})
