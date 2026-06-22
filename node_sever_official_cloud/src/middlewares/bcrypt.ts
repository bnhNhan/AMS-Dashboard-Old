import bcrypt from 'bcryptjs';

// 🔹 Hash password 
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10); // Tạo salt với 10 rounds
  return await bcrypt.hash(password, salt); // Trả về chuỗi đã hash
}

// 🔹 So sánh mật khẩu (dùng khi đăng nhập)
export async function comparePasswords(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return await bcrypt.compare(plainPassword, hashedPassword);
}
