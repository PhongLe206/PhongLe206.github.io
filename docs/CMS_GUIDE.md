# Hướng Dẫn Quản Trị Nội Dung Với Pages CMS

**Pages CMS** là hệ thống quản trị nội dung mã nguồn mở, hoàn toàn miễn phí cho repository GitHub công khai/cá nhân, kết nối trực tiếp với tệp cấu hình [`.pages.yml`](../.pages.yml) tại thư mục gốc.

---

## 1. Kết nối Pages CMS lần đầu (bạn chỉ cần làm 1 lần)

1. Truy cập [https://app.pagescms.org/](https://app.pagescms.org/).
2. Nhấn **Sign in with GitHub**.
3. Khi GitHub hỏi cấp quyền ứng dụng Pages CMS, **chỉ cấp quyền cho repository `PhongLe206/PhongLe206.github.io`** (theo nguyên tắc quyền tối thiểu).
4. Trong giao diện Pages CMS, chọn repository `PhongLe206/PhongLe206.github.io` và chọn nhánh **`main`** (sau khi đã merge `upgrade/ple-v2` vào `main`).
5. Pages CMS sẽ tự động đọc tệp `.pages.yml` và hiển thị đầy đủ các mục quản trị tiếng Việt ở thanh bên trái.

---

## 2. Các khu vực quản trị đã cấu hình trong `.pages.yml`

| Mục trên Pages CMS | Thư mục / Tệp tương ứng | Chức năng |
| --- | --- | --- |
| **Bài viết** | `content/posts/` | Tạo, sửa, xóa bài viết, bật/tắt bản nháp (`draft`), gắn bài nổi bật, chọn danh mục, gắn tag, bật KaTeX/Bình luận |
| **Kho ứng dụng** | `content/apps/` | Quản lý ứng dụng, phiên bản, hệ điều hành, định dạng, link GitHub repo/Releases, SHA-256, changelog |
| **Dự án** | `content/projects/` | Quản lý dự án, công nghệ, mục tiêu, tiến độ, roadmap |
| **Kho kiến thức** | `content/knowledge/` | Quản lý tài liệu theo dạng cây thư mục 9 chủ đề |
| **Phòng thử nghiệm (Lab)** | `content/lab/` | Quản lý các trang giới thiệu công cụ thử nghiệm |
| **Trang Giới thiệu** | `content/about/_index.md` | Sửa nội dung trang Giới thiệu |
| **Thông tin cá nhân & Mạng xã hội** | `data/site/profile.yaml` | Sửa tên, bio, lĩnh vực quan tâm, email và liên kết GitHub/Facebook/Gmail |
| **Cấu hình Trang chủ** | `data/site/home.yaml` | Sửa tiêu đề Hero, nút CTA, bật/tắt mục nổi bật |
| **Cấu hình Danh mục** | `data/site/categories.yaml` | Thêm/sửa danh mục bài viết |
| **Đồng bộ Repository GitHub** | `data/github/config.yaml` | Thêm/bớt repo công khai cần tự động lấy stars/forks/releases |
| **Cấu hình Bình luận (Giscus)** | `data/site/giscus.yaml` | Bật/tắt Giscus và cập nhật `repo_id` / `category_id` |
| **Media (Hình ảnh)** | `static/images/` | Upload ảnh trực tiếp từ trình soạn thảo, tự chèn đường dẫn `/images/...` |

---

## 3. Quy trình làm việc hàng ngày

1. Mở Pages CMS → chọn mục cần chỉnh sửa → viết nội dung trực quan (Rich Text, không cần viết HTML).
2. Khi nhấn **Save**, Pages CMS tạo một commit trực tiếp lên nhánh `main` của GitHub.
3. GitHub Actions (`deploy.yml`) tự động chạy sau vài giây, kiểm tra toàn bộ liên kết, tạo lại chỉ mục tìm kiếm Pagefind và cập nhật website `https://phongle206.github.io/` trong khoảng 1–2 phút.
4. Nếu muốn viết nháp mà chưa xuất bản, bật công tắc **Bản nháp (`draft: true`)**; Hugo tự động ẩn mọi trang nháp khỏi bản build production.

---

## 4. Lưu ý về bảo toàn cấu trúc (Front Matter Merge)

Tệp `.pages.yml` đã bật sẵn `settings.content.merge: true`. Nhờ đó, nếu một bài viết hoặc dự án có các trường mở rộng (như `aliases` bảo toàn URL Jekyll cũ), Pages CMS sẽ giữ nguyên các trường đó khi bạn chỉnh sửa bài viết từ trình duyệt.
