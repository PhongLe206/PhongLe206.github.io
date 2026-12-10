# Sample

Blog cá nhân và danh mục dự án bằng Jekyll, xuất bản qua GitHub Pages. Bài viết dùng Markdown. Các link mạng xã hội và nội dung dự án nằm trong hai file dữ liệu.

## Cấu hình xuất bản

Website dùng địa chỉ [phongle206.github.io](https://phongle206.github.io/). Các file Jekyll nằm ở thư mục gốc của nhánh `main`. Trong **Settings → Pages**, cấu hình là **Deploy from a branch → main → /(root)**. Sau khi cập nhật, mở tab **Actions** để xem trạng thái triển khai. [Hướng dẫn GitHub Pages](https://docs.github.com/en/pages/quickstart)

## Cập nhật nội dung

| Muốn sửa | Mở file hoặc thư mục |
| --- | --- |
| Tên, chữ cái cạnh tên, giới thiệu và link mạng xã hội | `_data/profile.yml` |
| Danh sách dự án, link mã nguồn và demo | `_data/projects.yml` |
| Viết hoặc sửa bài | `_posts/` |
| Ảnh và giao diện | `assets/` |

Để thêm link mạng xã hội, mở `_data/profile.yml` và thêm mục vào danh sách `links` như mẫu dưới đây. Dùng link hồ sơ thật của bạn.

```yaml
links:
  - label: "GitHub"
    url: "https://github.com/USERNAME"
  - label: "LinkedIn"
    url: "https://www.linkedin.com/in/USERNAME/"
```

Khi thêm dự án, giữ nguyên cách thụt dòng. `repo` và `demo` đều có thể bỏ trống bằng cách bỏ hẳn dòng tương ứng.

```yaml
- name: "Tên dự án"
  summary: "Dự án giải quyết vấn đề gì."
  tools: [HTML, CSS]
  repo: "https://github.com/USERNAME/TEN-REPO"
  demo: "https://USERNAME.github.io/TEN-REPO/"
```

Để đăng bài, sao chép bài đầu tiên trong `_posts/`, đổi tên file theo `YYYY-MM-DD-ten-bai.md`, sửa `title`, `summary` và `date`, rồi viết nội dung bên dưới dòng `---` thứ hai. `date` là ngày và giờ đăng theo múi giờ `+0700`. Dùng thời điểm hiện tại hoặc đã qua nếu muốn bài xuất hiện ngay.

Khi sửa trực tiếp trên GitHub, chọn nút bút chì rồi **Commit changes**. Khi sửa qua GitHub Desktop, chọn **Fetch origin**, **Pull origin** nếu có, mở file để sửa, xem tab **Changes**, rồi chọn **Commit to main → Push origin**. Xem lần triển khai trong tab **Actions**, sau đó mở trang vừa cập nhật.

## Ba buổi thực hành sau khi website lên mạng

1. **30 phút về Git.** Clone repo bằng GitHub Desktop. Sửa một câu giới thiệu, commit, push rồi tìm thay đổi trong **History** và kiểm tra website.
2. **45 phút về Markdown.** Đăng một bài có ảnh, tiêu đề và đoạn mã. Mở danh sách bài và đọc bài mới trên điện thoại.
3. **45 phút về dự án và hoàn tác.** Thêm một dự án thật. Sau đó thử hoàn tác một thay đổi nhỏ từ **History → Revert Changes in Commit** rồi push. GitHub Desktop sẽ tạo một commit mới ghi lại thao tác hoàn tác. [Hướng dẫn hoàn tác commit](https://docs.github.com/en/desktop/managing-commits/reverting-a-commit-in-github-desktop)
