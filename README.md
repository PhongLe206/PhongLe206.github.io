# Ple. 2.0 — Modern Personal Technology Hub

Website cá nhân, blog công nghệ, kho ứng dụng, portfolio dự án, kho kiến thức và phòng thử nghiệm kỹ thuật của **Ple** (`PhongLe206`).

- **Website chính thức:** [https://phongle206.github.io/](https://phongle206.github.io/)
- **Nền tảng:** Hugo Extended (`v0.172.0`) + Blowfish (`v3.12.0`) + Pagefind (`1.6.0`) + Pages CMS + GitHub Actions
- **Chi phí vận hành:** Miễn phí hoàn toàn trên GitHub Pages

---

## Tính năng chính

- **Trang chủ Bento Hub:** Tổng quan thương hiệu Ple., bài viết nổi bật, bài viết mới nhất, ứng dụng nổi bật, dự án nổi bật, 9 chủ đề kiến thức và dòng cập nhật gần đây.
- **Blog công nghệ (`/posts/`):** Lọc theo danh mục, sắp xếp theo ngày đăng/cập nhật, mục lục sticky, thanh tiến trình đọc, copy code, hỗ trợ KaTeX & Mermaid, chia sẻ bài viết, bình luận Giscus và RSS (`/index.xml`, `/feed.xml`).
- **Kho ứng dụng (`/apps/`):** Lọc theo từ khóa, hệ điều hành, loại ứng dụng và trạng thái; đồng bộ GitHub Releases & lượt tải thực tế; hiển thị checksum SHA-256.
- **Dự án (`/projects/`):** Đồng bộ tự động số sao, fork, ngôn ngữ và release từ các repository công khai qua `scripts/sync-github.mjs` tại thời điểm build.
- **Kho kiến thức (`/knowledge/`):** Phân cấp 9 chuyên mục kỹ thuật với sidebar điều hướng liên tục và liên kết bài viết theo thẻ.
- **Phòng thử nghiệm (`/lab/`):** Chạy hoàn toàn cục bộ trên trình duyệt (khởi đầu với công cụ **Kiểm tra Checksum SHA-256** dùng Web Crypto API).
- **Tìm kiếm toàn trang (`Ctrl + K` / `/`):** Pagefind hỗ trợ tìm kiếm tiếng Việt có dấu và không dấu.
- **Quản trị nội dung không cần sửa code:** Tích hợp Pages CMS qua tệp [`.pages.yml`](.pages.yml).

---

## Khởi chạy cục bộ (Local Development)

### Yêu cầu môi trường
- **Hugo Extended** phiên bản `0.172.0` (hoặc tương thích Blowfish `v3.12.0`)
- **Node.js** `20+` và `npm`
- **Git** (cần `--recurse-submodules` khi clone để tải theme `themes/blowfish`)

### Các bước chạy

```bash
git clone --recurse-submodules https://github.com/PhongLe206/PhongLe206.github.io.git
cd PhongLe206.github.io
npm ci
npm run sync:github
npm run build
```

Để xem trực tiếp với Hugo dev server:

```bash
hugo server -D
```

Để chạy bộ kiểm thử tự động (nội dung, bảo mật, liên kết hỏng, tìm kiếm Pagefind & responsive):

```bash
npm test
```

---

## Tài liệu dự án

| Tài liệu | Nội dung |
| --- | --- |
| [`docs/AUDIT.md`](docs/AUDIT.md) | Khảo sát website Jekyll cũ trước nâng cấp |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Kiến trúc hệ thống & luồng dữ liệu |
| [`docs/MIGRATION.md`](docs/MIGRATION.md) | Nhật ký chuyển đổi Jekyll sang Hugo |
| [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md) | Hướng dẫn quản lý bài viết, ứng dụng, dự án |
| [`docs/CMS_GUIDE.md`](docs/CMS_GUIDE.md) | Hướng dẫn sử dụng Pages CMS từ trình duyệt |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Hướng dẫn triển khai & CI/CD GitHub Actions |
| [`docs/ROLLBACK.md`](docs/ROLLBACK.md) | Hướng dẫn khôi phục về phiên bản Jekyll cũ |
| [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md) | Báo cáo kiểm thử chức năng & Lighthouse thực tế |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Lộ trình phát triển tiếp theo |
| [`AGENTS.md`](AGENTS.md) | Quy tắc phát triển dành cho AI Coding Agent |
| [`CHANGELOG.md`](CHANGELOG.md) | Lịch sử thay đổi các phiên bản |
