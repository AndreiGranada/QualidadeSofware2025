import { z } from 'zod'

const avaliacaoSchema = z.object({
  clienteId: z.string(),
  pratoId: z.number(),
  comentario: z.string().min(10, {
    message: 'O comentario avaliativo deve possuir no mínimo, 10 caracteres',
  }),
})

describe('avaliacoes schema - valores válidos, inválidos e extremos', () => {
  const base = { clienteId: 'uuid-qualquer', pratoId: 1, comentario: 'Excelente prato!' }

  it('aceita payload válido', () => {
    expect(avaliacaoSchema.safeParse(base).success).toBe(true)
  })

  it('falha quando comentario < 10', () => {
    expect(avaliacaoSchema.safeParse({ ...base, comentario: 'curto' }).success).toBe(false)
  })

  it('falha quando tipos não batem', () => {
    expect(avaliacaoSchema.safeParse({ ...base, clienteId: 123 as any }).success).toBe(false)
    expect(avaliacaoSchema.safeParse({ ...base, pratoId: '1' as any }).success).toBe(false)
  })
})
