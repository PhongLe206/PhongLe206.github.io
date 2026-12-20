# Kiến Trúc Hệ Thống — Ple. 2.0

## 1. Tổng quan kiến trúc

Ple. 2.0 được thiết kế theo mô hình **Static-First Modern Technology Hub** — toàn bộ HTML, CSS, chỉ mục tìm kiếm và dữ liệu đồng bộ được biên dịch trước khi triển khai lên **GitHub Pages**, không cần máy chủ backend hay cơ sở dữ liệu riêng, đảm bảo chi phí vận hành bằng **0**.

```mermaid
flowchart LR
    Owner["Chủ sở hữu"] --> Agent["Antigravity / Gemini"]
    Agent -->|Markdown, kiểm tra và Pull Request| Repo["GitHub Repo (PhongLe206.github.io)"]
    GitHubAPI["GitHub REST API & Releases"] -->|Build-time Sync| Snapshot["data/github/snapshot.json"]
    Repo --> CI["GitHub Actions (CI / Deploy)"]
    Snapshot --> CI
    CI --> Hugo["Hugo Extended v0.172.0 + Blowfish v3.12.0"]
    Hugo --> Public["Static HTML / RSS / Sitemap / JSON-LD"]
    Public --> Pagefind["Pagefind v1.6.0 Index"]
    Pagefind --> Pages["GitHub Pages (phongle206.github.io)"]
    Pages --> Visitor["Trình duyệt người dùng"]
    Visitor -.->|Tùy chọn sau kích hoạt| Giscus["Giscus (GitHub Discussions)"]
```

---

## 2. Stack công nghệ & phiên bản cố định

| Thành phần | Công nghệ | Phiên bản | Giấy phép | Vai trò |
| --- | --- | --- | --- | --- |
| Static Site Generator | Hugo Extended | `v0.172.0` | Apache-2.0 | Biên dịch Markdown, template, asset pipeline |
| Theme nền tảng | Blowfish (Git submodule) | `v3.12.0` | MIT | Khung layout, Tailwind CSS biên dịch sẵn, KaTeX/Mermaid vendored |
| Quản lý nội dung | Antigravity + Markdown + Git | — | — | Viết, cập nhật nội dung và xuất bản qua Pull Request |
| Tìm kiếm | Pagefind | `1.6.0` | MIT | Tìm kiếm toàn văn tĩnh tiếng Việt (có dấu & không dấu), `Ctrl + K` |
| Bình luận | Giscus | GitHub App | MIT | Bình luận gắn vào GitHub Discussions (cấu hình qua `data/site/giscus.yaml`) |
| Biểu tượng | Lucide SVG inline | Inline partials | ISC | Icon vector đồng bộ, không phụ thuộc CDN hay JS runtime |
| Công thức & Sơ đồ | KaTeX & Mermaid | Vendored trong Blowfish | MIT | Nạp có điều kiện trên trang có sử dụng |
| Đồng bộ dự án & phát hành | GitHub REST API + Releases | Build-time script | — | Lấy stats repo công khai và asset phát hành tại thời điểm build |
| CI/CD & Hosting | GitHub Actions + GitHub Pages | Free tier | — | Kiểm thử PR tự động và triển khai nhánh `main` |

---

## 3. Cấu trúc thư mục nguồn

```text
PhongLe206.github.io/
├── .github/workflows/       # CI kiểm thử PR và Deploy GitHub Pages
├── AGENTS.md                # Quy tắc duy nhất cho AI Agent
├── archetypes/              # Mẫu tạo nhanh bài viết, ứng dụng, dự án, tài liệu, lab
├── assets/
│   ├── css/schemes/ple.css  # Bảng màu Ple. cho Blowfish
│   ├── css/custom.css       # Design system Ple. 2.0 (Bento, Typography, Dark/Light)
│   ├── images/og-default.png
│   └── js/                  # Script cục bộ (Pagefind UI, Apps filter, Lab SHA-256)
├── config/_default/         # hugo.toml, languages.vi.toml, menus.vi.toml, params.toml, markup.toml
├── content/
│   ├── posts/               # Bài viết kỹ thuật & hướng dẫn
│   ├── apps/                # Kho ứng dụng và phần mềm
│   ├── projects/            # Portfolio dự án
│   ├── knowledge/           # Kho kiến thức phân cấp 9 lĩnh vực
│   ├── lab/                 # Phòng thử nghiệm & công cụ web cục bộ
│   ├── about/               # Trang giới thiệu cá nhân
│   ├── tags/ & categories/  # Trang danh mục & thẻ
├── data/
│   ├── site/                # Dữ liệu YAML: profile, home, categories, knowledge_topics, giscus
│   └── github/              # Cấu hình repo công khai & snapshot.json tại thời điểm build
├── docs/                    # Bộ tài liệu kỹ thuật & hướng dẫn sử dụng
├── i18n/                    # Ghi đè chuỗi tiếng Việt
├── layouts/                 # Ghi đè template Hugo (không chỉnh sửa themes/blowfish)
├── scripts/                 # article-publisher.mjs, sync-github.mjs, build.mjs
├── static/                  # favicon.svg, fonts/*.woff2, ảnh bài viết, tương thích /assets/
├── tests/                   # Bộ kiểm thử tự động (content, build/links, Pagefind search)
└── themes/blowfish/         # Submodule Blowfish v3.12.0
```

---

## 4. Kiến trúc URL & bảo toàn liên kết cũ

| Nội dung | URL mới (Ple. 2.0) | Alias / URL cũ được bảo toàn |
| --- | --- | --- |
| Trang chủ | `/` | `/` |
| Danh sách bài viết | `/posts/` | `/bai-viet/` |
| Bài viết chi tiết | `/posts/<slug>/` | `/bai-viet/<slug>/` |
| Kho ứng dụng | `/apps/` | — |
| Ứng dụng chi tiết | `/apps/<slug>/` | — |
| Danh sách dự án | `/projects/` | `/du-an/` |
| Dự án chi tiết | `/projects/<slug>/` | `/du-an/<slug>/` |
| Kho kiến thức | `/knowledge/`, `/knowledge/<chủ-đề>/` | — |
| Phòng thử nghiệm | `/lab/`, `/lab/sha256-verifier/` | — |
| Giới thiệu | `/about/` | — |
| Thẻ bài viết | `/tags/` | `/the/` |
| Danh mục và chuỗi bài | `/categories/`, `/series/` | — |
| RSS Feed | `/index.xml` | `/feed.xml` |

## 5. Bản đồ phụ thuộc theo tính năng

| Phạm vi | Nguồn và luồng thực thi |
| --- | --- |
| Trang chủ và giới thiệu | `layouts/partials/home/custom.html` lấy thiết lập từ `data/site/home.yaml`, hồ sơ và chủ đề từ `data/site/`, rồi chọn nội dung nổi bật từ các section. `layouts/about/list.html`, header và footer dùng chung `profile.yaml`. |
| Điều hướng, giao diện và SEO | Menu trong `config/_default/menus.vi.toml` đi vào các partial header/footer. Blowfish xử lý chế độ sáng/tối, metadata và render thẻ phân loại. `assets/css/custom.css`, `assets/css/schemes/ple.css` và `i18n/vi.yaml` cung cấp giao diện, font và các chuỗi tiếng Việt. `layouts/404.html` hiển thị trang lỗi. |
| Bài viết và bình luận | `content/posts/` cấp Markdown, thẻ phân loại và alias cho `layouts/posts/list.html` và `layouts/_default/single.html`. `data/site/categories.yaml` cấp các lựa chọn lọc bài. Bình luận đi qua hook của Blowfish, `layouts/partials/comments.html` và `data/site/giscus.yaml`. Hook head nạp KaTeX/Mermaid khi nội dung yêu cầu. |
| Ứng dụng và dự án | `content/apps/` và `content/projects/` cấp thông tin cho các layout tương ứng. Partial `ple/github-repository.html` đọc snapshot để hiển thị thống kê và dữ liệu phát hành. `layouts/apps/list.html` tạo dữ liệu tìm kiếm, hệ điều hành, loại, trạng thái và ngày cập nhật để `assets/js/apps-filter.js` lọc và sắp xếp. |
| Kho kiến thức | `data/site/knowledge_topics.yaml` cấp chủ đề, thanh điều hướng và tag liên quan. `topic_slug` trong các trang chủ đề xác định nội dung hiển thị ở `layouts/knowledge/`. |
| Lab SHA-256 | `tool_id` trong `content/lab/sha256-verifier.md` chọn giao diện trong `layouts/lab/single.html`. `assets/js/lab-sha256.js` nhận văn bản hoặc tệp, rồi tính và đối chiếu hash bằng Web Crypto trên trình duyệt. |
| Tìm kiếm | `scripts/build.mjs` chạy Pagefind trên HTML Hugo xuất. `data-pagefind-body` và `data-pagefind-ignore` giới hạn mục được lập chỉ mục, còn partial `ple/ascii-alias.html` bổ sung cách viết bỏ dấu cho `đ/Đ`. `extend-footer.html` nạp hộp thoại và `assets/js/ple-search.js` để truy vấn `/pagefind/pagefind.js`. |
| Tài nguyên và nội dung | `static/fonts/`, `static/favicon.svg` và `assets/images/og-default.png` là nguồn font, favicon và ảnh chia sẻ. Mount trong `config/_default/hugo.toml` bảo toàn URL tài nguyên cũ. Nội dung Markdown, dữ liệu YAML và hình ảnh trong `static/images/` được chỉnh sửa trực tiếp trong workspace. `archetypes/` cấp mẫu cho `hugo new`. |
| Build, kiểm thử và triển khai | `package-lock.json` cố định các gói npm. `scripts/build.mjs` chạy Hugo, tạo `feed.xml` và chỉ mục Pagefind. CI và Deploy kiểm thử nội dung, Publisher, bản build và trình duyệt. Build nhận `HUGO_PATH` hoặc tìm Hugo trong PATH/thư mục cài đặt Windows; trình duyệt nhận `CHROME_PATH`. |

---

## 6. Luồng dữ liệu & cơ chế dự phòng

1. **GitHub API Sync (`scripts/sync-github.mjs`):**
   - Đọc danh sách repository trong `data/github/config.yaml` và nhận `GITHUB_TOKEN` nếu có.
   - Kiểm tra cờ `private === false` trước khi ghi vào `data/github/snapshot.json`.
   - Khi một số yêu cầu lấy metadata thất bại, script dùng lại mục snapshot tương ứng nếu có. Khi không đồng bộ thành công repository nào, script giữ nguyên snapshot sẵn có.
2. **Antigravity và AI Publisher:**
   - AI đọc [AI_PUBLISHER.md](AI_PUBLISHER.md), chỉnh sửa Markdown/YAML và gửi Pull Request sau khi build/test đạt yêu cầu. Bài viết dùng `npm run article:publish`; các nhóm nội dung khác sử dụng quy trình Git/PR tương tự.
   - Sau khi CI Verification xanh và PR được merge vào `main`, GitHub Actions đồng bộ snapshot, build Hugo, tạo chỉ mục Pagefind và chạy kiểm thử trước khi deploy.
3. **Bảo mật tĩnh:**
   - Goldmark đặt `unsafe = false` để vô hiệu hóa HTML thô tiêm vào Markdown (chống XSS).
   - Không lưu token/secret trong mã nguồn; CI dùng `secrets.GITHUB_TOKEN` mặc định của GitHub Actions với quyền tối thiểu (`contents: read`).
