const changeDataType = (dataType: string, newDataType: string, value: any): any => {
    // Chuẩn hoá kiểu (tránh phân biệt hoa/thường)
    const from = dataType.toUpperCase();
    const to = newDataType.toUpperCase();

    // Nếu cùng kiểu thì trả về luôn
    if (from === to) return value;

    // B1: ép về số / bool / string “cơ bản” từ kiểu gốc
    let base: any = value;
    switch (from) {
        case 'UINT8':
        case 'UINT16':
        case 'UINT32':
        case 'INT8':
        case 'INT16':
        case 'INT32':
        case 'FLOAT':
        case 'DOUBLE':
            base = Number(value);
            break;
        case 'BOOLEAN':
            base = Boolean(value);
            break;
        case 'STRING':
            base = String(value);
            break;
        default:
            base = value;
    }

    // B2: chuyển sang kiểu đích
    switch (to) {
        case 'UINT8':
            return Math.max(0, Math.min(255, base >>> 0));
        case 'UINT16':
            return Math.max(0, Math.min(0xFFFF, base >>> 0));
        case 'UINT32':
            return Math.max(0, Math.min(0xFFFFFFFF, base >>> 0));
        case 'INT8':
            return Math.max(-128, Math.min(127, base | 0));
        case 'INT16':
            return Math.max(-32768, Math.min(32767, base | 0));
        case 'INT32':
            return base | 0;
        case 'FLOAT':
            return Number(base);
        case 'DOUBLE':
            return Number(base);
        case 'BOOLEAN':
            return Boolean(base);
        case 'STRING':
            return String(base);
        default:
            // không biết kiểu đích thì trả về giá trị gốc
            return value;
    }
};

export { changeDataType }