---
name: sua-loi
description: Chẩn đoán và tự động sửa lỗi trong phần mềm Quản lý & Kiểm kê Tài sản (index.html, excel-reader.js). Dùng khi người dùng báo lỗi, phần mềm chạy sai, nhập Excel không đúng, in/xuất sai mẫu, số liệu kiểm kê lệch, hoặc gõ /sua-loi kèm mô tả lỗi.
---

# Sửa lỗi phần mềm Quản lý & Kiểm kê Tài sản

Lỗi người dùng báo: **$ARGUMENTS**

Người báo lỗi thường không phải lập trình viên. Hãy trả lời bằng tiếng Việt, ngắn gọn, nói rõ lỗi do đâu và đã sửa gì. Đọc `CLAUDE.md` trước để nắm bản đồ mã nguồn và các ràng buộc.

## Bước 1: Hiểu và tái hiện lỗi
1. Nếu mô tả quá mơ hồ (vd. chỉ ghi "bị lỗi"), hỏi lại **một câu**: bấm vào đâu, thấy gì, mong đợi gì, và có file Excel nào liên quan không. Nếu đã đủ thông tin thì làm tiếp, không hỏi.
2. Xác định khu vực liên quan theo bảng trong `CLAUDE.md`. Đọc đúng hàm đó bằng Grep/Read, không đọc cả file 100 KB nếu không cần.
3. **Tái hiện lỗi trước khi sửa.**
   - Mở phần mềm trong trình duyệt tích hợp (Browser pane).
   - **Không cần file Excel:** mở thẳng `index.html`. Chú ý khung xem trước dạng `data:` không có `localStorage`, nên lưu dữ liệu sẽ báo lỗi; đó không phải lỗi của phần mềm.
   - **Lỗi liên quan nhập Excel:** chạy máy chủ thử bằng `tools/serve.ps1`, qua `.claude/launch.json` và `preview_start`:
     ```json
     {"version":"0.0.1","configurations":[{"name":"qlts-test","runtimeExecutable":"powershell",
      "runtimeArgs":["-NoProfile","-ExecutionPolicy","Bypass","-File","tools/serve.ps1","-SampleDir","<thư mục file Excel người dùng chỉ ra>"],
      "port":8765}]}
     ```
     Hỏi người dùng đường dẫn thư mục chứa file Excel gây lỗi; không tự lục máy của họ.
   - Đoạn mã chạy trong trang (javascript_tool) để nạp hết file mẫu và xem kết quả phân tích:
     ```js
     window.confirm=()=>true; window._alerts=[]; window.alert=m=>_alerts.push(m);
     const names=(await (await fetch('/samples-list')).text()).split('\n').filter(Boolean);
     const files=[]; for(const n of names){ const b=await (await fetch('/samples/'+encodeURIComponent(n))).arrayBuffer(); files.push(new File([b],n)); }
     go('assets'); importDialog(); await addImportFiles(files);
     impSheets.map(s=>`${s.file} › ${s.sheet} | ${s.error||''} | ĐV: ${s.donVi} | n=${s.parsed?.items.length} | warn=${s.parsed?.warn.length}`).join('\n')
     ```
   - Xem dữ liệu thô của một sheet: `(await readWorkbook(file))[i].rows.slice(a,b)`.
   - Đối chiếu với Excel thật (máy có Excel): mở bằng COM ở chế độ chỉ đọc (`$x.Workbooks.Open(path,0,$true)`), đọc `UsedRange.Value2`, rồi `$x.Quit()`.
   - Đọc lỗi JavaScript bằng `read_console_messages`.

## Bước 2: Sửa
- Sửa **đúng nguyên nhân gốc**, thay đổi nhỏ nhất có thể, giữ phong cách code hiện có (hàm ngắn, template string, `esc()` cho mọi dữ liệu đưa vào HTML).
- **Tuân thủ ràng buộc trong `CLAUDE.md`:**
  - không thêm thư viện ngoài hay CDN;
  - không đổi cấu trúc dữ liệu đã lưu (chỉ thêm trường mới, có giá trị mặc định);
  - giao diện bằng tiếng Việt.
- Khi sửa bộ nhận diện mẫu (`parseTemplateSheet`), ưu tiên quy tắc tổng quát dựa trên cấu trúc (cột STT trống, số La Mã, đánh số lại từ 1…), không viết quy tắc riêng cho tên một file cụ thể.
- Thông báo lỗi cho người dùng phải dễ hiểu và nói cách khắc phục; không hiện stack trace.

## Bước 3: Kiểm tra lại (bắt buộc)
1. Chạy lại đúng bước tái hiện: lỗi phải hết.
2. **Kiểm tra hồi quy** các luồng chính bằng javascript_tool (dùng `seedSample()` khi không có file Excel):
   - mở đủ 6 màn hình bằng `go('dashboard'|'assets'|'inventory'|'reports'|'catalog'|'settings')` mà không lỗi console;
   - thêm/sửa tài sản; điều chuyển một phần (`splitAsset`); thanh lý;
   - tạo đợt kiểm kê → `matchAll()` → `invSet(...)` → `lockInv()`, kiểm tra `invStats` và tài sản được cập nhật;
   - nếu sửa phần nhập/xuất: xuất `templateDocHtml(..., true)`, đọc lại bằng `readWorkbook` + `parseTemplateSheet`, số dòng, tên và số lượng phải khớp.
3. Nếu có file Excel thật: nạp lại toàn bộ thư mục, so sánh tổng số dòng và các cảnh báo trước/sau khi sửa. Dòng mất đi hoặc tăng thêm bất thường đều phải giải thích được.
4. Chụp màn hình nếu lỗi thuộc về giao diện.
5. Dừng máy chủ thử (`preview_stop`) và xóa `.claude/launch.json` nếu đã tạo.

## Bước 4: Báo cáo
- Báo cho người dùng bằng 3–6 dòng tiếng Việt: lỗi do đâu, đã sửa ở đâu (dẫn `file:dòng`), đã kiểm tra những gì, còn điều gì cần họ tự thử (vd. in thật, mở file trong Excel).
- Nếu thay đổi ảnh hưởng cách dùng, cập nhật `HUONG_DAN.md`.
- Nếu thư mục là kho git: đề nghị commit với nội dung tiếng Việt, dạng `Sửa lỗi: <mô tả ngắn>`. Không tự push.
