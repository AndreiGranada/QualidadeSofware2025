import request from 'supertest'
import app from '../../app'

async function loginSuperAdmin() {
  const res = await request(app)
    .post('/admins/login')
    .send({ email: 'superadmin@restaurante.com', senha: 'SuperAdmin123!' })
  expect(res.status).toBe(200)
  return res.body.token as string
}

describe('Admins (E2E com DB)', () => {
  let token: string

  beforeAll(async () => {
    token = await loginSuperAdmin()
  })

  it('GET /admins com token retorna lista', async () => {
    const res = await request(app)
      .get('/admins')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })
})
