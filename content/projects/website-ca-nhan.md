---
title: "Website cá nhân (Ple. 2.0)"
slug: "website-ca-nhan"
description: "Nền tảng công nghệ cá nhân Ple. được nâng cấp từ Jekyll sang Hugo + Blowfish, tích hợp Pages CMS, Pagefind và GitHub Actions."
date: 2026-12-10T00:00:00+07:00
lastmod: 2026-12-11T11:00:00+07:00
status: "active"
featured: true
weight: 2
version: "2.0.0"
tools:
  - Hugo
  - Blowfish
  - Tailwind CSS
  - Pages CMS
  - Pagefind
  - GitHub Actions
github_repo: "PhongLe206/PhongLe206.github.io"
demo: "https://phongle206.github.io/"
article: "/posts/dua-website-len-github-pages/"
goal: "Xây dựng một Personal Technology Hub miễn phí hoàn toàn, dễ quản trị qua trình duyệt với Pages CMS, tốc độ cao và kiến trúc bền vững lâu dài."
roadmap:
  - "Hoàn thiện chuyển đổi sang Hugo + Blowfish trên nhánh upgrade/ple-v2"
  - "Kích hoạt GitHub Discussions và Giscus cho bình luận bài viết"
  - "Mở rộng tài liệu kỹ thuật trong Kho kiến thức và các công cụ nhỏ trong Lab"
aliases:
  - /du-an/website-ca-nhan/
---

Website cá nhân và blog của mình, ban đầu được xây dựng trên nền tảng Jekyll thuần HTML/CSS và sau đó nâng cấp lên kiến trúc **Ple. 2.0** với Hugo, Blowfish, Pages CMS và GitHub Actions — xuất bản miễn phí trên GitHub Pages.

## Điểm nổi bật

- **Tối giản & tốc độ cao:** Tạo HTML tĩnh hoàn chỉnh, tự host font `Inter` và `JetBrains Mono` (chỉ gồm bộ ký tự Latin + tiếng Việt), không tải script theo dõi hay quảng cáo.
- **Sáng / tối mượt mà:** Tôn trọng `prefers-color-scheme` của hệ thống, lưu lựa chọn người dùng và hỗ trợ chuyển đổi ngay trên thanh điều hướng và chân trang.
- **Chuẩn SEO & theo dõi:** Đầy đủ Open Graph, Structured Data JSON-LD, RSS feed (`/index.xml` và `/feed.xml`), sitemap (`/sitemap.xml`), `robots.txt` và trang 404 tùy chỉnh.
- **Quản lý nội dung trực quan:** Tích hợp `.pages.yml` cho phép tạo, sửa, quản lý nháp bài viết, ứng dụng, dự án và hình ảnh ngay trên trình duyệt mà không cần chỉnh sửa mã nguồn.
- **Tìm kiếm & đồng bộ tự động:** Tích hợp tìm kiếm tĩnh Pagefind (`Ctrl + K`) hỗ trợ tiếng Việt có dấu và không dấu, cùng script đồng bộ dữ liệu GitHub công khai tại thời điểm build.
