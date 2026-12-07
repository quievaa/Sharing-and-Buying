# KT Store — Sharing & Buying Digital Accounts

Website mua bán & chia sẻ slot tài khoản công nghệ bản quyền (AI, Streaming, Design, Dev/Cloud, VPN, Học tập) với giao diện đen Obsidian (`#06070a` / `#11141c` + `#00d4ff`), xây dựng theo kiến trúc Next.js + Tailwind CSS v4 từ dự án **RENTALMANAGEMENT**.

## Tính năng nổi bật
- **Trang chủ 9 phân khu (`/`)**: Hero Spotlight + thanh tìm kiếm 4 cột theo dịch vụ / danh mục / hình thức tài khoản, danh sách tài khoản bán chạy, nhóm theo nhu cầu, quy trình nhận tự động 3 bước, nhóm mua chung (Sharing Pool), cam kết bảo hành Full Time & FAQ.
- **Kho tài khoản (`/products`)**: Lọc theo 6 nhóm ứng dụng (AI, Giải trí, Thiết kế, Dev & Cloud, VPN, Học tập), hình thức gói (Nâng cấp chính chủ / Cấp riêng / Share Slot), khoảng giá, Flash Sale và giao tự động 30 giây.
- **Chi tiết gói (`/products/[id]`)**: Chọn thời hạn (1T / 3T / 6T / 1 Năm), nhập Email cần nâng cấp chính chủ, quyền lợi, lưu ý sử dụng & chính sách bảo hành.
- **Nhóm Mua Chung / Share Slot (`/sharing`)**: Theo dõi số chỗ đã lấp/còn trống theo thời gian thực (Netflix 4K, YouTube Family, Google One 2TB, Spotify, Canva Pro, Duolingo) và giữ slot chỉ với 1 click.
- **Thanh toán & Giao tài khoản tự động (`/checkout`)**: Thanh toán qua VietQR, Ví KT, MoMo, VNPay, hỗ trợ mã giảm giá (`GEMINIPRO`, `KTSHARE10`, `NEWUSER`) và trả ngay thông tin đăng nhập / lời mời nâng cấp sau thanh toán.
- **Kho Tài Khoản cá nhân (`/account`)**: Xem lại email/mật khẩu (ẩn/hiện & sao chép 1 chạm), mã PIN profile, hạn sử dụng và gửi yêu cầu bảo hành 1 đổi 1.
- **Quản trị kho tài khoản (`/admin`)**: Theo dõi doanh thu, thêm gói tài khoản mới, tăng/giảm số lượng key/slot tồn kho và cập nhật trạng thái đơn hàng.

## Khởi chạy
```bash
npm install
npm run dev
```
Mở `http://localhost:3000`.
