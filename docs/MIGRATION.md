# Nhật Ký Chuyển Đổi Jekyll → Hugo (Phase 3 Migration)

Tài liệu ghi lại toàn bộ quá trình chuyển đổi từ phiên bản Jekyll (`v1.0-jekyll-backup`) sang nền tảng **Ple. 2.0** (Hugo + Blowfish).

---

## 1. Bảo toàn lịch sử và mốc sao lưu

- Trước khi thay đổi bất kỳ tệp nào, repository được đánh dấu bằng Git tag có chú thích:
  - Tag: `v1.0-jekyll-backup`
  - Commit gốc: `0e8f7f5` trên nhánh `main`
- Toàn bộ quá trình nâng cấp được thực hiện trên nhánh riêng `upgrade/ple-v2`, giữ nguyên nhánh `main` cho tới khi kiểm thử hoàn tất và được phê duyệt merge.

---

## 2. Bảng ánh xạ nội dung đã chuyển đổi

### Bài viết (`_posts/` → `content/posts/`)

| Tệp Jekyll cũ | Tệp Hugo mới | URL mới | Alias URL cũ được giữ |
| --- | --- | --- | --- |
| `_posts/2026-12-10-dua-website-len-github-pages.md` | `content/posts/2026-12-10-dua-website-len-github-pages.md` | `/posts/dua-website-len-github-pages/` | `/bai-viet/dua-website-len-github-pages/` |
| `_posts/2026-12-10-ple-dowload-in-tai-lieu-studocu-scribd.md` | `content/posts/2026-12-10-ple-dowload-in-tai-lieu-studocu-scribd.md` | `/posts/ple-dowload-in-tai-lieu-studocu-scribd/` | `/bai-viet/ple-dowload-in-tai-lieu-studocu-scribd/` |
| `_posts/2026-12-11-chan-quang-cao-mien-phi-ublock-origin-lite.md` | `content/posts/2026-12-11-chan-quang-cao-mien-phi-ublock-origin-lite.md` | `/posts/chan-quang-cao-mien-phi-ublock-origin-lite/` | `/bai-viet/chan-quang-cao-mien-phi-ublock-origin-lite/` |

**Chuyển đổi cú pháp trong bài viết:**
- Chuyển định dạng ngày front matter sang chuẩn ISO 8601 có múi giờ `+07:00` (`2026-12-10T21:00:00+07:00`).
- Bổ sung `categories`, `lastmod`, `featured`, `showComments`.
- Thay thế thẻ Liquid `{{ '/du-an/ple-dowload/' | relative_url }}` ở cuối bài Ple Dowload thành liên kết Markdown chuẩn `/projects/ple-dowload/` và bổ sung liên kết tới `/apps/ple-dowload/`.

### Dự án & Ứng dụng (`_projects/` → `content/projects/` & `content/apps/`)

| Tệp Jekyll cũ | Tệp Hugo mới | URL mới | Alias URL cũ được giữ |
| --- | --- | --- | --- |
| `_projects/ple-dowload.md` | `content/projects/ple-dowload.md` | `/projects/ple-dowload/` | `/du-an/ple-dowload/` |
| `_projects/website-ca-nhan.md` | `content/projects/website-ca-nhan.md` | `/projects/website-ca-nhan/` | `/du-an/website-ca-nhan/` |
| *(Mở rộng mới từ Ple Dowload)* | `content/apps/ple-dowload.md` | `/apps/ple-dowload/` | — |

### Dữ liệu & Tài nguyên tĩnh

| Tệp cũ | Tệp mới trong Ple. 2.0 | Ghi chú |
| --- | --- | --- |
| `_data/profile.yml` | `data/site/profile.yaml` | Giữ nguyên tên, bio, 3 liên kết mạng xã hội; mở rộng quản trị qua Pages CMS |
| `assets/favicon.svg` | `static/favicon.svg` & `static/assets/favicon.svg` | Giữ tương thích cả hai đường dẫn |
| `assets/og-default.png` | `assets/images/og-default.png` & `static/assets/og-default.png` | Dùng cho Open Graph mặc định và tương thích đường dẫn cũ |
| `assets/fonts/*.woff2` (6 tệp) | `static/fonts/*.woff2` & `static/assets/fonts/*.woff2` | Tự host hoàn toàn bộ font `Inter` và `JetBrains Mono` |
| `/feed.xml` (Jekyll Feed) | `/index.xml` + `/feed.xml` | `scripts/build.mjs` sao chép `index.xml` sang `feed.xml` |
| `/the/` | `/tags/` (alias `/the/`) | Bảo toàn liên kết trang thẻ |

---

## 3. Kiểm tra toàn vẹn sau chuyển đổi

- Toàn bộ liên kết cũ (`/bai-viet/`, `/du-an/`, `/the/`, `/feed.xml` và từng bài viết/dự án cụ thể) đều được kiểm tra tự động trong `tests/verify-build.mjs`.
- Kiểm tra tự động xác nhận không còn thẻ Liquid (`{{`, `{%`) trong thư mục `content/` và không có liên kết nội bộ gãy trên toàn bộ 37 trang HTML sinh ra.
