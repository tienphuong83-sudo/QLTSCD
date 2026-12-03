# Hướng dẫn đưa phần mềm lên GitHub & dùng skill tự động sửa lỗi

> Kho hiện tại: **https://github.com/tienphuong83-sudo/QLTSCD**. Các bước 0–2 bên dưới chỉ dùng khi muốn tạo kho mới.
> Để cập nhật kho này từ máy đã có thư mục dự án, chạy lần lượt `git add .`, `git commit -m "Mô tả thay đổi"`, `git push`.

## 0. Chuẩn bị
- **Tài khoản:** tạo tài khoản miễn phí tại https://github.com (nếu chưa có).
- **Kiểm tra dữ liệu:** thư mục `QuanLyTaiSanTruongHoc` **không được chứa** file Excel danh mục thật hay file sao lưu `SaoLuu_*.json`. Danh mục có tên cán bộ, là dữ liệu nội bộ.
- **Các file sẽ đưa lên:**
  ```
  index.html            excel-reader.js       README.md
  HUONG_DAN.md          HUONG_DAN_GITHUB.md   CLAUDE.md
  .gitignore            tools/serve.ps1
  .claude/skills/sua-loi/SKILL.md
  .github/workflows/claude.yml
  ```

---

## Cách 1: Tải lên bằng trình duyệt (dễ nhất, không cần cài gì)
1. Đăng nhập GitHub, bấm **+** (góc trên phải) → **New repository**.
2. Điền thông tin:
   - **Repository name:** `quan-ly-tai-san`
   - Chọn **Private** (khuyên dùng, chỉ người được mời mới xem được).
   - **Không** tick "Add a README" (vì đã có sẵn).
3. Bấm **Create repository**, rồi bấm liên kết **uploading an existing file**.
4. Mở thư mục `D:\Claud Code\QuanLyTaiSanTruongHoc` trong File Explorer, chọn **tất cả** file và thư mục (Ctrl+A), kéo thả vào trang GitHub.
   - Phải có cả các thư mục bắt đầu bằng dấu chấm: `.claude`, `.github` và file `.gitignore`.
   - ⚠ Khi tải lên bằng trình duyệt, `.gitignore` **không có tác dụng**, nên phải tự đảm bảo không có file dữ liệu thật trong thư mục.
5. Ô *Commit changes* ghi `Phiên bản đầu tiên` → bấm **Commit changes**.

**Mỗi lần cập nhật sau này:** vào kho → **Add file → Upload files** → kéo thả file đã sửa (cùng tên sẽ được ghi đè) → **Commit changes**.

---

## Cách 2: Dùng Git (khuyên dùng nếu cập nhật thường xuyên)

### 2a. GitHub Desktop (giao diện bấm chuột)
1. Cài đặt:
   ```powershell
   winget install GitHub.GitHubDesktop
   ```
   Hoặc tải tại https://desktop.github.com.
2. Mở GitHub Desktop → đăng nhập tài khoản GitHub.
3. **File → Add local repository…** → chọn `D:\Claud Code\QuanLyTaiSanTruongHoc` → khi được hỏi, bấm **create a repository** → **Create repository**.
4. Bấm **Publish repository** → tick **Keep this code private** → **Publish**.
5. Lần sau: sửa file → mở GitHub Desktop → ghi nội dung thay đổi → **Commit to main** → **Push origin**.

### 2b. Dòng lệnh
1. Cài Git, rồi mở lại PowerShell:
   ```powershell
   winget install Git.Git
   ```
2. Khai báo tên và email (chỉ làm một lần):
   ```powershell
   git config --global user.name "Ten cua ban"
   ```
   ```powershell
   git config --global user.email "email-github-cua-ban@example.com"
   ```
3. Tạo kho rỗng trên GitHub (như bước 1–3 ở Cách 1, nhưng **không** tải file lên). Sau đó chạy lần lượt, thay `TEN-TAI-KHOAN` bằng tên GitHub của bạn:
   ```powershell
   cd "D:\Claud Code\QuanLyTaiSanTruongHoc"
   ```
   ```powershell
   git init -b main
   ```
   ```powershell
   git add .
   ```
   ```powershell
   git commit -m "Phiên bản đầu tiên"
   ```
   ```powershell
   git remote add origin https://github.com/TEN-TAI-KHOAN/quan-ly-tai-san.git
   ```
   ```powershell
   git push -u origin main
   ```
   Lần đầu `push`, Windows sẽ mở cửa sổ đăng nhập GitHub. Hãy đăng nhập trong cửa sổ đó.
4. Lần sau cập nhật:
   ```powershell
   git add .
   ```
   ```powershell
   git commit -m "Mô tả thay đổi"
   ```
   ```powershell
   git push
   ```

---

## (Tùy chọn) Chạy phần mềm trực tuyến bằng GitHub Pages
- **Bật:** vào kho → **Settings → Pages** → *Source*: **Deploy from a branch** → *Branch*: `main`, thư mục `/ (root)` → **Save**.
- **Địa chỉ:** sau khoảng 1 phút, phần mềm chạy tại `https://tienphuong83-sudo.github.io/QLTSCD/`.
- **Lưu ý:**
  - Dữ liệu vẫn lưu trong trình duyệt của **từng máy**, không đồng bộ giữa các máy.
  - Kho **Private** chỉ dùng được GitHub Pages với gói trả phí. Với gói miễn phí phải để kho Public; mã nguồn không chứa dữ liệu nên vẫn an toàn.

---

## Skill tự động sửa lỗi

### A. Trên máy tính (Claude Code)
Skill nằm tại `.claude/skills/sua-loi/SKILL.md`. Claude sẽ:
1. Tái hiện lỗi trong trình duyệt (kể cả nạp file Excel thật để thử).
2. Tìm nguyên nhân gốc và sửa.
3. Chạy kiểm tra hồi quy toàn bộ: tài sản, nhập/xuất theo mẫu, kiểm kê.
4. Báo lại bằng tiếng Việt.

**Cách dùng:**
1. Mở Claude Code (ứng dụng desktop → tab Code) và **chọn thư mục `QuanLyTaiSanTruongHoc`** làm thư mục làm việc. Skill chỉ được nhận khi mở đúng thư mục này.
2. Gõ lệnh kèm mô tả lỗi, ví dụ:
   ```
   /sua-loi Nhập file Khoa Piano thì dòng "Phòng 301" bị coi là tài sản
   ```
   ```
   /sua-loi Bấm Chốt kiểm kê báo lỗi, số lượng không cập nhật
   ```
   Nếu lỗi liên quan đến file Excel, hãy nói cho Claude biết thư mục chứa file đó để Claude chạy thử.
3. Không gõ lệnh cũng được: chỉ cần mô tả lỗi, Claude sẽ tự dùng skill khi thấy phù hợp.

### B. Trên GitHub (Claude tự sửa và mở Pull Request)
File `.github/workflows/claude.yml` đã có sẵn. Cần làm thêm 2 việc, mỗi việc một lần:
1. **Cài Claude GitHub App** cho kho: vào https://github.com/apps/claude → **Install** → chọn kho `QLTSCD`.
2. **Thêm khóa API:**
   - Tạo khóa tại https://console.anthropic.com → *API Keys*. Khóa API tính phí theo lượng dùng, tách biệt với gói Claude.
   - Vào kho → **Settings → Secrets and variables → Actions → New repository secret** → *Name*: `ANTHROPIC_API_KEY`, *Secret*: dán khóa → **Add secret**.

> Cách nhanh hơn: trong Claude Code chạy ở terminal (đã mở đúng thư mục kho), gõ `/install-github-app` và làm theo hướng dẫn. Lệnh này cài app và thêm secret giúp bạn.

**Cách dùng:** vào tab **Issues → New issue**, mô tả lỗi và nhắc `@claude`, ví dụ:
> @claude Khi xuất theo mẫu, các tài sản không có khu vực bị xếp sau khu vực A. Hãy sửa để chúng đứng trước.

Claude sẽ trả lời trong Issue, sửa code trên một nhánh mới và tạo **Pull Request**. Bạn xem thay đổi, thấy đúng thì bấm **Merge**. Claude **không tự gộp** vào bản chính. Nhớ tải bản mới về máy (hoặc `git pull`) trước khi dùng.
