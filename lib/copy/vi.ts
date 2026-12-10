/** All user-facing strings that are errors/toasts/key labels live here (add other locales later). */
export const vi = {
  common: { retry: 'Thử lại', back: 'Quay lại', continue: 'Tiếp tục' },
  errors: {
    OFFLINE: 'Không có kết nối mạng. Tiến độ của bạn vẫn được lưu trên máy và sẽ đồng bộ sau.',
    RATE_LIMITED: 'Bạn thử quá nhiều lần. Vui lòng đợi một lát rồi thử lại.',
    AUTH_INVALID: 'Thông tin đăng nhập chưa đúng. Hãy kiểm tra lại rồi thử nhé.',
    AUTH_REQUIRES_RECENT_LOGIN: 'Vì lý do bảo mật, hãy nhập lại mật khẩu để tiếp tục.',
    AUTH_CONFLICT: 'Không thể hoàn tất với thông tin này. Hãy thử cách đăng nhập khác.',
    PERMISSION_DENIED: 'Bạn không có quyền thực hiện thao tác này.',
    NOT_FOUND: 'Không tìm thấy nội dung này.',
    INVALID_DATA: 'Dữ liệu không hợp lệ.',
    UNKNOWN: 'Đã có lỗi xảy ra. Vui lòng thử lại.',
  },
} as const;
