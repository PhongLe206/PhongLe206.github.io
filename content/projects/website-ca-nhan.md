---
title: "Website cá nhân (Ple. 2.0)"
slug: "website-ca-nhan"
description: "Nền tảng công nghệ cá nhân Ple. sử dụng Hugo, Blowfish, Pagefind và GitHub Actions, với nội dung Markdown quản lý bằng Git."
date: 2026-12-10T00:00:00+07:00
lastmod: 2026-12-20T12:47:56+07:00
status: "active"
featured: true
weight: 2
version: "2.0.0"
tools:
  - Hugo
  - Blowfish
  - Tailwind CSS
  - Git
  - Antigravity
  - Pagefind
  - GitHub Actions
github_repo: "PhongLe206/PhongLe206.github.io"
demo: "https://phongle206.github.io/"
article: "/posts/dua-website-len-github-pages/"
goal: "Xây dựng một Personal Technology Hub miễn phí, dễ cập nhật nội dung bằng AI, tốc độ cao và kiến trúc bền vững lâu dài."
roadmap:
  - "Hoàn thiện chuyển đổi sang Hugo + Blowfish trên nhánh upgrade/ple-v2"
  - "Kích hoạt GitHub Discussions và Giscus cho bình luận bài viết"
  - "Mở rộng tài liệu kỹ thuật trong Kho kiến thức và các công cụ nhỏ trong Lab"
aliases:
  - /du-an/website-ca-nhan/
---

Website cá nhân và blog của mình, ban đầu được xây dựng trên nền tảng Jekyll thuần HTML/CSS và sau đó nâng cấp lên kiến trúc **Ple. 2.0** với Hugo, Blowfish và GitHub Actions — xuất bản trên GitHub Pages. Nội dung được lưu dưới dạng Markdown và quản lý bằng Git.

## Điểm nổi bật

- **Tối giản & tốc độ cao:** Tạo HTML tĩnh hoàn chỉnh, tự host font `Inter` và `JetBrains Mono` (chỉ gồm bộ ký tự Latin + tiếng Việt), không tải script theo dõi hay quảng cáo.
- **Sáng / tối mượt mà:** Tôn trọng `prefers-color-scheme` của hệ thống, lưu lựa chọn người dùng và hỗ trợ chuyển đổi ngay trên thanh điều hướng và chân trang.
- **Chuẩn SEO & theo dõi:** Đầy đủ Open Graph, Structured Data JSON-LD, RSS feed (`/index.xml` và `/feed.xml`), sitemap (`/sitemap.xml`), `robots.txt` và trang 404 tùy chỉnh.
- **Quản lý nội dung bằng AI:** Antigravity hỗ trợ nghiên cứu, viết và cập nhật bài Markdown. Quy trình xuất bản qua Git và Pull Request giữ lịch sử thay đổi và chạy kiểm thử trước khi đưa nội dung lên website.
- **Tìm kiếm & đồng bộ tự động:** Tích hợp tìm kiếm tĩnh Pagefind (`Ctrl + K`) hỗ trợ tiếng Việt có dấu và không dấu, cùng script đồng bộ dữ liệu GitHub công khai tại thời điểm build.
