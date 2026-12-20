# Quản lý nội dung Ple. bằng Antigravity

Đây là hướng dẫn duy nhất để Antigravity/Gemini viết và xuất bản nội dung. Không cần trang quản trị trung gian, backend riêng hay API AI mới.

## 1. Khởi tạo một lần

- Mở đúng workspace `PhongLe206.github.io` trong Antigravity và đọc `AGENTS.md`.
- Cài Node.js 22, Hugo Extended 0.172.0, Git, trình duyệt Chromium/Brave và GitHub CLI (`gh`); chạy `npm ci`.
- Đăng nhập GitHub CLI trong terminal của chủ máy: `gh auth login --hostname github.com`, kiểm tra `gh auth status`. Khi Git HTTPS chưa có xác thực, chạy `gh auth setup-git`. Không đọc hoặc lưu token vào repository.
- Nếu cần, đặt `HUGO_PATH` tới Hugo và `CHROME_PATH` tới trình duyệt. Script tự dò thêm các đường dẫn Windows thông dụng.
- Nếu hook từ chối file thông thường, dừng để chủ máy sửa lỗi hook. Không vô hiệu hóa bảo mật hoặc dùng terminal để lách quy tắc.

## 2. Luồng làm việc của AI

1. Kiểm tra Git status. Nếu workspace có thay đổi không liên quan, dừng và báo chủ máy. Trên workspace sạch, chuyển `main` và cập nhật bằng `git pull --ff-only origin main`.
2. Nghiên cứu tài liệu chính thức và nguồn đáng tin, xác minh phiên bản, thời điểm, điều kiện sử dụng; không bịa đặt nguồn. Tìm tiêu đề/slug/chủ đề trùng trong `content/posts/`.
3. Chọn slug (ASCII, chữ thường, gạch ngang). Tạo nhánh `posts/slug-YYYYMMDDHHMMSS` từ main mới nhất. Tạo đúng một file Markdown mới hoặc cập nhật một bài hiện có. Giữ slug, ngày đăng gốc và alias của bài cũ; chỉ cập nhật lastmod.
4. Viết theo hợp đồng dưới đây. Kiểm tra đầy đủ trước khi gọi lệnh phù hợp yêu cầu của người dùng.

Nếu đang hoàn tất một nhánh nâng cấp đã được người dùng yêu cầu triển khai, xử lý nhánh đó trước: xem xét đúng phạm vi thay đổi, build/test, commit, push, tạo PR vào main, đợi CI xanh rồi merge. Không stash hoặc xóa công việc. Chỉ bắt đầu nhánh bài viết sau khi main đã cập nhật và workspace sạch.

## 3. Chuẩn nội dung

- Bài mới nằm trong `content/posts/YYYY-MM-DD-slug.md`; tên ngày/slug trùng với front matter. Markdown UTF-8, giờ Việt Nam.
- Các trường bắt buộc: `title`, `description`, `slug`, `date`, `lastmod`, `draft`, `featured`, `categories`, `tags`, `showComments`. Dùng thời điểm thực tế ISO 8601 với +07:00, lastmod không trước date. Với bài cũ thiếu `draft`, khai báo rõ khi cập nhật.
- Danh mục lấy từ `data/site/categories.yaml`, tags ngắn và phù hợp. Mặc định featured: false, showComments: true; không tự ý đổi URL, layout hoặc alias.
- AI tự điền metadata có thể suy ra từ tên tệp và nội dung, không hỏi người dùng xác nhận từng trường. Bài giới thiệu/phân tích AI dùng danh mục `Kiến thức` hoặc `Kỹ thuật`; bài hướng dẫn sử dụng AI dùng `Hướng dẫn`; dùng tag `tri-tue-nhan-tao` khi phù hợp. `Trí tuệ nhân tạo` là chủ đề, không phải tên danh mục bài viết hiện hành. Slug lấy từ tên tệp, lastmod là lúc viết/cập nhật thực tế. Chỉ hỏi khi một lựa chọn nội dung quan trọng hoặc nguồn thực tế vẫn chưa thể xác minh.
- Bài viết phân chia heading hợp lý, có thông tin thực dụng, không HTML thô hoặc Liquid. Kết thúc bằng `## Nguồn tham khảo` kèm URL nguồn đã kiểm chứng. Validator kiểm tra cấu trúc; AI vẫn chịu trách nhiệm về độ chính xác.
- Nếu cần hình ảnh có quyền sử dụng, lưu trong `static/images/posts/<slug>/` (tên tệp chữ thường, chữ số, gạch ngang/gạch dưới, định dạng PNG/JPG/JPEG/WebP/AVIF/GIF); tham chiếu bằng `/images/posts/<slug>/anh.webp` với alt text. Không dùng ảnh không rõ nguồn, secret hoặc file không liên quan.

Mẫu front matter có tại `archetypes/posts.md`. Không đưa mẫu trống lên website.

## 4. Một lệnh xuất bản

**Chỉ viết/xem trước:** giữ `draft: true`, chạy:

```powershell
npm run article:check -- content/posts/YYYY-MM-DD-slug.md
```

Nếu người dùng yêu cầu **đăng hoặc cập nhật lên website**, đặt `draft: false` rồi:

```powershell
npm run article:publish -- content/posts/YYYY-MM-DD-slug.md
```

Lệnh tự xác thực bài, kiểm tra phạm vi thay đổi, build, chạy toàn bộ test, xác nhận HTML bài tồn tại, commit đúng bài và ảnh, push nhánh, mở PR, đợi CI Verification, merge đúng commit và theo dõi deploy. Chỉ báo bài đã đăng khi deploy xanh và URL truy cập được.

Nếu chủ máy yêu cầu tự duyệt PR trước, thêm `--pr-only`. Không merge khi chỉ được yêu cầu viết/xem trước. Không push thẳng main và không dùng quyền admin để bỏ qua quy tắc.

Sau khi hoàn thành, lần viết tiếp theo bắt đầu bằng bước 1. Không cần giữ nhánh cũ mở trong workspace. Nếu một bước thất bại sau khi commit/push, giữ nhánh/PR nguyên vẹn, báo bước bị chặn, tiếp tục từ PR hoặc deployment hiện có; không xóa commit, reset, ép push hoặc tạo bài trùng.

## 5. Các nhóm nội dung khác

AI quản lý trực tiếp theo bảng sau, dùng nhánh/PR và build/test như bình thường (Publisher chuyên dụng chỉ xử lý một bài và ảnh của bài đó):

| Nội dung | Đường dẫn |
| --- | --- |
| Bài viết | `content/posts/` |
| Ứng dụng | `content/apps/` |
| Dự án | `content/projects/` |
| Kho kiến thức | `content/knowledge/<chủ-đề>/` |
| Lab | `content/lab/` |
| Giới thiệu | `content/about/_index.md` |
| Hồ sơ và liên kết | `data/site/profile.yaml` |
| Cấu hình trang chủ | `data/site/home.yaml` |
| Bình luận | `data/site/giscus.yaml` |
| Danh sách repo công khai | `data/github/config.yaml` |

Ứng dụng có thể phân phối file qua GitHub Releases; dùng `github_repo` cho repository công khai, hoặc `download_url` cho liên kết trực tiếp thực tế. Chỉ cập nhật phiên bản, license, yêu cầu hệ thống và SHA-256 đã xác minh. Không tạo số liệu tải hoặc tiến độ giả. Dùng các archetype hiện có cho nội dung mới.

## 6. Prompt hằng ngày

> Nghiên cứu chủ đề [chủ đề], viết bài tiếng Việt và đăng lên Ple. Tuân thủ AGENTS.md và docs/AI_PUBLISHER.md. Kiểm chứng nguồn, tránh trùng lặp và dùng quy trình Publisher. Chỉ báo đã đăng khi CI và deploy thành công; nếu gặp lỗi, giữ nguyên công việc và báo chính xác bước bị chặn.

