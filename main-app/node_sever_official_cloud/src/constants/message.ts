// src/constants/message.ts

export const Messages = {
  // ✅ Thành công
  SUCCESS: 'Thành công!',
  CREATED_SUCCESS: 'Tạo mới thành công!',
  UPDATED_SUCCESS: 'Cập nhật thành công!',
  DELETED_SUCCESS: 'Xóa thành công!',

  // ❌ Lỗi chung
  BAD_REQUEST: 'Yêu cầu không hợp lệ!',
  UNAUTHORIZED: 'Bạn chưa đăng nhập hoặc token không hợp lệ!',
  FORBIDDEN: 'Bạn không có quyền thực hiện hành động này!',
  NOT_FOUND: 'Không tìm thấy tài nguyên!',
  SERVER_ERROR: 'Đã có lỗi xảy ra trên server!',

  // 🔐 Lỗi xác thực
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng!',
  ACCOUNT_LOCKED: 'Tài khoản của bạn đã bị khóa!',
  ACCOUNT_INACTIVE: 'Tài khoản chưa được kích hoạt!',

  // 👤 Lỗi người dùng
  USER_ALREADY_EXISTS: 'Người dùng đã tồn tại!',
  USER_NOT_FOUND: 'Không tìm thấy người dùng!',
  INVALID_USER_ROLE: 'Vai trò người dùng không hợp lệ!',

  // 🔄 Lỗi yêu cầu
  EMAIL_ALREADY_IN_USE: 'Email này đã được sử dụng!',
  PASSWORD_TOO_WEAK: 'Mật khẩu quá yếu! Hãy chọn mật khẩu mạnh hơn.',
  MISSING_FIELDS: 'Thiếu thông tin bắt buộc!',

  // 📂 Lỗi file upload
  FILE_TOO_LARGE: 'Tệp tin quá lớn!',
  UNSUPPORTED_FILE_TYPE: 'Định dạng tệp không được hỗ trợ!',

  // 🔄 Xác thực JWT
  TOKEN_EXPIRED: 'Token đã hết hạn!',
  TOKEN_INVALID: 'Token không hợp lệ!'
}
