---
title: "Giới thiệu và so sánh OpenClaw với Hermes Agent: Hai đại diện AI Agent tự lưu trữ nổi bật"
slug: "so-sanh-openclaw-va-hermes-agent"
date: 2026-12-24T20:00:00+07:00
lastmod: 2026-12-24T20:00:00+07:00
draft: false
featured: false
description: "Phân tích chi tiết và so sánh OpenClaw với Hermes Agent (Nous Research): kiến trúc, cơ chế bộ nhớ, hệ sinh thái kỹ năng, bảo mật, cài đặt cơ bản và cách chọn nền tảng phù hợp."
tags:
  - "openclaw"
  - "hermes-agent"
  - "ai-agent"
  - "so-sanh"
  - "ma-nguon-mo"
---

Năm 2026 chứng kiến làn sóng chuyển dịch rõ rệt từ các khung chat AI trả lời theo lượt sang thế hệ **AI Agent cá nhân tự lưu trữ (self-hosted)** có thể chạy nền 24/7 trên máy cá nhân hoặc VPS, kết nối thẳng vào ứng dụng nhắn tin và tự thao tác công cụ. Trong nhóm mã nguồn mở, **OpenClaw** và **Hermes Agent** (của Nous Research — tên chính thức viết đúng là *Hermes Agent*) là hai cái tên nổi bật nhất hiện nay.

Cả hai đều phát hành theo giấy phép **MIT**, không khóa vào một nhà cung cấp mô hình duy nhất (model-agnostic) và có thể thay thế hoàn toàn vai trò "trợ lý đa kênh" chạy liên tục. Tuy nhiên, triết lý thiết kế của chúng lại rẽ theo hai hướng rất khác nhau: **OpenClaw** ưu tiên một *Gateway đa kênh* rộng lớn cùng kho kỹ năng cộng đồng đồ sộ, trong khi **Hermes Agent** tập trung vào *vòng lặp tự học khép kín* để tác tử tự tích lũy kỹ năng qua từng lần làm việc.

---

## 1. Tổng quan về OpenClaw

### Nguồn gốc và mô hình quản trị

**OpenClaw** khởi nguồn vào cuối tháng **11/2025** dưới dạng dự án cuối tuần của lập trình viên người Áo **Peter Steinberger** (nhà sáng lập PSPDFKit), với tên gọi ban đầu là **Clawdbot**. Sau khi bùng nổ mạnh vào tháng 1/2026:

- **27/01/2026:** Đổi tên tạm thời sang **Moltbot** sau yêu cầu về nhãn hiệu từ phía Anthropic.
- **30/01/2026:** Chốt tên chính thức **OpenClaw**.
- **Giữa tháng 2/2026:** Peter Steinberger gia nhập OpenAI, còn mã nguồn OpenClaw được chuyển giao cho tổ chức phi lợi nhuận độc lập **OpenClaw Foundation** để duy trì tính trung lập dưới giấy phép **MIT**.

### Kiến trúc Hub-and-Spoke quanh Gateway

OpenClaw được viết bằng **TypeScript / Node.js**, xoay quanh một tiến trình nền dài hạn duy nhất gọi là **Gateway** (mô hình Hub-and-Spoke):

- **Control plane cục bộ:** Gateway mặc định lắng nghe trên địa chỉ loopback `127.0.0.1:18789` (WebSocket/HTTP), điều phối mọi phiên làm việc, nhịp kiểm tra nền (heartbeats), lịch tác vụ (cron), sub-agent và giao diện quản trị web cục bộ (`openclaw dashboard`).
- **Tách bạch phiên hội thoại:** Tin nhắn riêng (DM), nhóm chat, tác vụ nền và các thiết bị/node kết nối vào đều được phân luồng rõ ràng để tránh lẫn ngữ cảnh.
- **Không khóa mô hình (BYOK):** Cho phép kết nối API của Claude, GPT, Gemini hoặc mô hình cục bộ qua Ollama tùy mức độ phức tạp của từng tác vụ.
- **Yêu cầu runtime Node.js:** Hỗ trợ **Node 24.x LTS** (từ `24.16.0+`, khuyến nghị `24.24.0+`) hoặc **Node 26.x** (từ `26.1.0+`, khuyến nghị `26.15.1+`). Script cài đặt tự động sẽ tự thiết lập phiên bản Node tương thích nếu máy chưa có sẵn.

### Bộ nhớ minh bạch dạng tệp Markdown

OpenClaw theo đuổi triết lý *"không có trạng thái ẩn"*. Mọi thứ tác tử ghi nhớ đều nằm trong các tệp văn bản thuần trong workspace kết hợp chỉ mục **SQLite** (**Memory Core**):

- `SOUL.md`: Định nghĩa tính cách, nguyên tắc và ranh giới hành xử.
- `AGENTS.md`: Quy tắc vận hành và hướng dẫn cho agent.
- `USER.md`: Thông tin và thói quen của người dùng.
- `MEMORY.md` cùng các tệp ghi chép theo ngày: Lưu trữ ký ức dài hạn có phân tầng độ tin cậy và nguồn gốc.

Nếu thành phần truy xuất bộ nhớ bị chậm hoặc quá thời gian chờ, OpenClaw được thiết kế để giảm cấp nhẹ chất lượng gợi nhớ thay vì làm hỏng lượt trả lời.

### Kênh nhắn tin và hệ sinh thái ClawHub

- **20+ kênh nhắn tin tích hợp sẵn:** WhatsApp, Telegram, Discord, Slack, Signal, iMessage/BlueBubbles, Microsoft Teams và nhiều nền tảng khác.
- **ClawHub và MCP:** Ngoài việc hỗ trợ chuẩn **Model Context Protocol (MCP)**, OpenClaw sở hữu kho kỹ năng cộng đồng **ClawHub** có thể tìm và cài trực tiếp qua CLI (`openclaw skills search`, `openclaw skills install`).

### Cài đặt và lệnh cơ bản

Trên **Linux / macOS / WSL2**:

```bash
curl -fsSL https://openclaw.ai/install.sh | bash
```

Trên **Windows (PowerShell)**:

```powershell
iwr -useb https://openclaw.ai/install.ps1 | iex
```

Hoặc cài thủ công qua `npm` nếu bạn tự quản lý Node.js:

```bash
npm install -g openclaw@latest --allow-scripts=openclaw
```

Các lệnh khởi tạo và vận hành thường dùng:

```bash
openclaw onboard          # Trình hướng dẫn cấu hình mô hình & dịch vụ nền
openclaw gateway start    # Khởi động Gateway cục bộ
openclaw gateway status   # Kiểm tra trạng thái các kênh và runtime
openclaw dashboard        # Mở giao diện Control UI cục bộ
```

---

## 2. Tổng quan về Hermes Agent

### Nguồn gốc và định hướng

**Hermes Agent** là framework AI Agent cá nhân mã nguồn mở do **Nous Research** phát triển dưới giấy phép **MIT**. Dự án chính thức mở mã nguồn vào ngày **25/02/2026** và phát hành bản ổn định **Hermes Agent 1.0.0** vào ngày **08/12/2026**.

Thay vì đặt trọng tâm vào vai trò tổng đài định tuyến tin nhắn quy mô lớn, Hermes Agent được xây như một **runtime tự trị có khả năng tự cải thiện** — càng sử dụng lâu càng quen cách làm việc của bạn.

### Kiến trúc Lean Core + Plugin

- **Viết chủ yếu bằng Python (3.11+):** Cài đặt bằng script không đòi quyền `root`/`sudo`, tự động dùng `uv` để dựng môi trường cô lập.
- **Chạy đa nền tảng:** Hỗ trợ Linux, macOS, Windows (WSL2; kèm ứng dụng Desktop chính thức), Android (qua Termux) và VPS chi phí thấp (khoảng 5 USD/tháng).
- **Lõi gọn nhẹ + Plugin:** Core chỉ giữ vòng lặp tác tử, bộ nhớ, kỹ năng và điều phối công cụ; các tích hợp bên ngoài tách thành plugin độc lập.
- **Hỗ trợ mô hình linh hoạt:** Kết nối **Nous Portal**, OpenRouter, Anthropic, OpenAI, Gemini hoặc chạy mô hình nội bộ qua Ollama / `llama.cpp`.
- **Nhiều backend thực thi (execution backends):** Có thể chạy trực tiếp cục bộ (**local**) hoặc đẩy môi trường thực thi sang **Docker**, **SSH**, **Daytona**, **Modal** hay **Singularity**.

### Vòng lặp tự học khép kín và kỹ năng quy trình

Điểm tạo nên bản sắc riêng của Hermes Agent là **closed learning loop**:

- Sau khi giải quyết xong một tác vụ phức tạp, Hermes có thể tự đúc kết và viết ra các **Skill Documents** tái sử dụng được theo chuẩn mở `agentskills.io`.
- Ở những lần chạy sau, tác tử tự tìm lại kỹ năng phù hợp, áp dụng và tiếp tục tinh chỉnh nội dung dựa trên phản hồi thực tế — tất cả diễn ra mà không cần huấn luyện lại trọng số của LLM.

### Bộ nhớ đa tầng, ngữ cảnh dự án và `/rollback`

Hermes Agent kết hợp nhiều lớp ngữ cảnh để vừa nhớ dài hạn vừa an toàn khi sửa tệp:

- **Tệp cấu trúc + tìm kiếm toàn văn:** Dùng `MEMORY.md`, `USER.md`, `SOUL.md` đi kèm **SQLite/FTS5** để tìm lại lịch sử xuyên suốt nhiều phiên làm việc.
- **Tự nhận diện quy ước dự án:** Quét sẵn các tệp hướng dẫn như `.hermes.md`, `AGENTS.md`, `CLAUDE.md`, `.cursorrules`.
- **Tham chiếu nhanh bằng `@`:** Đính kèm trực tiếp tệp, thư mục, git diff hoặc URL vào phiên chat khi cần.
- **Điểm khôi phục tự động (`/rollback`):** Chụp nhanh thư mục làm việc trước khi sửa đổi, cho phép quay lui nhanh nếu tác tử thao tác sai.
- **Tự động hóa và mở rộng:** Tích hợp sẵn **40+ công cụ**, ủy quyền cho sub-agent cô lập, lập lịch cron, và nối **MCP server** với bộ lọc allowlist.

### Kênh giao tiếp và hỗ trợ chuyển đổi từ OpenClaw

Hermes cung cấp giao diện CLI/TUI, ứng dụng Desktop, giao diện web và **15–20+ kênh nhắn tin/nền tảng** như Telegram, Discord, Slack, WhatsApp, Signal, **Email**, **Matrix** và **Home Assistant**.

Đặc biệt, Hermes có sẵn đường di trú cho người đang dùng OpenClaw: trình cài đặt `hermes setup` tự phát hiện cấu hình cũ (bao gồm `SOUL.md`, kỹ năng và bộ nhớ), hoặc chạy qua plugin `agent-importers` và lệnh CLI kèm chế độ xem trước:

```bash
hermes claw migrate --dry-run
```

### Cài đặt và lệnh cơ bản

```bash
curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash
```

Các lệnh khởi tạo và sử dụng chính:

```bash
hermes setup              # Cấu hình mô hình & tùy chọn (hoặc hermes setup --portal)
hermes doctor             # Kiểm tra môi trường và tình trạng phụ thuộc
hermes                    # Mở phiên làm việc CLI tương tác
hermes gateway setup      # Thiết lập kết nối các kênh nhắn tin
hermes gateway            # Chạy gateway đa nền tảng
```

---

## 3. Bảng so sánh tổng quan OpenClaw và Hermes Agent

| Tiêu chí | OpenClaw | Hermes Agent |
| :--- | :--- | :--- |
| **Đơn vị phát triển / Giấy phép** | OpenClaw Foundation (phi lợi nhuận) / MIT | Nous Research / MIT |
| **Mốc phát hành** | Khởi nguồn 11/2025; chốt tên OpenClaw 30/01/2026 | Mở mã nguồn 25/02/2026; bản 1.0.0 ngày 08/12/2026 |
| **Nền tảng kỹ thuật** | TypeScript / Node.js (24.x LTS hoặc 26.x) | Python (3.11+, cài bằng `uv`) |
| **Kiến trúc cốt lõi** | Hub-and-Spoke quanh **Gateway** (`127.0.0.1:18789`) | **Lean Core + Plugin** tập trung vào runtime tự trị |
| **Cơ chế bộ nhớ** | Tệp Markdown minh bạch (`SOUL.md`, `AGENTS.md`, `USER.md`, `MEMORY.md`) + chỉ mục SQLite (Memory Core) | Bộ nhớ đa tầng (`MEMORY.md`, `USER.md`, `SOUL.md`) + SQLite/FTS5 + tự quét ngữ cảnh dự án |
| **Kỹ năng & mở rộng** | Kho kỹ năng cộng đồng **ClawHub** + MCP | Vòng lặp **tự tạo/tự tinh chỉnh Skill** (`agentskills.io`) + 40+ tool sẵn + MCP (lọc allowlist) |
| **Kênh & hệ điều hành** | 20+ kênh chat (WhatsApp, Telegram, Discord, Slack, Signal, iMessage/BlueBubbles, Teams...); script cho Linux/macOS/WSL2/Windows PowerShell | 15–20+ kênh (có thêm Email, Matrix, Home Assistant); Linux/macOS/WSL2, Desktop apps, Android (Termux), VPS |
| **Backend cô lập / thực thi** | Docker, Podman, SSH, OpenShell, Crabbox (hỗ trợ mode `non-main`, mount `:ro`) | Local, Docker, SSH, Daytona, Modal, Singularity + checkpoint `/rollback` |
| **Điểm nhấn bảo mật** | Từng có sự cố lớn đầu 2026 (*ClawJacked*, kỹ năng độc hại trên ClawHub); đã siết mạnh origin check, rate-limit, ClawScan và sandbox | Lịch sử CVE công khai sạch hơn; cần chủ động siết quyền ghi (`skills.write_approval`, `memory.write_approval`) để tránh lệch hành vi |

---

## 4. 5 điểm khác biệt cốt lõi cần cân nhắc

### 4.1. Kiến trúc vận hành và hỗ trợ hệ điều hành

**OpenClaw** tỏa sáng khi bạn coi AI Agent như một **hạ tầng giao tiếp trung tâm**: có sẵn installer PowerShell gốc cho Windows, có Control UI rõ ràng để theo dõi Gateway và tách biệt rất tốt phiên DM với phiên nhóm chat. Ngược lại, **Hermes Agent** hợp với người quen hệ sinh thái Python/Linux (dù vẫn có WSL2 và Desktop app) và thích sự linh hoạt của nhiều execution backend — đặc biệt nếu bạn muốn chạy lệnh từ xa trên SSH, Daytona, Modal hoặc Singularity thay vì dồn hết lên máy cá nhân.

### 4.2. Mở rộng năng lực: Kho ClawHub sẵn có hay vòng lặp tự viết kỹ năng

- Với **OpenClaw**, thế mạnh nằm ở **bề rộng hệ sinh thái**: cần tích hợp một dịch vụ hay quy trình phổ biến, khả năng cao bạn tìm thấy kỹ năng sẵn có trên **ClawHub** để cài ngay.
- Với **Hermes Agent**, thế mạnh nằm ở **chiều sâu cá nhân hóa**: những quy trình lặp đi lặp lại mang tính đặc thù riêng của bạn sẽ được tác tử tự đóng gói thành tài liệu kỹ năng (`agentskills.io`) và mài giũa dần qua từng phiên.

### 4.3. Bộ nhớ, ngữ cảnh dự án và khả năng khôi phục

Cả hai đều dùng Markdown + SQLite nên dữ liệu không bị nhốt trong định dạng đóng. Tuy nhiên:

- **OpenClaw** mạnh ở tính dễ kiểm toán (mọi bề mặt ký ức đều đọc/sửa tay được ngay) và khả năng chịu lỗi nhẹ nhàng khi truy xuất ký ức chậm.
- **Hermes Agent** nhỉnh hơn ở trải nghiệm làm việc gắn với thư mục dự án và lập trình: tự nạp `AGENTS.md` / `CLAUDE.md` / `.hermes.md` / `.cursorrules`, gọi ngữ cảnh nhanh bằng `@`, và chụp checkpoint để `/rollback` khi cần quay lui.

### 4.4. Bảo mật và bài học thực tế

Bất kỳ AI Agent nào có quyền chạy shell, đọc tệp và nối kênh chat đều là mục tiêu rủi ro cao. Lịch sử của hai dự án mang lại những bài học rất thực tế:

- **OpenClaw:** Tốc độ phát triển quá nhanh đầu năm 2026 kéo theo hai sự cố được chú ý nhiều. Thứ nhất là **ClawJacked** (liên quan nhóm lỗ hổng như `CVE-2026-25253`), cho phép trang web độc hại mở kết nối WebSocket xuyên nguồn tới `localhost` để dò mật khẩu/ghép thiết bị trái phép. Thứ hai là làn sóng **kỹ năng độc hại trên ClawHub**. Đội ngũ OpenClaw đã vá mạnh bằng kiểm tra origin cho WebSocket, giới hạn tốc độ, yêu cầu phê duyệt ghép thiết bị rõ ràng và hệ thống quét tự động (**ClawScan**) kèm gắn nhãn rủi ro / cách ly gói độc hại.
- **Hermes Agent:** Có lịch sử cảnh báo CVE công khai sạch hơn và sẵn tính năng cô lập sub-agent lẫn `/rollback`. Tuy vậy, không nên xem đó là "mặc định an toàn tuyệt đối": các tùy chọn như `skills.write_approval` và `memory.write_approval` vốn nghiêng về hướng thoáng nếu bạn không chủ động bật cổng duyệt, và khả năng tác tử tự sửa kỹ năng có thể dẫn đến lệch logic hoặc lan truyền prompt injection nếu không đặt rào chắn rõ ràng.

### 4.5. Khả năng chuyển đổi và tránh phụ thuộc nền tảng

Cả hai đều dùng tệp Markdown như `SOUL.md`, `MEMORY.md` hay `USER.md` cùng chuẩn mở **MCP**, giúp việc đọc lại hay di chuyển ngữ cảnh ít đau đớn hơn hẳn so với các trợ lý đám mây đóng. Đặc biệt, nhờ lệnh `hermes claw migrate --dry-run` của Hermes Agent, người dùng OpenClaw có thể thử chuyển dữ liệu sang Hermes để trải nghiệm song song mà không mất công thiết lập lại từ đầu.

---

## 5. Nên chọn OpenClaw hay Hermes Agent?

**Chọn OpenClaw nếu bạn:**

- Muốn gắn trợ lý vào thật nhiều kênh nhắn tin đang dùng hằng ngày (đặc biệt là WhatsApp, Microsoft Teams, iMessage/BlueBubbles).
- Quen làm việc với hệ sinh thái **TypeScript / Node.js** và muốn cài trực tiếp trên Windows qua PowerShell hoặc quản lý tập trung qua Gateway Control UI.
- Ưu tiên tận dụng kho kỹ năng có sẵn từ cộng đồng (**ClawHub**) thay vì để agent tự xây dần.

**Chọn Hermes Agent nếu bạn:**

- Quen hệ sinh thái **Python / Linux / WSL2** hoặc muốn triển khai gọn nhẹ trên một VPS nhỏ (hoặc thậm chí Termux).
- Muốn một tác tử **càng dùng càng hợp thói quen** nhờ vòng lặp tự viết và tinh chỉnh kỹ năng.
- Cần khả năng gắn ngữ cảnh dự án (`@`, tự đọc `AGENTS.md`/`CLAUDE.md`), `/rollback` an toàn và tùy chọn execution backend đa dạng (SSH, Docker, Modal, Daytona, Singularity), hoặc muốn nối sẵn với **Email / Matrix / Home Assistant**.

> **Mẹo chọn nhanh không tốn công:** Dựng thử một trong hai trong môi trường cô lập (Docker hoặc VPS riêng), gắn một API key có **giới hạn ngân sách rõ ràng** và chạy thử các tác vụ thật của bạn trong **3–5 ngày**. Nếu sau vài ngày bạn thấy mình chủ yếu cần điều phối đa kênh ổn định, hãy ở lại với OpenClaw; nếu thấy giá trị lớn nhất nằm ở việc quy trình lặp được agent tự chuẩn hóa dần, Hermes Agent sẽ hợp hơn.

---

## 6. Nguyên tắc an toàn bắt buộc khi tự triển khai

Dù chọn OpenClaw hay Hermes Agent, hãy tuân thủ 5 nguyên tắc cơ bản trước khi giao việc thật:

1. **Không mở thẳng cổng Gateway ra Internet công khai:** Luôn giữ dịch vụ ở loopback (`127.0.0.1:18789` với OpenClaw) và truy cập từ xa qua **Tailscale Serve** hoặc **SSH tunnel**.
2. **Luôn cô lập môi trường thực thi:** Chạy bên trong **Docker / Podman / VPS riêng** thay vì chạy thẳng với quyền người dùng chính trên máy chứa dữ liệu nhạy cảm.
3. **Áp dụng quyền tối thiểu:** Cấp API key giới hạn chi phí, chỉ gắn thư mục làm việc thật sự cần thiết và dùng mount chỉ đọc (`:ro`) ở những nơi agent không cần ghi.
4. **Siết chặt kênh chat nhóm:** Bật allowlist người được phép nhắn DM và giữ chế độ `requireMention: true` trong các nhóm đông người để hạn chế rủi ro prompt injection từ tin nhắn lạ.
5. **Bật bước phê duyệt cho thao tác nhạy cảm:** Giữ xác nhận thủ công trước khi agent chạy lệnh shell nguy hiểm, gửi tin/email ra ngoài, tự ghi đè bộ nhớ hoặc cài kỹ năng từ bên thứ ba (đặc biệt nhớ kiểm tra kỹ báo cáo rủi ro trước khi cài gói từ ClawHub hoặc bật cổng duyệt `skills.write_approval` / `memory.write_approval` trên Hermes).

---

## 7. Tổng kết

**OpenClaw** và **Hermes Agent** không triệt tiêu nhau mà đang định hình hai mô hình tiêu biểu cho AI Agent tự lưu trữ năm 2026: một bên là **trung tâm Gateway đa kênh** với hệ sinh thái kỹ năng cộng đồng trưởng thành nhanh và quản trị minh bạch qua OpenClaw Foundation; bên còn lại là **runtime Python tự học khép kín** gọn nhẹ, giàu công cụ cô lập và dễ gắn vào quy trình kỹ thuật hằng ngày. Nắm rõ điểm mạnh cùng giới hạn bảo mật của từng nền tảng sẽ giúp bạn chọn đúng công cụ mà không biến trợ lý cá nhân thành rủi ro cho hệ thống của chính mình.

---

## Nguồn tham khảo

- Kho mã nguồn chính thức OpenClaw: [github.com/openclaw/openclaw](https://github.com/openclaw/openclaw)
- Tài liệu chính thức OpenClaw: [docs.openclaw.ai](https://docs.openclaw.ai)
- Kho mã nguồn chính thức Hermes Agent: [github.com/NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent)
- Tài liệu chính thức Hermes Agent: [hermes-agent.nousresearch.com](https://hermes-agent.nousresearch.com)
