# Changelog

Tất cả thay đổi đáng chú ý của dự án **Ple.** được ghi nhận tại đây.

## [2.0.0] - 2026-12-11

### Nâng cấp nền tảng & Kiến trúc
- Chuyển đổi toàn bộ website từ Jekyll sang **Hugo Extended `v0.172.0`** với theme **Blowfish `v3.12.0`** (Git submodule).
- Bảo toàn 100% nội dung cũ (3 bài viết, 2 dự án, ảnh OG, logo SVG, 6 tệp font tự host) và thiết lập Git tag sao lưu `v1.0-jekyll-backup` trên commit `0e8f7f5`.
- Bảo toàn toàn bộ URL cũ thông qua `aliases` (`/bai-viet/...`, `/du-an/...`, `/the/`) và xuất song song `/index.xml` + `/feed.xml`.

### Tính năng mới
- **Trang chủ Bento Hub:** Hiển thị bài viết nổi bật, ứng dụng nổi bật, bài viết mới nhất, dự án nổi bật, 9 chủ đề kiến thức và cập nhật gần đây.
- **Kho ứng dụng (`/apps/`):** Bộ lọc theo từ khóa, hệ điều hành, loại ứng dụng, trạng thái; đồng bộ GitHub Releases và hiển thị SHA-256.
- **Kho kiến thức (`/knowledge/`):** Tổ chức 9 chủ đề kỹ thuật với sidebar điều hướng và liên kết bài viết theo thẻ.
- **Phòng thử nghiệm (`/lab/`):** Tích hợp công cụ **Kiểm tra Checksum SHA-256** chạy cục bộ bằng Web Crypto API.
- **Trang Giới thiệu (`/about/`):** Tổng hợp thông tin cá nhân, lĩnh vực quan tâm, dự án và kênh liên hệ.
- **Quản trị nội dung Pages CMS:** Cấu hình đầy đủ trong `.pages.yml` cho bài viết, ứng dụng, dự án, kho kiến thức, lab, hình ảnh và cấu hình trang chủ/cá nhân.
- **Tìm kiếm Pagefind (`Ctrl + K`):** Tìm kiếm toàn văn tĩnh hỗ trợ tiếng Việt có dấu và không dấu (bao gồm chuẩn hóa `đ -> d`).
- **Đồng bộ GitHub (`scripts/sync-github.mjs`):** Tự động lấy thông tin sao, fork, ngôn ngữ và releases từ các repository công khai tại thời điểm build kèm cơ chế fallback an toàn.
- **Bình luận Giscus:** Tích hợp partial `comments.html` đồng bộ giao diện sáng/tối (sẵn sàng kích hoạt qua `data/site/giscus.yaml`).
- **CI/CD & Kiểm thử tự động:** Thêm `.github/workflows/ci.yml`, `.github/workflows/deploy.yml` và bộ test `tests/verify-{content,build,search}.mjs`.

## [1.0.0] - 2026-12-11 (Mốc tag `v1.0-jekyll-backup`)

- Phiên bản Jekyll tối giản đầu tiên với 3 bài viết, 2 dự án, font tự host `Inter` & `JetBrains Mono`, light/dark mode và `jekyll-seo-tag` / `jekyll-feed` / `jekyll-sitemap`.
