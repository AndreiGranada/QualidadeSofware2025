import request from 'supertest'
import app from '../../app'
import jwt from 'jsonwebtoken'

// Mock do nodemailer para evitar envio real de emails
jest.mock('nodemailer', () => ({
  __esModule: true,
  default: {
    createTransport: () => ({
      sendMail: jest.fn().mockResolvedValue({ messageId: 'mocked-message-id' })
    })
  },
  createTransport: () => ({
    sendMail: jest.fn().mockResolvedValue({ messageId: 'mocked-message-id' })
  })
}))

function tokenSuperAdmin() {
  const payload = {
    adminLogadoId: 'test-super-admin-id',
    adminLogadoNome: 'Super Admin',
    adminLogadoNivel: 'SUPER_ADMIN',
  }
  const key = process.env.JWT_KEY || 'senhajwt'
  return jwt.sign(payload, key, { expiresIn: '1h' })
}

const auth = () => ({ Authorization: `Bearer ${tokenSuperAdmin()}` })

// Helper de prato válido
function pratoValido(overrides: Partial<any> = {}) {
  return {
    nome: 'Risoto de Cogumelos',
    tipo: 'VEGETARIANO',
    num_pessoas: 2,
    preco: 42.5,
    acompanhamento: 'Salada verde',
    descricao: 'Cremoso e aromático',
    foto: 'https://exemplo.com/risoto.jpg',
    destaque: false,
    ...overrides,
  }
}

describe('Fluxo E2E de Avaliações (cliente + admin)', () => {
  it('cria cliente e prato, avalia, admin responde e exclui', async () => {
    // 1) cria prato (admin)
    const crPrato = await request(app)
      .post('/admin/pratos')
      .set(auth())
      .send(pratoValido())
    expect(crPrato.status).toBe(201)
    const pratoId = crPrato.body.id as number
    expect(typeof pratoId).toBe('number')

    // 2) cria cliente (público)
    const email = `e2e+${Date.now()}@teste.com`
    const crCliente = await request(app)
      .post('/clientes')
      .send({
        nome: 'Cliente Teste E2E',
        email,
        senha: 'SenhaForte1!'
      })
    expect(crCliente.status).toBe(201)
    const clienteId = crCliente.body.id as string
    expect(typeof clienteId).toBe('string')

    // 3) cliente cria avaliação
    const comentario = 'Prato muito saboroso e bem servido.'
    const crAvaliacao = await request(app)
      .post('/avaliacoes')
      .send({ clienteId, pratoId, comentario })
    expect(crAvaliacao.status).toBe(201)
    const avaliacaoId = crAvaliacao.body.id as number

    // 4) admin lista avaliações e encontra a criada
    const lista = await request(app)
      .get('/admin/avaliacoes')
      .set(auth())
    expect(lista.status).toBe(200)
    const achada = (lista.body as any[]).find(a => a.id === avaliacaoId)
    expect(achada).toBeTruthy()

    // 5) admin responde avaliação (com nodemailer mockado)
    const resposta = 'Obrigado pela sua avaliação!'
    const resp = await request(app)
      .patch(`/admin/avaliacoes/${avaliacaoId}/responder`)
      .set(auth())
      .send({ resposta })
    expect(resp.status).toBe(200)

    // 6) admin exclui a avaliação
    const del = await request(app)
      .delete(`/admin/avaliacoes/${avaliacaoId}`)
      .set(auth())
    expect(del.status).toBe(200)
  })
})
