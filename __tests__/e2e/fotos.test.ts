import request from 'supertest'
import app from '../../app'

describe('Fotos - upload', () => {
  it('POST /fotos sem arquivo deve retornar 400', async () => {
    const res = await request(app)
      .post('/fotos')
      .field('descricao', 'Foto teste')
      .field('pratoId', '1')
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('erro')
  })
})
