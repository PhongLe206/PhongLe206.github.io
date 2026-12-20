# AGENTS.md — Quy tắc phát triển Ple. 3.0

Tài liệu duy nhất hướng dẫn AI Coding Agent (Antigravity / Gemini) làm việc trên `PhongLe206.github.io` (**Ple. 3.0**).

## 1. Nguyên tắc bất biến

1. **Không sửa trực tiếp `themes/blowfish/`:** Submodule theme ghim tại `v3.12.0`. Tùy biến qua `layouts/`, `assets/css/custom.css`, `assets/css/schemes/ple.css` và `i18n/vi.yaml`.
2. **Không tạo `hugo.toml` ở root:** Cấu hình Hugo nằm tại `config/_default/`.
3. **CSS tùy chỉnh dùng namespace `.ple-*`:** Không dùng Tailwind arbitrary classes chưa biên dịch.
4. **Dùng `hugo.Data`:** Không dùng `site.Data` hoặc `.Site.Data`.
5. **Giữ `goldmark.renderer.unsafe = false`.**
6. **Không bịa đặt dữ liệu, không lưu secret, không công khai repo private.**
7. **Không xóa URL cũ:** Giữ `aliases` trên Markdown để bảo toàn các đường dẫn `/bai-viet/`, `/apps/`, `/projects/`, `/du-an/`, `/lab/`, `/knowledge/`.

## 2. Kiến trúc nội dung

- `content/posts/YYYY-MM-DD-ten-bai-viet.md` — Toàn bộ bài viết, phân loại bằng `tags`.
- `content/products/<slug>.md` — Ứng dụng, dự án và công cụ web (bao gồm công cụ SHA-256 cục bộ `tool_id: "sha256-verifier"`).
- `content/about/_index.md` — Trang giới thiệu duy nhất; thông tin chủ sở hữu nằm trong `data/site/profile.yaml`.

### Front matter tối thiểu cho bài viết

```yaml
---
title: "Tiêu đề bài viết"
date: 2026-12-20T13:00:00+07:00
description: "Mô tả ngắn của bài viết."
tags: ["ai", "cong-nghe"]
---
```

Trường tùy chọn: `slug` (mặc định lấy từ tên file bỏ tiền tố ngày), `lastmod`, `draft` (mặc định `false`), `featured`, `image`, `aliases`, `math`, `mermaid`.

## 3. Kiểm thử & triển khai

Mọi thay đổi mã nguồn, cấu hình hoặc nội dung phải vượt qua:

```bash
npm run build
npm test
```

- `npm run build`: biên dịch Hugo (`--gc --minify`), sao chép `feed.xml`, tạo chỉ mục Pagefind (`--force-language vi`).
- `npm test`: chạy `verify-content.mjs`, `verify-publisher.mjs`, `verify-build.mjs`, `verify-search.mjs`.
- Phát triển trên nhánh riêng, mở Pull Request vào `main`. Chỉ merge khi `CI Verification` xanh; production triển khai qua `.github/workflows/deploy.yml`.

## 4. Quản lý bài viết bằng Antigravity

- **Chỉ viết / xem trước (DRAFT):** đặt `draft: true`, chạy `npm run article:check -- <file>`, không publish.
- **Đăng / cập nhật (PUBLISH / UPDATE):** giữ nguyên `slug`, `date`, `aliases` khi cập nhật bài cũ; chạy `npm run article:publish -- <file>` (thêm `--pr-only` nếu người dùng muốn tự duyệt PR).
- Tự điền `title`, `description`, `date`, `tags`, tên file; không hỏi xác nhận các trường mặc định suy ra được.
- Với bài có tuyên bố kỹ thuật/sản phẩm/phiên bản cần kiểm chứng, ưu tiên nguồn chính thức và ghi mục **Nguồn tham khảo**.
- Không push thẳng `main`, không tắt hook, không tự ý stash/reset thay đổi ngoài phạm vi. Chỉ báo đã đăng khi deploy thành công và URL truy cập được.
