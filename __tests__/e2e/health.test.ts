import request from 'supertest'
import app from '../../app'

describe('Healthcheck', () => {
  it('GET / deve responder API: Restaurante', async () => {
    const res = await request(app).get('/')
    expect(res.status).toBe(200)
    expect(res.text).toContain('API: Restaurante')
  })
})
