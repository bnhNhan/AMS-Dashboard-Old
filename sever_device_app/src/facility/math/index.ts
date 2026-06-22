import { evaluate } from 'mathjs'

interface HandleType {
    condition: string // "x<1"
    math: string // "x*10"
    round: number // 2
    defaultValue: {
        main: number // 0
        disConnect: number // null
    }
    advance?: any
}

const handleMath = (handle: HandleType, value: any): number | null => {
    const { condition, math, round, defaultValue, advance } = handle
    if (condition) {
        const result = evaluate(math, { x: value })
        if (result !== undefined) {
            const num = Number(result)
            if (Number.isNaN(num)) return null
            // làm tròn tới `round` chữ số thập phân, vẫn trả về number
            return Number(num.toFixed(round))
        } else {
            return null
        }
    } else {
        return defaultValue?.main || 0
    }
}

const handleInteg = (integ: number, value: any, oldValue: any): any => {
    switch (integ) {
        case 0:
            return value;
        case 1:
            return value;
        case 2:
            return value;
        case 3:
            if (value - oldValue <= 0) {
                return oldValue;
            } else {
                return value - oldValue;
            }
        default:
            return value;
    }
}

export { handleMath, handleInteg }