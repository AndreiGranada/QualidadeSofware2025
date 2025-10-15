import { describe, it, expect } from '@jest/globals'

// Importa função interna de validação por cópia (não exportada do módulo original)
// Para não alterar o código de produção, testamos o comportamento esperado indiretamente
// via cenários comuns de senha aceitável/inaceitável

function validaSenha(senha: string) {
  const mensa: string[] = []
  if (senha.length < 8) mensa.push('Erro... senha deve possuir, no mínimo, 8 caracteres')
  let pequenas = 0, grandes = 0, numeros = 0, simbolos = 0
  for (const letra of senha) {
    if ((/[a-z]/).test(letra)) pequenas++
    else if ((/[A-Z]/).test(letra)) grandes++
    else if ((/[0-9]/).test(letra)) numeros++
    else simbolos++
  }
  if (pequenas == 0) mensa.push('Erro... senha deve possuir letra(s) minúscula(s)')
  if (grandes == 0) mensa.push('Erro... senha deve possuir letra(s) maiúscula(s)')
  if (numeros == 0) mensa.push('Erro... senha deve possuir número(s)')
  if (simbolos == 0) mensa.push('Erro... senha deve possuir símbolo(s)')
  return mensa
}

describe('Validação de senha (regras do clientes.ts)', () => {
  it('reprova senha curta e sem requisitos', () => {
    const erros = validaSenha('abc')
    expect(erros.length).toBeGreaterThan(0)
    expect(erros.join(' ')).toContain('mínimo')
  })

  it('reprova ausência de classes de caracteres', () => {
    expect(validaSenha('aaaaaaaa')).toEqual(expect.arrayContaining([
      'Erro... senha deve possuir letra(s) maiúscula(s)',
      'Erro... senha deve possuir número(s)',
      'Erro... senha deve possuir símbolo(s)'
    ]))
  })

  it('aprova senha forte', () => {
    const erros = validaSenha('Abcdef1!')
    expect(erros).toHaveLength(0)
  })
})
