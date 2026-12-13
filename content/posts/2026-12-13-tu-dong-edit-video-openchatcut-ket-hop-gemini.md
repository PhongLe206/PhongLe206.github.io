---
title: "Tự động edit video với OpenChatCut kết hợp Gemini: Quy trình cài đặt và dựng phim từ A–Z"
slug: "tu-dong-edit-video-openchatcut-ket-hop-gemini"
description: "Hướng dẫn chi tiết cách kết hợp OpenChatCut với Gemini (trực tiếp qua API hoặc qua Gemini CLI + MCP) để cắt ghép video, làm phụ đề và chỉnh sửa timeline đa track tự động trên máy cá nhân."
date: 2026-12-13T15:30:00+07:00
lastmod: 2026-12-13T15:30:00+07:00
draft: false
featured: false
categories:
  - Hướng dẫn
  - Kỹ thuật
tags:
  - openchatcut
  - gemini
  - mcp
  - ai-video
  - huong-dan
showComments: true
aliases:
  - /bai-viet/tu-dong-edit-video-openchatcut-ket-hop-gemini/
---

Nếu từng nhờ AI viết lệnh `ffmpeg` để cắt ghép video, hẳn bạn đã gặp cảm giác "đoán mù": mô hình không nhìn thấy bố cục từng track, dễ cắt lệch vài giây, và mỗi lần muốn chỉnh lại phụ đề hay âm lượng đều phải chạy lại cả đoạn script từ đầu.

**OpenChatCut** (`0xsline/OpenChatCut`) giải quyết bài toán này theo hướng khác: đây là trình biên tập video AI **mã nguồn mở (AGPL), chạy cục bộ (local-first)** với timeline nhiều track thực thụ, dùng **Remotion** và **FFmpeg** để dựng hình. Điểm ăn tiền nhất của OpenChatCut là giao tiếp chuẩn **Model Context Protocol (MCP)** và bộ **Agent Skills**, cho phép bạn nối thẳng **Gemini** vào timeline để AI tự đọc project, đề xuất bản cắt nháp, đợi bạn duyệt rồi mới áp dụng và xuất video.

---

## 1. Hiểu đúng 2 cách kết hợp OpenChatCut với Gemini

Trước khi cài đặt, bạn nên chọn đúng mô hình kết nối phù hợp với thói quen làm việc:

| Tiêu chí | Cách 1: Dùng Gemini trực tiếp trong UI OpenChatCut | Cách 2: Kết nối Gemini CLI qua MCP + Agent Skill |
| :--- | :--- | :--- |
| **Cách vận hành** | Khai báo API key Gemini ngay trong OpenChatCut để chat trực tiếp trên giao diện web/desktop | Chạy `@google/gemini-cli` ở terminal, nối vào MCP server cục bộ của OpenChatCut |
| **Ưu điểm** | Gọn nhẹ, không cần cấu hình MCP bên ngoài | Tận dụng ngữ cảnh terminal, kết hợp đọc file/script dự án và điều khiển timeline qua phiên nháp an toàn |
| **Phù hợp với** | Người muốn thao tác nhanh trên một cửa sổ duy nhất | Người quen làm việc với AI agent CLI, cần tự động hóa theo quy trình nhiều bước |

Trong bài viết này, chúng ta sẽ thiết lập **nền tảng OpenChatCut cục bộ** và đi sâu vào **quy trình kết hợp với Gemini CLI qua MCP** (kèm lưu ý cấu hình nếu bạn muốn dùng luôn Gemini trong giao diện OpenChatCut).

---

## 2. Chuẩn bị môi trường

Để chạy OpenChatCut từ mã nguồn ổn định, bạn cần chuẩn bị sẵn trên máy:

- **Node.js `24.x`** và `npm` (đây là phiên bản được dự án khai báo trong `package.json` và `.nvmrc`).
- **Git** để tải mã nguồn (hoặc **Docker Compose v2.24+** nếu muốn chạy trong container; ngoài ra dự án cũng có gói cài đặt Desktop trên trang GitHub Releases).
- **FFmpeg** cài sẵn trong hệ thống (`PATH`) để phục vụ xử lý media và export.
- **Gemini CLI (`@google/gemini-cli`)** đã đăng nhập hoặc có **Gemini API Key** từ Google AI Studio.

---

## 3. Cài đặt và khởi chạy OpenChatCut

### Bước 1: Tải mã nguồn và cài gói phụ thuộc

Mở terminal và thực hiện lần lượt các lệnh sau:

```bash
git clone https://github.com/0xsline/OpenChatCut.git
cd OpenChatCut
npm install
```

> **Mẹo cho máy chỉ dùng CPU (hoặc mạng chậm trên Linux x64):** Lệnh `npm install` mặc định có thể tải thêm thành phần CUDA cho ONNX Runtime nặng vài trăm MB. Nếu không cần chạy tác vụ AI nội bộ bằng CUDA, bạn có thể bỏ qua bước tải này bằng lệnh:
>
> ```bash
> ONNXRUNTIME_NODE_INSTALL=skip npm install
> ```

### Bước 2: Cấu hình biến môi trường (`.env.local`)

Sao chép tệp mẫu để tạo cấu hình riêng cho máy bạn:

```bash
cp .env.example .env.local
```

Một số biến quan trọng trong `.env.local` bạn nên kiểm tra trước khi chạy:

- **`AGENT_IMPORT_ROOTS`**: Danh sách các thư mục gốc (ngăn cách bằng dấu phẩy) mà AI Agent được phép đọc để import media vào project, ví dụ:
  ```env
  AGENT_IMPORT_ROOTS=D:\Videos\Raw,D:\Assets\B-Roll
  ```
  Việc giới hạn thư mục giúp agent không quét nhầm các tệp ngoài phạm vi dự án.
- **`OPENCHATCUT_MCP_TOKEN`**: Token xác thực Bearer cho endpoint MCP bên ngoài. Nếu bỏ trống, OpenChatCut sẽ tự sinh một token và lưu trong thư mục dữ liệu cục bộ; nếu muốn cố định token để gán vào cấu hình Gemini CLI, bạn có thể đặt sẵn một chuỗi ngẫu nhiên mạnh tại đây.
- **API Key cho AI tích hợp trong UI**: Nếu muốn dùng thêm khung chat Gemini trực tiếp trong giao diện OpenChatCut, bạn có thể điền key trong phần **Settings** của ứng dụng hoặc khai báo biến môi trường tương ứng (như `GOOGLE_GENERATIVE_AI_API_KEY`) trong `.env.local`.

### Bước 3: Khởi động ứng dụng

Chạy server phát triển cục bộ:

```bash
npm run dev
```

Mở trình duyệt tại **`http://localhost:5199`**. Khi giao diện OpenChatCut hiển thị, máy chủ MCP bên ngoài cũng đồng thời lắng nghe tại địa chỉ **`http://localhost:5199/api/external-mcp/mcp`**.

*(Nếu bạn dùng Docker thay cho chạy trực tiếp từ Node.js, chỉ cần chạy `docker compose up -d --build` trong thư mục dự án và truy cập cùng địa chỉ `http://localhost:5199`.)*

---

## 4. Kết nối Gemini CLI với OpenChatCut qua MCP

### Bước 1: Đăng ký MCP server vào Gemini CLI

Khi OpenChatCut đang chạy tại cổng `5199`, bạn mở một cửa sổ terminal mới và chạy lệnh sau để thêm MCP server theo chuẩn Streamable HTTP:

```bash
gemini mcp add --transport http openchatcut http://localhost:5199/api/external-mcp/mcp
```

Nếu muốn chỉnh sửa trực tiếp tệp cấu hình `~/.gemini/settings.json` (hoặc `.gemini/settings.json` trong thư mục dự án), cấu trúc tương ứng sẽ dùng khóa **`httpUrl`**:

```json
{
  "mcpServers": {
    "openchatcut": {
      "httpUrl": "http://localhost:5199/api/external-mcp/mcp"
    }
  }
}
```

> **Lưu ý quan trọng về khóa cấu hình trong Gemini CLI:** Gemini CLI phân biệt rõ **`httpUrl`** (dùng cho Streamable HTTP — đúng với endpoint của OpenChatCut) và **`url`** (chỉ dùng cho SSE). Nếu bạn chép nhầm cấu hình từ công cụ khác dùng `"url"`, kết nối MCP sẽ báo lỗi.
>
> Trường hợp bạn đặt `OPENCHATCUT_MCP_TOKEN` trong `.env.local`, hãy bổ sung thêm header `Authorization: Bearer <token_cua_ban>` trong phần cấu hình server tương ứng.

Sau khi lưu, khởi động `gemini` và gõ `/mcp list` để xác nhận server `openchatcut` đã ở trạng thái sẵn sàng.

### Bước 2: Nạp Agent Skill của OpenChatCut

MCP chỉ cung cấp "tay chân" (các tool thao tác timeline), còn **Skill** (`skills/openchatcut/SKILL.md` trong repo `0xsline/OpenChatCut`) sẽ hướng dẫn Gemini **cách sử dụng đúng quy trình**: biết phải mở phiên nháp trước, giữ `editSessionId` xuyên suốt, xử lý khôi phục phiên và tránh lỗi schema.

Bạn có thể cài skill này bằng lệnh:

```bash
npx skills add 0xsline/OpenChatCut
```

Hoặc trỏ trực tiếp cho Gemini đọc tệp `skills/openchatcut/SKILL.md` trong thư mục `OpenChatCut` mà bạn vừa clone trước khi bắt đầu phiên làm việc.

---

## 5. Quy trình edit video tự động từng bước (Draft → Review → Render)

Đây là quy trình chuẩn giúp AI làm việc nhanh nhưng bạn vẫn giữ toàn quyền kiểm soát bản dựng cuối cùng:

### Bước 1: Tạo project và đưa nguyên liệu vào OpenChatCut

1. Truy cập `http://localhost:5199`, tạo một project mới (ví dụ: `Review-Thiet-Bi-Tap-01`).
2. Import video quay thô (A-roll), các đoạn B-roll, nhạc nền hoặc logo vào thư viện media của project (hoặc để trong thư mục đã khai báo ở `AGENT_IMPORT_ROOTS` để agent tự nạp).
3. Nếu video có lời thoại, chạy tạo transcript trong OpenChatCut để Gemini có dữ liệu mốc thời gian chính xác theo từng câu nói.

### Bước 2: Viết prompt giao việc rõ ràng cho Gemini

Trong terminal đang chạy `gemini`, hãy mô tả rõ **đầu vào, mục tiêu thời lượng, bố cục khung hình, quy tắc cắt và chế độ duyệt**. Ví dụ:

```text
Hãy mở project "Review-Thiet-Bi-Tap-01" trong OpenChatCut bằng phiên nháp chế độ manual.
Thực hiện giúp mình các việc sau:
1. Đọc transcript của video chính, lọc bỏ các đoạn ngập ngừng, lặp từ và khoảng lặng dài hơn 0.8 giây.
2. Dựng một bản cắt dọc 9:16 dài khoảng 55–60 giây tập trung vào 3 ý chính: mở đầu gây chú ý, phần test thực tế và kết luận.
3. Thêm phụ đề tiếng Việt dễ đọc ở 1/3 dưới khung hình, tránh đè lên vùng hiển thị sản phẩm.
4. Chèn các clip B-roll liên quan từ thư mục media lên track video phụ tại những đoạn mình chỉ nói mô tả.
5. Sau khi hoàn tất bản nháp, gửi review để mình kiểm tra lại trên timeline trước khi áp dụng.
```

### Bước 3: Cơ chế xử lý ngầm an toàn của OpenChatCut

Khi nhận yêu cầu, Gemini không sửa thẳng lên timeline đang mở mà đi qua vòng đời phiên chỉnh sửa có kiểm soát:

1. **Mở phiên nháp (`begin_edit_session`):** Gemini tạo một phiên làm việc cô lập và nhận về một `editSessionId`. Mọi thao tác đọc/sửa sau đó đều phải đính kèm ID này.
2. **Thao tác đa track trên bản nháp:** Agent kiểm tra thông số clip, mốc transcript, cắt tỉa clip trên video track, chèn track phụ đề, cân chỉnh vị trí B-roll và hiệu ứng chuyển cảnh. Toàn bộ thay đổi nằm trong vùng nháp nên không làm hỏng bản gốc nếu giữa chừng bị ngắt mạng hoặc hết quota.
3. **Gửi duyệt (`review_edit_session`):** Khi xong việc, Gemini gọi `review_edit_session`.
   - Ở chế độ **`manual`** (khuyên dùng): Bản nháp được đẩy sang cửa sổ OpenChatCut để bạn xem preview trực tiếp, đối chiếu từng đoạn cắt rồi bấm **Approve** (Chấp nhận) hoặc từ chối.
   - Ở chế độ **`auto`**: Thay đổi được áp dụng thẳng lên timeline ngay sau khi kết thúc phiên.

### Bước 4: Tinh chỉnh thủ công và Render (Xuất video)

Sau khi duyệt bản nháp từ Gemini:

1. Nghe và xem lướt toàn bộ timeline trên trình duyệt tại `http://localhost:5199`, kéo chỉnh tay vài khung hình nếu cần cảm giác nhịp dựng mượt hơn.
2. Xuất video trực tiếp từ nút Export trên giao diện, hoặc dùng CLI đi kèm của OpenChatCut để render không cần mở UI:

```bash
occ render --out output-final.mp4
```

OpenChatCut sử dụng **Remotion** kết hợp **FFmpeg** để render chuẩn từng frame, hỗ trợ các mức phân giải từ 480p đến 4K và tự động ưu tiên mã hóa phần cứng (như **NVENC** trên Windows hoặc **VideoToolbox** trên macOS). Nếu gặp lỗi trình điều khiển GPU khi xuất file nặng, bạn có thể thêm cấu hình sau vào `.env.local` để chuyển về mã hóa phần mềm ổn định hơn:

```env
OPENCHATCUT_DISABLE_HARDWARE_ENCODING=1
```

---

## 6. Kinh nghiệm thực chiến để Gemini edit chuẩn hơn

- **Luôn dùng chế độ `manual` cho dự án quan trọng:** Hãy coi Gemini như một người dựng thô (rough-cut editor) cực nhanh. Việc giữ bước `review_edit_session` giúp bạn kiểm tra lại trước khi thay đổi đè lên timeline chính.
- **Chia nhỏ yêu cầu theo giai đoạn:** Thay vì bắt Gemini vừa lọc thoại, vừa làm hiệu ứng, vừa chỉnh màu trong một lượt, hãy chia làm 2–3 lượt: *(1) Dựng khung nội dung theo transcript → (2) Chèn B-roll & cân âm thanh → (3) Tạo phụ đề & hiệu ứng chữ*. Kết quả sẽ chính xác hơn và dễ sửa từng phần.
- **Bảo vệ file và khóa bí mật:** Không đưa `.env.local` chứa `OPENCHATCUT_MCP_TOKEN` hoặc API key lên Git. Luôn khai báo `AGENT_IMPORT_ROOTS` trỏ đúng vào thư mục media của dự án.
- **Giữ OpenChatCut đang mở project mục tiêu:** Một số thao tác timeline yêu cầu project tương ứng đang được nạp trong phiên chạy OpenChatCut, vì vậy hãy mở sẵn `http://localhost:5199` trước khi gọi Gemini CLI.

[Kho mã nguồn OpenChatCut trên GitHub](https://github.com/0xsline/OpenChatCut) · [Tài liệu Gemini CLI](https://geminicli.com/)
