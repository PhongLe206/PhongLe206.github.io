# Hướng Dẫn Triển Khai & Vận Hành CI/CD (Deployment)

Ple. 2.0 sử dụng **GitHub Actions** kết hợp **GitHub Pages** để tự động hóa hoàn toàn việc kiểm thử và xuất bản.

---

## 1. Quy trình CI/CD

### A. Kiểm thử Pull Request (`.github/workflows/ci.yml`)
- **Kích hoạt khi:** Tạo/cập nhật Pull Request vào `main`, push lên nhánh `upgrade/**`, hoặc chạy thủ công (`workflow_dispatch`).
- **Quyền hạn:** `contents: read` (chỉ đọc).
- **Các bước thực hiện:**
  1. Checkout mã nguồn kèm submodule Blowfish (`submodules: recursive`).
  2. Cài đặt Node.js `22` và Hugo Extended `v0.172.0`.
  3. Chạy `npm ci` và đồng bộ dữ liệu GitHub công khai (`npm run sync:github` với `secrets.GITHUB_TOKEN`).
  4. Build bản production (`npm run build`: Hugo `--gc --minify` + Pagefind).
  5. Chạy toàn bộ bộ kiểm thử (`npm test`: nội dung, alias, liên kết nội bộ, SEO, tìm kiếm Pagefind, responsive).
  6. Upload bản preview (`ple-v2-preview`) làm GitHub Actions artifact trong 7 ngày để kiểm tra trước khi merge.

### B. Triển khai Production (`.github/workflows/deploy.yml`)
- **Kích hoạt khi:** Push/merge vào nhánh `main` (bao gồm cả khi bạn bấm **Save** từ Pages CMS) hoặc kích hoạt thủ công (`workflow_dispatch`).
- **Quyền hạn:** `contents: read`, `pages: write`, `id-token: write`.
- **Các bước thực hiện:** Chạy đầy đủ các bước sync, build và kiểm thử; nếu tất cả đạt, đóng gói `./public` và triển khai bằng `actions/deploy-pages@v4`. Nếu kiểm thử thất bại, website đang chạy trên production **không bị ghi đè**.

---

## 2. Thao tác kích hoạt GitHub Actions làm nguồn Pages (cần làm khi triển khai lần đầu)

Vì phiên bản Jekyll cũ dùng chế độ *Deploy from a branch*, khi bạn sẵn sàng đưa **Ple. 2.0** lên trang chính:

1. Mở GitHub Repository `PhongLe206/PhongLe206.github.io` → vào **Settings → Pages**.
2. Dưới mục **Build and deployment → Source**, đổi từ **Deploy from a branch** sang **GitHub Actions**.
3. Tạo Pull Request từ nhánh `upgrade/ple-v2` vào `main`, kiểm tra kết quả workflow **CI Verification** chuyển xanh.
4. Nhấn **Merge pull request** vào `main`.
5. Theo dõi tab **Actions** → workflow **Deploy Ple. 2.0 to GitHub Pages** hoàn tất, sau đó truy cập [https://phongle206.github.io/](https://phongle206.github.io/) để xác nhận thực tế.

---

## 3. Kích hoạt Bình luận Giscus (tùy chọn)

1. Vào **Settings → General → Features** của repository `PhongLe206/PhongLe206.github.io` và tích chọn **Discussions**.
2. Cài đặt GitHub App [Giscus](https://github.com/apps/giscus) cho repository.
3. Truy cập [https://giscus.app/](https://giscus.app/), nhập `PhongLe206/PhongLe206.github.io`, chọn chuyên mục `Announcements` và lấy giá trị `data-category-id`.
4. Mở Pages CMS → **Cấu hình Bình luận (Giscus)** (hoặc sửa `data/site/giscus.yaml`), điền `category_id` và chuyển `enabled: true`.
