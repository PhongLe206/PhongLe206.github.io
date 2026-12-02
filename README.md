# Website cá nhân

Mở `index.html` trong trình duyệt để xem website. Trên GitHub Pages, Jekyll tạo thêm các trang bài viết Markdown và danh sách bài tự động.

## Thêm nội dung

Mở `index.html` bằng VS Code hoặc trình sửa file của GitHub. Tìm `id="portfolio-data"` và sửa phần JSON ngay bên dưới.

| Trường | Nội dung |
| --- | --- |
| `name` | Tên hiển thị trên website |
| `intro` | Một hoặc hai câu giới thiệu |
| `social` | Danh sách mạng xã hội, mỗi mục có `label` và `url` |
| `apps` | Danh sách ứng dụng và dự án |
| `posts` | Các bài có sẵn ở địa chỉ khác mà bạn muốn dẫn link |

Ví dụ nội dung của toàn bộ khối JSON. Thay các tên và URL mẫu bằng thông tin của bạn.

```json
{
  "name": "Tên của bạn",
  "intro": "Mình chia sẻ các app và bài viết cá nhân tại đây.",
  "social": [
    { "label": "GitHub", "url": "https://github.com/TEN-GITHUB" },
    { "label": "YouTube", "url": "https://www.youtube.com/@TEN-YOUTUBE" }
  ],
  "apps": [
    {
      "title": "Tên ứng dụng",
      "meta": "Android · Đang phát triển",
      "description": "Một câu mô tả ứng dụng.",
      "links": [
        { "label": "Mã nguồn", "url": "https://github.com/TEN-GITHUB/TEN-APP" },
        { "label": "Tải bản mới nhất", "url": "https://github.com/TEN-GITHUB/TEN-APP/releases/latest" }
      ]
    }
  ],
  "posts": [
    {
      "title": "Bài viết đầu tiên",
      "meta": "01/12/2026",
      "description": "Mô tả ngắn về bài viết.",
      "links": [
        { "label": "Đọc bài", "url": "./bai-viet/bai-dau-tien.html" }
      ]
    }
  ]
}
```

Thêm dấu phẩy giữa hai mục trong cùng danh sách. Khi đổi tên website, sửa cả `title` trong `_config.yml` để các trang bài viết dùng tên mới.

## Viết bài mới bằng Markdown

Tạo file trong thư mục `_posts` với tên dạng `YYYY-MM-DD-ten-bai.md`. Trên GitHub, bạn có thể nhập cả đường dẫn `_posts/YYYY-MM-DD-ten-bai.md` khi bấm **Add file → Create new file**.

```markdown
---
layout: post
title: "Bài viết đầu tiên"
description: "Một câu mô tả để hiện trong danh sách bài viết."
---

Nội dung bài viết.
```

Commit lên `main`. Sau khi GitHub Pages triển khai, bài viết xuất hiện ở mục **Bài viết**, bài mới nhất hiện trước. Các bài Markdown cần GitHub Pages hoặc Jekyll để hiển thị nên sẽ không hiện khi bạn mở trực tiếp `index.html` trên máy.

## Đưa trang lên GitHub Pages

1. Tạo kho công khai tên `TEN-GITHUB.github.io` trên GitHub.
2. Đưa `index.html`, `_config.yml`, `posts.json` và `README.md` lên thư mục gốc của nhánh `main`.
3. Vào **Settings → Pages → Deploy from a branch**. Chọn **main** và **/(root)**, sau đó lưu.
4. Sau khi triển khai thành công, mở **Visit site**. Các lần cập nhật sau chỉ cần commit nội dung lên nhánh `main`.
