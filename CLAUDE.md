# Ghi chú kỹ thuật cho Claude Code

Phần mềm quản lý & kiểm kê tài sản, chạy offline trong trình duyệt. Người dùng là cán bộ quản lý tài sản, không phải lập trình viên: giao diện, thông báo và tài liệu đều viết **bằng tiếng Việt**.

## Ràng buộc bắt buộc
- **Không dùng thư viện ngoài, CDN hay bước build.** Phần mềm phải chạy được khi nhấp đúp `index.html` (giao thức `file://`) trên máy không có Internet. Chỉ dùng JavaScript thuần và API sẵn có của Chrome/Edge.
- **Giữ tương thích dữ liệu đã lưu.**
  - Dữ liệu nằm trong `localStorage['qlts_truonghoc_v1']` và trong file sao lưu `.json` của người dùng.
  - Chỉ được *thêm* trường mới; trường mới phải có giá trị mặc định khi đọc dữ liệu cũ.
  - Không đổi tên hay xóa trường, không đổi key. `load()` gộp với `defaultDB()`.
- **Không đưa dữ liệu thật lên git** (file Excel danh mục, tên cán bộ, file sao lưu). Khi cần ví dụ trong code hay test, dùng dữ liệu bịa.
- **Thoát HTML:** mọi chuỗi đưa vào `innerHTML` phải qua `esc()`.

## Bản đồ mã nguồn (`index.html`, một khối `<script>`)
| Khu vực | Hàm chính |
|---|---|
| Dữ liệu | `defaultDB`, `load`, `save`, `db`, `KEY`, `TINH_TRANG`, `NGUON_VON` |
| Tiện ích | `esc`, `norm` (bỏ dấu, dùng để so khớp), `money`, `fmtDate`, `download`, `exportXls`, `printHTML` |
| Hao mòn | `khauHao(asset, nam)`: nguyên giá × tỷ lệ × số năm (tính cả 2 năm đầu–cuối), tối đa = nguyên giá |
| Điều hướng | `VIEWS`, `go(view)`, `refresh()`, trạng thái lọc trong `st` |
| Tài sản | `renderAssets`, `renderAssetTable`, `filteredAssets`, `assetForm`/`saveAsset`, `transferForm`/`doTransfer`, `disposeForm`/`doDispose`, `splitAsset` |
| Nhập Excel | `importDialog` → `addImportFiles` → `readWorkbook` (excel-reader.js) → `parseTemplateSheet` → `renderImpPreview` → `doImport` |
| Xuất theo mẫu | `templateDocHtml(donVi, coDenIso, rows, forExcel)`, `assetTplRows`, `exportTpl`, `printTpl`, `exportInvTpl` |
| Kiểm kê | `invCreateForm`/`createInv` (chụp số liệu sổ sách vào `inv.items`), `renderInvDetail`, `invSet`, `matchAll`, `lockInv`, `printInvReport`, `printInvSheet`, `invStats` |
| Báo cáo | `renderReports`, `groupReport`, `reportTable` |
| Danh mục / Cài đặt | `renderCatalog`, `roomForm`, `catForm`, `renderSettings`, `backup`, `restore`, `seedSample` |

`excel-reader.js` gồm: `readCFB` (vỏ OLE2), `parseSST` (chuỗi bị chia qua bản ghi CONTINUE), `readXLS` (các bản ghi BIFF), `readXLSX` (zip + `DecompressionStream`), `readHTMLTables`. Hàm này xuất ra `window.readWorkbook(file)` → `[{name, hidden, rows}]`.

## Mẫu Excel kiểm kê của đơn vị (đầu vào của `parseTemplateSheet`)
- **Phần đầu:**
  - cơ quan chủ quản và tên đơn vị;
  - tiêu đề `DANH MỤC TÀI SẢN CỐ ĐỊNH/ DỤNG CỤ`;
  - `ĐƠN VỊ: <bộ phận>` hoặc `PHÒNG: ...`;
  - `Có đến: 0 giờ, ngày dd/mm/yyyy`.
- **Hàng tiêu đề cột:** `STT | Tên ... | Đơn vị tính | Số lượng | Ngày tháng năm đưa vào sử dụng | Ghi chú`. Có biến thể: thêm cột `TT`, hoặc thêm cột `Thông số kỹ thuật`, `Nguồn gốc/Xuất xứ`.
- **Thân bảng:**
  - `A - <khu vực>` → khu vực;
  - `I`/`II` + `TÀI SẢN CỐ ĐỊNH`/`CÔNG CỤ, DỤNG CỤ` → loại;
  - số La Mã khác → khu vực hoặc nhóm;
  - dòng đánh số không có ĐVT/SL mà dòng sau đánh lại từ 1 → phòng con;
  - dòng `-CPU…` → thông số của tài sản phía trên;
  - dòng tiêu đề cột lặp lại → bỏ qua;
  - `TÀI SẢN ĐỀ XUẤT THANH LÝ` → các dòng sau là *Chờ thanh lý*.
- **Ngày sử dụng:** có thể là số serial Excel (43074), `13/8/2017`, `06.08.2020` hoặc chỉ năm `2021`.
- **Phần chân** (dừng đọc thân bảng tại đây): dòng `..., ngày … tháng … năm …`, danh sách `1. Ông: …` của Tổ kiểm kê, và `Tổ trưởng Tổ kiểm kê tài sản`.

## Kiểm thử
Không có bộ test tự động. Kiểm thử bằng trình duyệt theo quy trình trong skill `/sua-loi`.
