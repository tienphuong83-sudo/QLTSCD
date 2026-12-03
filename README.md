# Quản lý & Kiểm kê Tài sản

Phần mềm quản lý và kiểm kê tài sản hằng năm cho trường học hoặc đơn vị sự nghiệp. Chạy **offline ngay trong trình duyệt** (Chrome/Edge), không cần cài đặt hay máy chủ.

## Tính năng chính
- **Sổ tài sản:** quản lý theo bộ phận, khu vực và loại (TSCĐ / Công cụ dụng cụ). Có điều chuyển, thanh lý/ghi giảm và lịch sử biến động.
- **Nhập từ Excel:** đọc nhiều file **.xls / .xlsx** cùng lúc theo mẫu *"DANH MỤC TÀI SẢN CỐ ĐỊNH/ DỤNG CỤ"*.
- **Kiểm kê hằng năm:**
  - chụp lại số liệu sổ sách khi tạo đợt;
  - nhập số lượng thực tế, tự tính chênh lệch thừa/thiếu;
  - in biên bản; chốt kiểm kê để cập nhật vào sổ.
- **Xuất ra Excel / bản in đúng mẫu** danh mục kiểm kê của đơn vị.
- **Báo cáo** theo bộ phận, loại, nguồn vốn, tình trạng; có hao mòn và giá trị còn lại.
- **Sao lưu / khôi phục** dữ liệu ra file `.json`.

## Sử dụng
Tải toàn bộ thư mục về máy, rồi mở `index.html` bằng Chrome hoặc Edge. Xem hướng dẫn chi tiết trong [HUONG_DAN.md](HUONG_DAN.md).

> Dữ liệu được lưu trong trình duyệt của từng máy. Hãy **sao lưu định kỳ** trong *Cài đặt & Sao lưu*.

## Cấu trúc
| File | Nội dung |
|---|---|
| `index.html` | Toàn bộ giao diện và nghiệp vụ |
| `excel-reader.js` | Bộ đọc .xls (BIFF8/BIFF5), .xlsx, .csv, tự viết, không dùng thư viện ngoài |
| `tools/serve.ps1` | Máy chủ cục bộ để kiểm thử với file Excel mẫu |
| `.claude/skills/sua-loi/` | Skill cho Claude Code: tự chẩn đoán và sửa lỗi |
| `CLAUDE.md` | Ghi chú kỹ thuật cho Claude Code |

## Bảo mật dữ liệu
**Không** đưa file Excel danh mục tài sản thật hoặc file sao lưu `.json` lên kho này. `.gitignore` đã chặn sẵn các đuôi `.xls`, `.xlsx`, `.csv` và `SaoLuu_*.json`.
