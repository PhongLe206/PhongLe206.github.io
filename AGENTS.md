# AGENTS.md — Quy tắc phát triển cho AI Coding Agent

Tài liệu này quy định các nguyên tắc kỹ thuật bắt buộc khi AI Coding Agent làm việc trên repository **Ple. 2.0** (`PhongLe206.github.io`).

## 1. Nguyên tắc bất biến

1. **Không sửa trực tiếp `themes/blowfish/`:** Submodule theme được ghim cố định tại tag `v3.12.0`. Mọi tùy biến giao diện phải thực hiện thông qua cơ chế ghi đè của Hugo trong `layouts/`, `assets/css/custom.css`, `assets/css/schemes/ple.css` và `i18n/vi.yaml`.
2. **Không tạo `hugo.toml` ở thư mục gốc:** Cấu hình Hugo nằm tại `config/_default/`. Hugo sẽ bỏ qua `config/_default/` nếu có `hugo.toml` ở root.
3. **Không dùng Tailwind arbitrary classes chưa biên dịch:** Blowfish dùng CSS Tailwind biên dịch sẵn (`themes/blowfish/assets/css/compiled/main.css`). Mọi biến CSS hoặc layout tùy chỉnh phải viết bằng class `.ple-*` trong `assets/css/custom.css`.
4. **Dùng `hugo.Data`, không dùng `site.Data` / `.Site.Data`:** Hugo `v0.172.0` đã loại bỏ `.Site.Data`.
5. **Giữ `goldmark.renderer.unsafe = false`:** Ngăn tiêm HTML/XSS từ nội dung Markdown.
6. **Không bịa đặt dữ liệu:** Không tạo bài viết mẫu giả, số liệu lượt tải giả hay thành tích giả. Chỉ hiển thị dữ liệu thực hoặc fallback trung thực từ GitHub API.
7. **Không lưu secret hoặc công khai repo private:** `scripts/sync-github.mjs` chỉ được ghi nhận repository có `private === false`. Không đưa token vào repo.

## 2. Quy trình kiểm thử bắt buộc trước khi commit

Mỗi lần sửa cấu hình, layout, CSS, JS hoặc nội dung:

```bash
npm run build
npm test
```

- `npm run build` biên dịch Hugo (`--gc --minify`), sao chép `feed.xml`, và tạo chỉ mục tìm kiếm tĩnh Pagefind (`--force-language vi`).
- `npm test` chạy lần lượt:
  1. `tests/verify-content.mjs` (kiểm tra `.pages.yml`, nội dung bắt buộc, zero Liquid, quét secret, xác thực `snapshot.json`).
  2. `tests/verify-build.mjs` (kiểm tra alias URL cũ, RSS, sitemap, `robots.txt`, kiểm tra toàn bộ liên kết nội bộ và thẻ SEO/accessibility trên mọi trang HTML sinh ra).
  3. `tests/verify-search.mjs` (chạy headless browser kiểm thử Pagefind tiếng Việt có dấu & không dấu, modal `Ctrl + K`, dark/light switcher, Web Crypto SHA-256, và kiểm tra không tràn ngang trên mobile 375px / tablet 768px / desktop 1440px).

## 3. Quy ước nhánh & triển khai

- Phát triển trên nhánh tính năng hoặc nhánh `upgrade/*`, mở Pull Request vào `main`.
- Chỉ merge vào `main` sau khi workflow `CI Verification` (`.github/workflows/ci.yml`) đạt trạng thái xanh.
- Nhánh `main` chỉ được triển khai qua `.github/workflows/deploy.yml` sau khi vượt qua bước kiểm thử.
