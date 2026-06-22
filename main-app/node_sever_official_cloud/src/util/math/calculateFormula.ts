import { evaluate } from 'mathjs'

function calculateFormula(formula: string, data: any) {
  try {
    const result = evaluate(formula, data)
    //console.log('result', result)
    return result
  } catch (error: any) {
    console.error('Công thức sai:', error.message)
    return null
  }
}

export default calculateFormula
