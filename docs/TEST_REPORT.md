# Báo Cáo Kiểm Thử & Đo Hiệu Năng Thực Tế (Phase 7 Test Report)

- **Ngày kiểm thử:** 2026-12-11
- **Nhánh kiểm thử:** `upgrade/ple-v2`
- **Công cụ biên dịch:** Hugo Extended `v0.172.0` + Blowfish `v3.12.0` + Pagefind `v1.6.0`
- **Môi trường trình duyệt kiểm thử:** Windows 11, Node.js `v26.13.1`, Microsoft Edge Headless, Lighthouse `13.8.0` phục vụ qua máy chủ HTTP cục bộ (`127.0.0.1`).

---

## 1. Kết quả Build Production & Bảo mật Dependency

- **`npm audit`:** `0 vulnerabilities` (đã nâng `js-yaml` lên `4.3.3`).
- **`npm run sync:github`:** Đồng bộ thành công `2` repository công khai (`PhongLe206/Ple-Dowload`, `PhongLe206/PhongLe206.github.io`) với `0` lỗi fallback; xác nhận `private === false`.
- **`npm run build`:**
  - Hugo build hoàn tất trong `517 ms` với `0` lỗi: tạo `55` trang, `22` tệp tĩnh, `19` URL alias.
  - Sao chép tự động `index.xml` → `feed.xml`.
  - Pagefind `v1.6.0` lập chỉ mục `17` trang nội dung (`1,140` từ tiếng Việt) trong `0.071 s`.

---

## 2. Kết quả Bộ Kiểm Thử Tự Động (`npm test`)

| Kịch bản kiểm thử | Phạm vi kiểm tra | Kết quả |
| --- | --- | --- |
| `tests/verify-content.mjs` | Kiểm tra schema `.pages.yml`, sự tồn tại của 3 bài viết, 2 dự án, 1 ứng dụng, 9 chuyên mục kiến thức, Lab SHA-256, About; kiểm tra `0` thẻ Liquid sót; quét secret (`ghp_`, `github_pat_`, `AKIA`, private keys); kiểm tra `snapshot.json` | **ĐẠT** |
| `tests/verify-build.mjs` | Kiểm tra toàn bộ `9` URL cũ + tài nguyên (`/bai-viet/...`, `/du-an/...`, `/the/`, `/feed.xml`, `/assets/...`), toàn bộ URL mới (`/posts/`, `/apps/`, `/projects/`, `/knowledge/`, `/lab/`, `/about/`), `sitemap.xml`, `robots.txt`, `index.xml`, `37` trang HTML, **`1,635` liên kết nội bộ**, thẻ `<title>`, `description`, `canonical`, `og:title`, `<main>`, và `alt` trên ảnh | **ĐẠT** |
| `tests/verify-search.mjs` | Chạy trình duyệt Edge headless thực tế kiểm tra: **8 truy vấn Pagefind** tiếng Việt có dấu (`"chặn quảng cáo"`, `"hướng dẫn"`) & không dấu (`"chan quang cao"`, `"huong dan"`, `"dua website"`, `"dien tu"`), tên ứng dụng/dự án (`"Ple Dowload"`, `"GitHub Pages"`); mở modal tìm kiếm `Ctrl + K` và gõ trực tiếp; bấm nút đổi Light/Dark mode; kiểm tra công cụ **Web Crypto SHA-256** khớp với `crypto.createHash('sha256')`; kiểm tra **30 tổ hợp viewport** (`375px`, `768px`, `1440px` trên 10 tuyến) không tràn ngang; `0` lỗi JavaScript runtime | **ĐẠT** |

---

## 3. Kết quả Đo Lighthouse Thực Tế (Desktop & Mobile)

> **Điều kiện đo:** Đo trực tiếp trên bản build production (`public/`) qua HTTP cục bộ (`127.0.0.1`) bằng `npx lighthouse@13.8.0` và Microsoft Edge headless (Mobile dùng cấu hình giả lập 4G throttling mặc định của Lighthouse; Desktop dùng `--preset=desktop`). Sau lần đo đầu tiên phát hiện lỗi `target-size` ở liên kết chân trang trên mobile (chỉ đạt `95–96` Accessibility), đã bổ sung class `.ple-footer-link` (`min-height: 2.25rem; min-width: 2.25rem`) và đo lại toàn bộ.

### Bảng kết quả sau tối ưu (Lần đo cuối)

| Tuyến kiểm thử | Chế độ | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` (Trang chủ) | Desktop | **100** | **100** | **100** | **100** | `0.5 s` | `0` | `0 ms` |
| `/` (Trang chủ) | Mobile | **97** | **100** | **100** | **100** | `2.1 s` | `0` | `0 ms` |
| `/posts/ple-dowload-in-tai-lieu-studocu-scribd/` | Desktop | **100** | **100** | **100** | **100** | `0.5 s` | `0.006` | `0 ms` |
| `/posts/ple-dowload-in-tai-lieu-studocu-scribd/` | Mobile | **95** | **100** | **100** | **100** | `2.4 s` | `0.001` | `0 ms` |
| `/apps/ple-dowload/` | Desktop | **100** | **100** | **100** | **100** | `0.5 s` | `0` | `0 ms` |
| `/apps/ple-dowload/` | Mobile | **97** | **100** | **100** | **100** | `2.1 s` | `0` | `0 ms` |
| `/projects/ple-dowload/` | Desktop | **100** | **100** | **100** | **100** | `0.4 s` | `0.031` | `0 ms` |
| `/projects/ple-dowload/` | Mobile | **97** | **100** | **100** | **100** | `2.1 s` | `0.001` | `0 ms` |

Tất cả **4 nhóm tiêu chí (Performance, Accessibility, Best Practices, SEO)** trên cả **Desktop** và **Mobile** đều đạt ngưỡng **≥ 95 điểm** (dao động `95–100`).

---

## 4. Các giới hạn của môi trường tĩnh & ghi chú kiểm thử ngoài phạm vi

- **HTTP Security Headers:** Do GitHub Pages là hosting tĩnh và không hỗ trợ cấu hình custom HTTP response headers (`CSP`, `X-Frame-Options`, `HSTS` tùy chỉnh ở tầng server), cơ chế chống XSS được bảo vệ tại tầng biên dịch bằng `goldmark.renderer.unsafe = false`, Subresource Integrity (`sha512`) cho asset cục bộ và loại bỏ script theo dõi bên thứ ba.
- **Kiểm thử sau triển khai thực tế:** Việc truy cập `https://phongle206.github.io/` trên production sẽ được thực hiện sau khi bạn merge Pull Request `upgrade/ple-v2` vào `main` và bật **Source: GitHub Actions** trong **Settings → Pages**.
- **Pages CMS & Giscus:** Tệp `.pages.yml` đã được kiểm chứng cú pháp hợp lệ; việc đăng nhập thử trên `app.pagescms.org` và bình luận Giscus thực tế cần bạn cấp quyền GitHub App cho repository và bật Discussions.

---

## 5. Xác nhận thực tế trên môi trường Production (`https://phongle206.github.io/`)

- **Triển khai GitHub Pages (`Deploy Ple. 2.0 to GitHub Pages`):** Đã chuyển nguồn GitHub Pages sang **GitHub Actions**, hợp nhất `upgrade/ple-v2` vào `main` (`95e017c`) và triển khai thành công (`56s`).
- **Tối ưu hiển thị SVG & theme toggle:** Phát hiện qua kiểm tra trực quan trình duyệt thực tế và khắc phục kích thước cố định cho Lucide SVG (`layouts/partials/lucide.html`), nhãn nút tìm kiếm (`.ple-search-label`) và biểu tượng sáng/tối (`.ple-theme-icon-light` / `.ple-theme-icon-dark`).
- **Pages CMS (`app.pagescms.org`):** Đã kết nối `PhongLe206/PhongLe206.github.io` (nhánh `main`), xác nhận toàn bộ danh mục tiếng Việt (`Bài viết`, `Kho ứng dụng`, `Dự án`, `Kho kiến thức`, `Lab`, cấu hình trang chủ/cá nhân, Media) tải hoàn chỉnh không lỗi schema.
- **Bình luận Giscus:** Đã bật **Discussions** trên repository, cài đặt ứng dụng `giscus` chỉ cho repository `PhongLe206/PhongLe206.github.io`, cấu hình `category: "Announcements"` và `category_id: "DIC_kwDOWOBFec4DNMdN"` trong `data/site/giscus.yaml` (`enabled: true`).
- **Phát hành GitHub Release cho `Ple-Dowload`:** Đã đóng gói và phát hành tag `v2.2.0` (`Ple-Dowload-v2.2.0.zip`, dung lượng `51,338` bytes = `50.1 KB`, SHA-256 `492fad9ab18aaf52374e482099084a79885adc556f4ed765a043e33051660e45`) và cập nhật vào `content/apps/ple-dowload.md`.
