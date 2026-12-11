# Khảo Sát Hiện Trạng Website & Repository (Phase 1 Audit)

- **Ngày khảo sát:** 2026-12-11
- **Thương hiệu:** Ple.
- **Website hiện tại:** [https://phongle206.github.io/](https://phongle206.github.io/)
- **Repository:** `PhongLe206/PhongLe206.github.io` (nhánh `main`, commit mốc `0e8f7f5`)
- **Mốc sao lưu trước nâng cấp:** Git tag `v1.0-jekyll-backup` trên commit `0e8f7f5`
- **Nhánh phát triển Ple. 2.0:** `upgrade/ple-v2`

---

## 1. Kiểm tra website đang hoạt động & trạng thái Git

- **Trạng thái HTTP trang chủ:** `200 OK` (`Server: GitHub.com`, `Content-Type: text/html; charset=utf-8`, kích thước HTML trang chủ `33,695` bytes).
- **Trạng thái Git trước nâng cấp:**
  - Nhánh hiện tại: `main`, đồng bộ với `origin/main` (`0e8f7f5`).
  - Working tree sạch (`nothing to commit, working tree clean`), không có thay đổi chưa commit của người dùng.
  - Chưa có Git tag nào trước khi tạo `v1.0-jekyll-backup`.
- **Trạng thái GitHub repository & API công khai (`PhongLe206`):**
  - `PhongLe206/PhongLe206.github.io`: Public, `has_pages: true`, `has_discussions: false`, `has_issues: false`, `node_id: R_kgDOWOBFeQ`.
  - `PhongLe206/Ple-Dowload`: Public, ngôn ngữ chính `JavaScript`, `stars: 0`, `forks: 0`, `size: 75KB`, `default_branch: main`, hiện chưa có GitHub Releases (`0` releases) và chưa có Git tags (`0` tags).

---

## 2. Cấu trúc Repository Jekyll hiện tại (30 tệp)

| Nhóm | Đường dẫn | Mô tả |
| --- | --- | --- |
| Cấu hình | `_config.yml` | Cấu hình Jekyll (`lang: vi-VN`, `timezone: Asia/Ho_Chi_Minh`, `kramdown`, `permalink: /bai-viet/:title/`, collection `projects` với `/du-an/:name/`) |
| Phụ thuộc | `Gemfile` | Sử dụng gem `github-pages` (`jekyll-seo-tag`, `jekyll-feed`, `jekyll-sitemap`), `faraday-retry`, `webrick`, `tzinfo-data` |
| Dữ liệu | `_data/profile.yml` | Tên `Ple`, bio, 3 liên kết (`GitHub`, `Facebook`, `Gmail`) |
| Layout | `_layouts/default.html`, `post.html`, `project.html` | Khung HTML chung, header có logo SVG `P`, nút chuyển sáng/tối, bài viết & dự án |
| Partial / Include | `_includes/post-card.html`, `post-tags.html`, `project-card.html`, `project-links.html`, `project-tools.html`, `social-links.html`, `styles.scss`, `theme-init.html` | Thành phần UI Liquid và CSS inline |
| Stylesheet | `_sass/_palette.scss`, `_sass/_base.scss` | Hệ thống biến màu Light/Dark, font `Inter` & `JetBrains Mono`, lưới giao diện |
| Trang gốc | `index.html`, `404.html`, `bai-viet/index.html`, `du-an/index.html`, `the/index.html` | Trang chủ, 404, danh sách bài viết, danh sách dự án, trang thẻ pure-Liquid |
| Bài viết | `_posts/` (3 tệp) | 3 bài viết hoàn chỉnh bằng tiếng Việt |
| Dự án | `_projects/` (2 tệp) | 2 dự án hoàn chỉnh (`ple-dowload.md`, `website-ca-nhan.md`) |
| Tài nguyên | `assets/favicon.svg`, `assets/og-default.png`, `assets/fonts/*.woff2` (6 tệp) | Logo SVG, ảnh OG mặc định (24 KB), 6 tệp font tự host (Latin + Tiếng Việt) |
| Tài liệu | `README.md` | 3 dòng giới thiệu ngắn |
| CI/CD | Không có `.github/workflows/` | Website đang build tự động bằng GitHub Pages Jekyll mặc định |

---

## 3. Thống kê nội dung, URL và SEO hiện tại

### Nội dung hiện có
- **Bài viết (`_posts/` — 3 bài):**
  1. `2026-12-10-dua-website-len-github-pages.md` — *"Đưa website đầu tiên lên GitHub Pages"* (`tags: [github-pages, jekyll, huong-dan]`, `date: 2026-12-10 00:00:00 +0700`).
  2. `2026-12-10-ple-dowload-in-tai-lieu-studocu-scribd.md` — *"Ple Dowload: Tiện ích chuẩn bị và in tài liệu Studocu, Scribd sang PDF"* (`tags: [chrome-extension, manifest-v3, javascript, huong-dan]`, `date: 2026-12-10 21:00:00 +0700`). Chứa 1 thẻ Liquid nội bộ `{{ '/du-an/ple-dowload/' | relative_url }}` ở cuối bài.
  3. `2026-12-11-chan-quang-cao-mien-phi-ublock-origin-lite.md` — *"uBlock Origin Lite: Trình chặn quảng cáo miễn phí, nhẹ máy và cách cài đặt trên mọi trình duyệt"* (`tags: [trinh-duyet, manifest-v3, bao-mat, huong-dan]`, `date: 2026-12-11 10:00:00 +0700`).
- **Dự án (`_projects/` — 2 dự án):**
  1. `ple-dowload.md` — *"Ple Dowload"* (`featured: true`, `order: 2`, liên kết repo `PhongLe206/Ple-Dowload` và bài viết `/bai-viet/ple-dowload-in-tai-lieu-studocu-scribd/`).
  2. `website-ca-nhan.md` — *"Website cá nhân"* (`featured: true`, `order: 1`, liên kết repo `PhongLe206/PhongLe206.github.io`, demo `https://phongle206.github.io/`, bài viết `/bai-viet/dua-website-len-github-pages/`).
- **Kho ứng dụng:** Chưa có phân hệ riêng (`Ple Dowload` hiện chỉ nằm ở bài viết & dự án).
- **Kho kiến thức / Lab / Giới thiệu:** Chưa có.

### Danh sách URL từ `https://phongle206.github.io/sitemap.xml`
- `/`
- `/bai-viet/`
- `/bai-viet/dua-website-len-github-pages/`
- `/bai-viet/ple-dowload-in-tai-lieu-studocu-scribd/`
- `/bai-viet/chan-quang-cao-mien-phi-ublock-origin-lite/`
- `/du-an/`
- `/du-an/ple-dowload/`
- `/du-an/website-ca-nhan/`
- `/the/`
- Ngoài ra có `/feed.xml`, `/sitemap.xml`, `/404.html`, `/assets/favicon.svg`, `/assets/og-default.png`.

### Metadata, SEO & RSS hiện tại
- Đã có `jekyll-seo-tag` (meta description, Open Graph, Twitter Cards, canonical URL), `jekyll-feed` (`/feed.xml`), `jekyll-sitemap` (`/sitemap.xml`).
- Chưa có JSON-LD `SoftwareApplication` / `BreadcrumbList` mở rộng, chưa có `robots.txt` tùy chỉnh.

---

## 4. Đánh giá điểm mạnh & vấn đề của phiên bản Jekyll

### Điểm mạnh cần giữ lại
1. **Nhận diện Ple. gọn gàng:** Logo vector `P` gradient xanh dương – cyan, bảng màu Light (`#fafbfc` / `#0270b0`) và Dark (`#0b0f14` / `#38bdf8`) sắc nét.
2. **Tối ưu font chữ tiếng Việt:** Tự host 6 tệp `.woff2` (`Inter` và `JetBrains Mono` cho Latin + Vietnamese), không phụ thuộc Google Fonts CDN.
3. **Nội dung kỹ thuật chất lượng, trung thực:** Không dùng dữ liệu giả hay số liệu trang trí.

### Vấn đề & khoảng trống so với mục tiêu Ple. 2.0
1. **Thiếu hệ thống CMS:** Đăng bài hoặc sửa thông tin phải sửa file Markdown/YAML trực tiếp trong Git.
2. **Thiếu kiến trúc hub đa phân hệ:** Chưa có Kho ứng dụng (`/apps/`), Kho kiến thức (`/knowledge/`), Phòng thử nghiệm (`/lab/`), trang Giới thiệu (`/about/`).
3. **Chưa có tìm kiếm toàn trang:** Không có `Ctrl + K` hay bộ máy tìm kiếm tiếng Việt có dấu / không dấu.
4. **Trải nghiệm đọc bài dài còn cơ bản:** Thiếu mục lục tự động (TOC) sticky, thanh tiến trình đọc (reading progress), nút copy code, hỗ trợ KaTeX, Mermaid, bài viết liên quan, chia sẻ nhanh và bình luận Giscus.
5. **Chưa tự động đồng bộ GitHub:** Dự án và ứng dụng chưa đọc thông tin sao, fork, ngôn ngữ và GitHub Releases tại thời điểm build.
6. **Chưa có CI/CD kiểm thử tự động:** Không có workflow kiểm tra build, liên kết hỏng, tìm kiếm trước khi xuất bản.

---

## 5. Ma trận quyết định chuyển đổi

| Thành phần | Hành động | Phương án trong Ple. 2.0 |
| --- | --- | --- |
| 3 bài viết `_posts/` | Chuyển đổi & giữ nguyên nội dung | Chuyển sang `content/posts/`, thay 1 thẻ Liquid sang link Markdown, tạo `aliases` giữ URL `/bai-viet/...` |
| 2 dự án `_projects/` | Chuyển đổi & làm giàu dữ liệu | Chuyển sang `content/projects/`, tạo `aliases` giữ `/du-an/...`, bổ sung trường `github_repo`, trạng thái, mục tiêu, roadmap |
| `Ple Dowload` | Mở rộng thành trang App Store | Tạo thêm `content/apps/ple-dowload.md` liên kết trực tiếp với repo & Releases GitHub |
| `_data/profile.yml` | Chuyển đổi sang CMS data | Chuyển sang `data/site/profile.yaml` quản lý qua Pages CMS |
| Fonts `.woff2`, `favicon.svg`, `og-default.png` | Bảo toàn 100% | Chuyển sang `static/fonts/`, `static/favicon.svg`, `assets/images/og-default.png` + giữ bản tương thích `/assets/...` |
| `/feed.xml` & `/the/` | Bảo toàn đường dẫn | Xuất song song `/index.xml` và `/feed.xml`; giữ alias `/the/` trỏ về `/tags/` |
| CSS inline Jekyll (`_sass/`) | Nâng cấp | Chuyển sang Hugo + Blowfish `v3.12.0` + `assets/css/schemes/ple.css` + `assets/css/custom.css` |
| CI/CD | Xây mới | Thêm GitHub Actions (`ci.yml` cho PR, `deploy.yml` cho `main`) |
