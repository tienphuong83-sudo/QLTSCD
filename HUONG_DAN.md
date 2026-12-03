# Phần mềm Quản lý & Kiểm kê Tài sản Trường học

## Cách chạy
- Không cần cài đặt. Nhấp đúp vào `index.html` để mở bằng **Google Chrome** hoặc **Microsoft Edge**.
- Hai file `index.html` và `excel-reader.js` phải luôn **nằm cùng một thư mục**. Khi chép sang máy khác, hãy chép cả thư mục.
- Dữ liệu được lưu trong trình duyệt **của máy đó** (chạy offline, không cần Internet).
- ⚠ **Hãy sao lưu định kỳ**: vào *Cài đặt & Sao lưu → Sao lưu dữ liệu ra file* (file `.json`) rồi cất vào USB hoặc Google Drive.
  Nếu đổi máy hoặc xóa dữ liệu trình duyệt thì dùng *Khôi phục từ file sao lưu*.

## Lần đầu sử dụng
1. **Cài đặt & Sao lưu**: nhập tên trường, cơ quan chủ quản, hiệu trưởng, kế toán và địa danh (để in lên biểu mẫu).
2. **Danh mục**: chỉnh lại danh sách phòng/nơi sử dụng và loại tài sản; đặt **tỷ lệ hao mòn (%/năm)** theo quy định hiện hành.
3. **Tài sản → ⬆ Nhập từ Excel (nhiều file)**: nhập thẳng các file danh mục kiểm kê đang dùng (mẫu *"DANH MỤC TÀI SẢN CỐ ĐỊNH/ DỤNG CỤ"*).

## Nhập từ file Excel theo mẫu kiểm kê
- **Chọn file:** có thể chọn nhiều file .xls/.xlsx cùng lúc, chọn **cả thư mục**, hoặc kéo thả file vào. Phần mềm đọc tất cả các sheet trong mỗi file.
- **Nhận diện tự động:**
  - **Bộ phận:** lấy từ dòng `ĐƠN VỊ: ...` hoặc `PHÒNG: ...`.
  - **Thời điểm:** lấy từ dòng `Có đến: 0 giờ, ngày ...`.
  - **Khu vực:** các mục `A - VĂN PHÒNG KHOA - P.110`…
  - **Loại:** mục `I. TÀI SẢN CỐ ĐỊNH` / `II. CÔNG CỤ, DỤNG CỤ`.
  - **Phòng con:** dòng tiêu đề như `1 Phòng dạy Piano` (dòng ngay sau nó đánh số lại từ 1).
  - **Thông số:** các dòng `-CPU…`, `-SSD…` được gộp vào tài sản ngay phía trên.
  - **Ngày sử dụng:** đọc được mọi kiểu ghi: `43074`, `13/8/2017`, `06.08.2020`, `2021`.
  - **Tình trạng:**
    - ghi chú có chữ "hỏng" → *Hỏng nặng*;
    - ghi chú có chữ "thanh lý", sheet *"TS thanh lý"* hoặc mục *"TÀI SẢN ĐỀ XUẤT THANH LÝ"* → *Chờ thanh lý*.
  - **Tổ kiểm kê:** danh sách thành viên và Tổ trưởng ở cuối mẫu được đưa vào phần Cài đặt.
- **Trước khi bấm nhập:**
  - Có thể **sửa tên bộ phận** và **bỏ chọn sheet** không cần nhập.
  - Bấm **Xem** để xem từng dòng sẽ được nhập.
  - ⚠ *Trùng bộ phận*: cùng file có 2 sheet cùng một bộ phận (vd. bản cũ và bản "mới"), nên bỏ chọn một sheet.
- **Chế độ nhập:**
  - **Thay thế** (mặc định): xóa tài sản cũ của các bộ phận trùng tên rồi nhập lại. Dùng khi cập nhật danh mục hằng năm.
  - **Thêm mới:** giữ tài sản cũ và thêm vào.
- **Lưu ý về dữ liệu gốc:**
  - Mẫu không có mã tài sản nên phần mềm tự sinh mã (`TS2026-0001`…).
  - Mẫu không có đơn giá nên nguyên giá = 0; có thể bổ sung sau.
  - Dòng bỏ trống số lượng trong file gốc được nhập với SL = 0 và có cảnh báo, cần kiểm tra lại.

## Xuất ngược ra đúng mẫu
- **Báo cáo → Danh mục tài sản theo mẫu kiểm kê** (hoặc nút **📄 Xuất theo mẫu** ở màn hình Tài sản):
  - Xuất mỗi bộ phận thành 1 file Excel, đúng bố cục mẫu: STT | Tên | ĐVT | Số lượng | Ngày đưa vào sử dụng | Ghi chú.
  - Có tiêu đề, dòng "Có đến 0 giờ ngày…" và phần chữ ký Tổ kiểm kê.
- **Trong đợt kiểm kê → 📄 Xuất theo mẫu:** xuất **kết quả kiểm kê** (số lượng thực tế, ghi chú mới) theo cùng mẫu cho từng bộ phận.
- **Nhập lại:** file xuất ra có thể nhập lại vào phần mềm.

## Nghiệp vụ hằng ngày
| Chức năng | Mô tả |
|---|---|
| ✏️ Sửa | Sửa thông tin; mọi thay đổi về phòng, số lượng, tình trạng, đơn giá đều được ghi vào lịch sử |
| 🔁 Điều chuyển | Chuyển tài sản sang phòng khác; nếu chỉ chuyển một phần thì tách thành mã mới (`.1`, `.2`…) |
| 🗑️ Thanh lý / Ghi giảm | Ghi số quyết định, hình thức, lý do; tài sản chuyển sang tình trạng *Đã thanh lý* và vẫn còn lưu vết |
| 🕘 Lịch sử | Xem toàn bộ biến động của một tài sản |
| ✖ Xóa hẳn | Chỉ dùng khi nhập nhầm |

## Kiểm kê hằng năm
1. *Kiểm kê hằng năm → Tạo đợt kiểm kê*: chọn năm, thời điểm (mặc định 31/12), phạm vi phòng và Ban kiểm kê.
   Phần mềm sẽ **chụp lại số liệu sổ sách** tại thời điểm tạo đợt.
2. **In phiếu kiểm kê trắng** để Ban kiểm kê mang đi đối chiếu tại từng phòng.
3. Nhập **số lượng thực tế** và **tình trạng** của từng tài sản; phần chênh lệch thừa/thiếu được tính tự động.
   Dùng *⚡ Khớp nhanh* cho các phòng không có chênh lệch.
4. **In biên bản kiểm kê** (khổ A4 ngang, có chữ ký) và **xuất Excel**.
5. **Chốt kiểm kê**: tình trạng thực tế được cập nhật vào sổ tài sản. Phần mềm sẽ hỏi có cập nhật số lượng theo thực tế hay không. Sau khi chốt thì không sửa được nữa.

## Báo cáo
- Tổng hợp theo phòng, loại, nguồn vốn, tình trạng: nguyên giá, hao mòn lũy kế, giá trị còn lại theo từng năm.
- Số tài sản ghi tăng và ghi giảm trong năm.
- **Sổ theo dõi tài sản tại nơi sử dụng**: in cho từng phòng hoặc tất cả các phòng.

## Cách tính hao mòn
Hao mòn lũy kế = Nguyên giá × Tỷ lệ hao mòn × Số năm sử dụng. Số năm được tính từ năm đưa vào sử dụng đến năm báo cáo, kể cả hai năm đầu và cuối, và hao mòn không vượt quá nguyên giá.
Giá trị còn lại = Nguyên giá − Hao mòn lũy kế.
