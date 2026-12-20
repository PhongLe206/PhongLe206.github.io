# Ple. 3.0

Website cá nhân của **Ple** (`PhongLe206`) — tối giản, nhanh, tĩnh hoàn toàn và không tốn chi phí hạ tầng.

- **Website:** https://phongle206.github.io/
- **Công nghệ:** Hugo Extended, Blowfish (`v3.12.0` submodule), Markdown, CSS thuần (`.ple-*`), Vanilla JS, Pagefind, GitHub Pages & GitHub Actions.
- **Cấu trúc chính:** Trang chủ · Bài viết (`/posts/`) · Sản phẩm (`/products/`) · Giới thiệu (`/about/`).

## Lệnh phát triển

```bash
npm ci
npm run build
npm test
```

Kiểm tra hoặc xuất bản bài viết qua AI publisher:

```bash
npm run article:check -- content/posts/YYYY-MM-DD-ten-bai-viet.md
npm run article:publish -- content/posts/YYYY-MM-DD-ten-bai-viet.md
npm run article:publish -- content/posts/YYYY-MM-DD-ten-bai-viet.md --pr-only
```

Hướng dẫn chi tiết dành cho AI Agent nằm tại [AGENTS.md](AGENTS.md).
