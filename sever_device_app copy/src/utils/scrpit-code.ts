import vm from 'vm'
import acorn from 'acorn'
import * as walk from 'acorn-walk'

// Hàm kiểm tra mã có an toàn không bằng cách phân tích AST
function isSafe(code: string): boolean {
  try {
    const ast = acorn.parse(code, { ecmaVersion: 'latest' })

    let safe = true

    walk.simple(ast, {
      Identifier(node: any) {
        const blacklist = ['require', 'process', 'Function', 'eval', 'global', 'globalThis', 'constructor']
        if (blacklist.includes(node.name)) {
          safe = false
        }
      },
      MemberExpression(node: any) {
        const dangerousProps = ['constructor', '__proto__']
        if (node.property && dangerousProps.includes(node.property.name)) {
          safe = false
        }
      },
      CallExpression(node: any) {
        if (node.callee?.name === 'require' || node.callee?.name === 'eval') {
          safe = false
        }
      },
      NewExpression(node: any) {
        if (node.callee?.name === 'Function') {
          safe = false
        }
      }
    })

    return safe
  } catch (err) {
    return false // Sai cú pháp => không an toàn
  }
}

// Hàm chạy script trong môi trường an toàn
function runScriptCheckSafe(code: string, context: Record<string, any> = {}, time = 1000) {
  if (!isSafe(code)) throw new Error('🚨 Code không an toàn')

  const sandbox = { ...context, console }
  vm.createContext(sandbox)

  const script = new vm.Script(code)

  return script.runInContext(sandbox, { timeout: time }) // Giới hạn thời gian thực thi
}

// const code = `
//   const result = a * b;
//   console.log("Kết quả là:", result);
//   result;
// `

// const result = runScriptCheckSafe(code, { a: 10, b: 20 })
// console.log('Output:', result) // Output: 10

// const result = runScriptCheckSafe(operator, { a: 10, b: 20 })

export { runScriptCheckSafe }
