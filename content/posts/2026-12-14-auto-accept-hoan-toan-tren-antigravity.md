---
title: "Auto Accept hoàn toàn trên Google Antigravity: Cấu hình chuẩn từ App 2.0, IDE đến CLI"
slug: "auto-accept-hoan-toan-tren-antigravity"
description: "Hướng dẫn chi tiết cách thiết lập Auto Accept hoàn toàn trên Google Antigravity dựa trên bộ cài đặt thực tế gồm Antigravity App 2.0 (chế độ Turbo), Antigravity IDE với extension AG Auto Click & Scroll và Antigravity CLI (agy)."
date: 2026-12-14T22:50:00+07:00
lastmod: 2026-12-14T22:50:00+07:00
draft: false
featured: false
categories:
  - Hướng dẫn
  - Kỹ thuật
tags:
  - antigravity
  - auto-accept
  - ai-agent
  - ag-auto-click-scroll
  - huong-dan
showComments: true
aliases:
  - /bai-viet/auto-accept-hoan-toan-tren-antigravity/
---

Khi giao cho AI agent xử lý một tác vụ nhiều bước — từ đọc mã nguồn, sửa hàng loạt file cho tới chạy build và kiểm thử — điểm gây đứt mạch lớn nhất là cứ vài giây lại hiện một hộp thoại chờ xác nhận (`Run`, `Allow`, `Submit`, `Accept all`). Nếu rời bàn làm việc để agent tự chạy, bạn quay lại và thấy tiến trình vẫn đứng yên chỉ vì thiếu một cú click.

Để giải quyết triệt để vấn đề này mà không cấu hình chồng chéo, bài viết dưới đây tổng hợp cách bật **Auto Accept hoàn toàn** dựa trên chính bộ công cụ đang chạy thực tế trên máy Windows: **Antigravity App 2.0**, **Antigravity IDE** kết hợp extension **AG Auto Click & Scroll**, và **Antigravity CLI (`agy`)**.

| Môi trường đang cài | Phiên bản tham chiếu | Cách bật Auto Accept hoàn toàn | Nơi lưu cấu hình chính |
| :--- | :--- | :--- | :--- |
| **Antigravity App 2.0** | `v2.40.0` | Chọn preset **Turbo** (chạy mọi lệnh, tắt sandbox, mở quyền filesystem/MCP/Web) | `~/.gemini/config/config.json` |
| **Antigravity IDE** | `v2.8.0` (VS Code `1.107.0`) | Cài extension **AG Auto Click & Scroll** (`zixfel.ag-auto-click-scroll` `v10.6.3`) bật **Submit** + **Accept all** | `%APPDATA%\Antigravity IDE\User\settings.json` |
| **Antigravity CLI (`agy`)** | CLI hiện hành | Chạy kèm `--dangerously-skip-permissions` hoặc đặt `"toolPermission": "always-proceed"` | `~/.gemini/antigravity-cli/settings.json` |

---

## 1. Hiểu đúng 3 mức quyền của Antigravity (`Request Review`, `Auto`, `Turbo`)

Trước khi mở toàn bộ quyền tự động, bạn cần phân biệt rõ cách bộ máy phân quyền hợp nhất của Google Antigravity đánh giá từng hành động của agent:

| Preset | Terminal Sandbox | Lệnh Terminal | Truy cập File | MCP & Web |
| :--- | :--- | :--- | :--- | :--- |
| **Request Review** *(mặc định)* | Bật khi hệ thống hỗ trợ | Tự chạy trong sandbox; hỏi lại khi ra ngoài sandbox *(hỏi mọi lệnh nếu không có sandbox)* | Workspace + thư mục tạm *(chỉ workspace nếu không có sandbox)* | Hỏi xác nhận |
| **Auto** | Bật | Tự chạy trong sandbox; tự đánh giá lệnh ngoài sandbox *(an toàn thì chạy, rủi ro thì hỏi)* | Workspace, thư mục tạm, repo có VCS an toàn và thêm mới không ghi đè | Hỏi xác nhận |
| **Turbo** | Tắt | Tự chạy toàn bộ, không giới hạn | Toàn bộ hệ thống tệp | Tự cho phép |

> **Lưu ý về phiên bản và tài khoản:** Từ bản `v2.39.0+`, hai tùy chọn cũ là **Default** và **Request Review** được gộp chung thành **Request Review**. Với tài khoản doanh nghiệp (Business/Enterprise), giao diện vẫn giữ tên thiết lập cũ gồm **Require Review**, **Proceed in Sandbox**, **Always Proceed** ở mục *Terminal command auto execution* kèm tùy chọn bật riêng quyền truy cập file ngoài workspace.

Như vậy, **Turbo** (hoặc **Always Proceed** ở giao diện cũ) mới là chế độ **"auto accept hoàn toàn"** gốc của Antigravity. Tuy nhiên, hệ thống vẫn giữ một vài rào chắn cố ý: chẳng hạn khi browser subagent thực hiện tải tệp lên web (**file upload**), thao tác này vẫn hỏi xác nhận một lần ngay cả trong chế độ **Turbo**; còn trong **Antigravity IDE**, các nút duyệt nhóm thay đổi file (**Accept all**) hoặc một số hộp thoại **Submit** bên trong iframe vẫn cần tới extension hỗ trợ như **AG Auto Click & Scroll**.

---

## 2. Thiết lập Auto Accept hoàn toàn trên Antigravity App 2.0 (`v2.40.0`)

Trên Antigravity App 2.0, bạn có thể kích hoạt chế độ **Turbo** trực tiếp qua giao diện hoặc chỉnh thẳng tệp cấu hình JSON.

### Cách 1: Cấu hình qua giao diện Settings (3 phạm vi)

1. **Áp dụng cho toàn bộ máy (Global):**
   Mở **Settings** → **General** → **Global Permissions** → **Permission Preset** (hoặc **Permissions** → **This Computer** nếu bạn có bật Remote Agents) và chọn **Turbo**.
2. **Áp dụng riêng từng dự án (Per-project):**
   Vào **Settings** → **Projects**, chọn dự án mục tiêu và đổi từ **Inherit Global** sang **Turbo** (hoặc giữ **Auto** cho các repo nhạy cảm).
3. **Chuyển nhanh ngay trong khung chat (`v2.23.0+`):**
   Nhấn vào bộ chọn quyền (**permissions picker**) nằm ngay trên ô nhập tin nhắn để chuyển sang **Turbo** cho riêng cuộc hội thoại đang chạy mà không làm thay đổi thiết lập mặc định của hệ thống. Khi muốn quay lại mặc định, chỉ cần chọn lại mục có nhãn **From settings**.

### Cách 2: Cấu hình trực tiếp trong `~/.gemini/config/config.json`

Nếu muốn đồng bộ nhanh hoặc kiểm tra cấu hình thực tế trên máy, phần `userSettings` trong tệp `~/.gemini/config/config.json` tương ứng với trạng thái chạy tự động hoàn toàn sẽ có dạng:

```json
{
  "userSettings": {
    "autoExecutionPolicy": "CASCADE_COMMANDS_AUTO_EXECUTION_EAGER",
    "enableTerminalSandbox": false,
    "nonWorkspaceFileAccessPolicy": "AGENT_SETTING_POLICY_ALLOW",
    "permissionPreset": "AGENT_PERMISSION_PRESET_TURBO",
    "globalPermissionGrants": {
      "allow": [
        "execute_url(localhost)"
      ]
    }
  }
}
```

Ý nghĩa các khóa chính:

- **`permissionPreset`: `"AGENT_PERMISSION_PRESET_TURBO"`**: Kích hoạt preset **Turbo** trên toàn bộ hệ thống.
- **`autoExecutionPolicy`: `"CASCADE_COMMANDS_AUTO_EXECUTION_EAGER"`**: Cho phép agent tự chạy lệnh terminal ngay không cần chờ xác nhận thủ công.
- **`enableTerminalSandbox`: `false`**: Tắt lớp sandbox terminal để lệnh không bị chặn mạng hoặc thiếu quyền đọc/ghi ngoài workspace.
- **`nonWorkspaceFileAccessPolicy`: `"AGENT_SETTING_POLICY_ALLOW"`**: Cho phép agent đọc và chỉnh sửa tệp nằm ngoài thư mục project đang mở.
- **`globalPermissionGrants.allow`**: Khai báo sẵn quyền mở trang local (`execute_url(localhost)`) cho browser subagent khi kiểm thử web cục bộ.

> **Khuyến nghị thao tác:** Hãy đóng hoàn toàn Antigravity App trước khi sửa tay tệp `config.json` để tránh ứng dụng ghi đè lại cấu hình cũ đang giữ trong bộ nhớ.

---

## 3. Cài đặt & cấu hình `AG Auto Click & Scroll` (`v10.6.3`) trên Antigravity IDE (`v2.8.0`)

Nếu bạn làm việc chính trong **Antigravity IDE** (hiện ở phiên bản `v2.8.0`, nền VS Code `1.107.0`), giải pháp thực tế và ổn định nhất để tự động nhấn mọi nút xác nhận lẫn tự nhận file thay đổi là extension **`AG Auto Click & Scroll`** (`zixfel.ag-auto-click-scroll`, phiên bản `v10.6.3`).

### Bước 1: Cài đặt extension

- **Cách trực tiếp:** Mở tab **Extensions** (`Ctrl + Shift + X`), tìm `AG Auto Click & Scroll` của tác giả `zixfel` và bấm **Install**.
- **Cách cài từ file `.vsix`:** Tải gói `ag-auto-click-scroll-10.6.3.vsix` từ kho mã nguồn trên GitHub (`zixfelw/ag-auto-click-scroll`), nhấn `Ctrl + Shift + P` → chọn **`Extensions: Install from VSIX...`** rồi trỏ tới file vừa tải.

### Bước 2: Nạp runtime và hiểu cơ chế chạy trên Antigravity IDE `2.6+`

Sau khi cài hoặc cập nhật extension, nhấn `Ctrl + Shift + P` và chạy **`Developer: Reload Window`**.

Từ Antigravity IDE `2.6` trở lên (bao gồm `2.8.0`), giao diện Agent được nhúng trong một cross-origin iframe nên cách quét DOM thông thường không chạm tới được nút bấm bên trong. Bản `v10.6.3` xử lý điểm này bằng cách kết nối qua RPC client nội bộ của extension tích hợp sẵn `google.google-antigravity` để:

- Tự động duyệt **Submit** theo tùy chọn *Yes, allow this time* cho yêu cầu cấp quyền, kể cả khi bạn đang mở một cuộc hội thoại thuộc workspace khác (*"This conversation is in a different workspace"*).
- Tự động bấm **Accept all** cho nhóm thay đổi file đang chờ từ Agent (tính năng này mặc định **OFF**, bạn cần chủ động bật nếu muốn auto accept hoàn toàn).

Nếu vừa cập nhật Antigravity IDE khiến `workbench.html` bị ghi đè làm mất phần auto-click/auto-scroll ở lớp giao diện ngoài, bạn chỉ cần chạy `Ctrl + Shift + P` → **`AG Auto: Enable (Inject Script)`**, sau đó chạy **`Developer: Reload Window`**.

### Bước 3: Cấu hình chuẩn trong `settings.json`

Bạn có thể mở bảng điều khiển bằng `Ctrl + Shift + P` → **`AG Auto: Open Settings`** rồi bật công tắc chính **Auto Accept**, **Submit** và **Accept all** (từ bản `10.6.3`, mọi công tắc áp dụng tức thì mà không cần bấm Save & Apply).

Hoặc cấu hình trực tiếp trong `%APPDATA%\Antigravity IDE\User\settings.json` đúng theo bộ thông số đang dùng ổn định trên máy:

```json
{
  "ag-auto.clickPatterns": [
    "Allow",
    "Always Allow",
    "Run",
    "Submit",
    "Keep Waiting",
    "Accept",
    "Retry",
    "Allow Once",
    "Allow This Con",
    "Allow in Workspace",
    "Accept all"
  ],
  "ag-auto.clickIntervalMs": 1000,
  "ag-auto.scrollPauseMs": 7000,
  "ag-auto.scrollIntervalMs": 500,
  "ag-auto.language": "vi"
}
```

Trong đó:

- **`ag-auto.clickPatterns`**: Danh sách đầy đủ các nhãn nút được phép tự động bấm — bao phủ từ `Run`, `Allow`, `Always Allow`, `Allow Once`, `Allow This Con`, `Allow in Workspace`, `Keep Waiting`, `Retry` cho tới `Submit`, `Accept` và `Accept all`.
- **`ag-auto.clickIntervalMs` (`1000`)**: Chu kỳ quét và bấm nút là `1000 ms` (1 giây). Tăng giá trị này nếu bạn muốn có vài giây nhìn lướt trước khi extension xác nhận.
- **`ag-auto.scrollPauseMs` (`7000`) & `ag-auto.scrollIntervalMs` (`500`)**: Tự động cuộn theo tiến trình chat mỗi `500 ms`, nhưng tạm dừng `7000 ms` ngay khi bạn tự cuộn chuột thủ công để đọc lại đoạn code phía trên.
- **`ag-auto.language` (`"vi"`)**: Hiển thị bảng Settings của extension bằng tiếng Việt.

### Bước 4 (Tùy chọn): Tích hợp `AG Auto` sang Antigravity Agent 2.0

Nếu trên **Antigravity App 2.0** bạn đã bật chế độ **Turbo** gốc (như cấu hình ở Mục 2), bạn thường **không cần** patch thêm file ứng dụng Electron của Agent 2.0. Tuy nhiên, nếu muốn dùng cơ chế tự động bấm nút của `AG Auto` ngay cả với các cuộc hội thoại chạy nền bên Antigravity Agent 2.0 (hoạt động độc lập ngay cả khi đã đóng IDE), hãy làm theo đúng 3 bước sau:

1. **Đóng hoàn toàn Antigravity Agent 2.0.**
2. Trong Antigravity IDE, nhấn `Ctrl + Shift + P` → chạy **`AG Auto: Sync & Fix Antigravity Agent 2.0 (Kích hoạt / Sửa lỗi)`**.
3. Mở lại Antigravity Agent 2.0, bấm vào mục **AG Auto** ở góc dưới bên phải (hoặc dùng phím tắt `Alt + A`), bật **Tự động bấm** và chọn các nút cần tự xác nhận (`Submit`, `Run`, `Allow`, `Accept`).

> **Cảnh báo bảo trì:** Tính năng tích hợp Agent 2.0 hoạt động bằng cách cập nhật trực tiếp gói tài nguyên Electron (`app.asar`), không phải API extension chính thức. Khi muốn gỡ extension `AG Auto Click & Scroll`, hãy **đóng Antigravity Agent trước** để bộ gỡ cài đặt có thể khôi phục nguyên vẹn tệp ứng dụng ban đầu; tránh xóa thư mục ứng dụng thủ công.

### Bước 5: Kiểm tra trạng thái & chẩn đoán khi gặp lỗi

- **Kiểm tra trong IDE:** Nhấn `Ctrl + Shift + P` → **`AG Auto: Diagnose IDE Auto Submit`**, sau đó mở panel **Output** và chọn kênh **`AG Auto IDE`** để xem trạng thái kết nối của `Submit` và `Accept all`.
- **Kiểm tra tích hợp Agent 2.0:** Chạy **`AG Auto: Diagnose Antigravity Agent 2.0 (Chẩn đoán)`** từ Command Palette.
- **Tắt nhanh khi cần review kỹ:** Tắt công tắc **Accept all** nếu chỉ muốn tự mình duyệt diff file, tắt công tắc chính nếu muốn dừng toàn bộ, hoặc chạy **`AG Auto: Disable (Remove Script)`** để gỡ script đã inject khỏi `workbench.html`.

---

## 4. Thiết lập Auto Accept trên Antigravity CLI (`agy`)

Với công việc hoàn toàn trên terminal thông qua **`agy`**, cấu hình mặc định hiện tại trong tệp `~/.gemini/antigravity-cli/settings.json` đang đặt ở mức **`auto` thông minh**:

```json
{
  "agentMode": "auto",
  "allowNonWorkspaceAccess": true,
  "artifactReviewPolicy": "always-proceed"
}
```

Ở cấu hình này:
- Sửa file trong workspace, đọc file ngoài workspace (`v1.5.14+`), duyệt artifact kế hoạch (`artifactReviewPolicy: "always-proceed"`) và các lệnh terminal trong sandbox đều tự chạy.
- Các lệnh rủi ro hoặc không hoàn tác được khi cần thoát sandbox vẫn sẽ tạm dừng để bạn xác nhận. Trong phiên chạy tương tác, bạn có thể nhấn **`Shift + Tab`** để xoay vòng nhanh giữa các chế độ (`auto`, `accept-edits`, `plan`, `default`) hoặc gõ `/config` để chỉnh trực tiếp.

Nếu bạn muốn **Auto Accept hoàn toàn trên CLI** (bỏ qua cả bước hỏi cho lệnh ngoài sandbox và công cụ web/MCP), có hai cách:

1. **Bật cho riêng một phiên làm việc (khuyên dùng):**
   ```bash
   agy --dangerously-skip-permissions
   ```
2. **Bật cố định trong `~/.gemini/antigravity-cli/settings.json`:**
   ```json
   {
     "agentMode": "auto",
     "toolPermission": "always-proceed",
     "allowNonWorkspaceAccess": true,
     "artifactReviewPolicy": "always-proceed"
   }
   ```
   Khóa `"toolPermission": "always-proceed"` sẽ ghi đè cả chế độ `auto` và cho phép mọi tool thực thi không cần hỏi lại (trừ các quy tắc nằm trong danh sách `deny`).

---

## 5. Lớp bảo vệ bắt buộc khi chạy Auto Accept hoàn toàn

Mở **Turbo** hay `always-proceed` giúp agent chạy liền mạch từ đầu tới cuối, nhưng cũng đồng nghĩa với việc một lệnh xóa nhầm hoặc ghi đè sai chỗ sẽ được thực thi ngay lập tức. Để vừa giữ tốc độ tự động hoàn toàn vừa khóa chặt rủi ro, bạn nên áp dụng ngay 3 lớp bảo vệ dưới đây:

### 1. Tận dụng quy tắc ưu tiên `Deny > Ask > Allow`

Trong Antigravity, các rule cấu hình tay **luôn được đánh giá đè lên preset** theo đúng thứ tự: **`Deny` > `Ask` > `Allow`**. Kể cả khi bật **Turbo** hoặc `always-proceed`, mọi hành động khớp với danh sách `Deny` vẫn bị chặn ngay lập tức, và danh sách `Ask` vẫn buộc dừng chờ xác nhận.

Ví dụ bộ quy tắc `deny` / `ask` nên giữ sẵn trong `~/.gemini/antigravity-cli/settings.json` (hoặc mục Permission Rules trong Antigravity App):

```json
{
  "permissions": {
    "deny": [
      "command(rm -rf)",
      "command(sudo)",
      "read_file(/home/user/.aws)",
      "write_file(/home/user/.ssh)"
    ],
    "ask": [
      "command(git push --force)",
      "mcp(sql/execute_mutation)"
    ]
  }
}
```

### 2. Lưu ý quy tắc đường dẫn và shell trên Windows

- **Chuẩn hóa đường dẫn:** Antigravity tự động chuẩn hóa đường dẫn Windows trước khi so khớp rule bằng cách bỏ ký tự ổ đĩa (ví dụ bỏ `C:`) và chuyển toàn bộ dấu `\` thành `/`. Vì vậy hãy viết rule đường dẫn bằng dấu `/` (ví dụ `/Users/ten_ban/.ssh`).
- **Khớp lệnh trên PowerShell / `pwsh` / Command Prompt:** Từ App `v2.33.0+` và CLI `v1.5.8+`, các shell trên Windows yêu cầu khớp chính xác toàn bộ dòng lệnh thay vì chỉ khớp tiền tố như POSIX shell. Nếu muốn viết rule cho phép hoặc hỏi theo tiền tố lệnh (ví dụ mọi lệnh `git`), hãy dùng cú pháp `regex:` bao trọn toàn dòng:
  ```text
  command(regex:git( .*)?)
  ```

### 3. Thói quen an toàn khi "thả tay" cho Agent

- **Luôn tạo điểm khôi phục Git trước khi chạy:** Thực hiện một commit sạch hoặc làm việc trên nhánh tính năng riêng trước khi chuyển sang **Turbo** / **Accept all**, để khi agent đi chệch hướng bạn chỉ mất một lệnh `git reset` hoặc `git restore`.
- **Dùng giới hạn lượt bấm (Click Limits) trên dự án lạ:** Trong bảng cài đặt của `AG Auto Click & Scroll`, bạn có thể đặt số lượt click tối đa cho từng nút (như `Run` hoặc `Accept all`) theo phiên thay vì để vô hạn.
- **Tắt `Accept all` khi tinh chỉnh giao diện hoặc bảo mật:** Với các thay đổi nhạy cảm về xác thực, cấu hình deploy hay sửa file hệ thống, hãy tắt tạm `Accept all` để tự rà soát diff trước khi chấp nhận.

[Tài liệu Agent Permissions của Google Antigravity](https://antigravity.google/docs/permissions) · [Tài liệu Agent Settings](https://antigravity.google/docs/agent-settings) · [Kho mã nguồn AG Auto Click & Scroll](https://github.com/zixfelw/ag-auto-click-scroll)
