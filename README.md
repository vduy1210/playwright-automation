# Khung Kịch Bản Tự Động Hóa Kỹ Thuật Số (Advanced Stealth Bot Framework)

Đây là một nền tảng Automation siêu tiến tiến dành riêng cho Node.js, Playwright và Tesseract. Khác với các script cào dữ liệu thông thường, cấu trúc phần mềm được tối ưu để mô phỏng hoàn hảo **"Hành vi Con người"** (Human-like) tích hợp sẵn Trí Tuệ Nhân Tạo (Computer Vision), đồng thời tàng hình trước các hệ thống Anti-bot khắt khe.

---

## 🚀 Tính Năng Sở Hữu 

### 1. Tầng Tàng Hình & Đóng Giả (Stealth Layer & Rotator)
- **Zero-Detection Playwright:** Nhờ sức mạnh của `playwright-extra` và `puppeteer-extra-plugin-stealth`, hệ thống bốc hơi hoàn toàn mọi cờ báo hiệu Robot tự động (`navigator.webdriver`).
- **Fingerprinting Ngẫu Nhiên:** Ở mỗi phiên làm việc mới, Browser tự động trộn và ghép 1 User-Agent (Mac, Win, iOS) với 1 Kích cỡ Màn hình ngẫu nhiên (Viewport) -> Lách hệ thống theo vết vân tay.
- **Smart Proxy Rotator:** Tự động nạp danh sách Proxy (`proxies.txt`) và xoay vòng theo thuật toán Round-Robin siêu mượt. Đổi đường truyền internet tức thời.

### 2. Thuật Toán Human-like Interactions (Mô phỏng "Máu Thịt")
- **Nhập liệu Chập chờn:** Hàm `humanType` gõ văn bản có độ trễ dao động (50ms - 150ms) mô phỏng tốc độ gõ tay, thi thoảng chững lại 200-500ms y hệt người đang suy nghĩ.
- **Quỹ Đạo Chuột Bézier:** Hàm `clickHumanLike` thay vì teleport con chuột, sẽ vẽ ra một đường cong lượn uốn khúc qua các Control Point (Cubic Bezier curve), bay lơ lửng và nhấp vào mục tiêu bằng tốc độ xê dịch.

### 3. Hệ Thống Computer Vision & OCR Đột Phá
- **Native AI Cache (0s Warm-Up):** Không lấy model qua CDN. Tesseract.js load tập lệnh ngôn ngữ thẳng từ ổ cứng `/data/tesseract-data/`.
- **In-Memory Image Processing:** `Jimp` đọc ảnh thô, vắt kiệt để biến thành ảnh Trắng Đen (Grayscale), tăng độ tương phản cực đại để làm sắc nét kí tự... Tất cả diễn ra trên RAM Buffer cục bộ dưới 0.1s thay vì phải lưu file ổ cứng rườm rà.
- **Dump Failures (Auto-Retrain):** Khả năng học hỏi. Khi giải OCR không ra chữ hoặc sai phạm, bộ máy tự chụp lại bức ảnh bị lỗi, ném xuống ổ đĩa `/data/failed_ocr/`. Nguồn liệu này phục vụ cho việc nén AI cao cấp hơn về sau.

### 4. Quản Lý Phiên & Bám Sát Mạch Lỗi
- **Save/Load Session (Cookie Ngầm):** Tái sử dụng phiên đăng nhập trước đó (Context Lưu Trữ) thay vì đăng nhập hùng hục hàng chục lần làm lộ tẩy.
- **Smart Retry & Report:** Bot có khả năng tính toán độ trễ, click vào nút "Báo cáo Lỗi OCR" cho Server thay vì im lặng để gia tăng độ chân thực (Trust factor) cho Account.

### 5. Lên Lịch Đồng Hồ Sinh Học (Scheduler Sống)
- Gọi ngầm `node-cron` thiết lập các vòng lặp hoạt động-ngừng nghỉ y chang nhịp điệu dân văn phòng (Nghỉ trưa, nghỉ giữa giờ) -> Né thuật toán phân tích Big Data.

### 6. Terminal Dashboard (Bộ Chỉ Huy Không Gian Mạng)
- Phóng ra màn hình điều khiển TTY Terminal 4 ô giao diện đậm chất Hacker (Dùng thư viện `blessed`). Không cần xài Browser hay Web React mà vẫn vẽ được:
  - **Biểu đồ Line Chart:** Đo đạc phân tích tốc độ phản hồi Server (Latency Ms).
  - **LCD Gauges:** LED Xanh Đỏ hiển thị đồng hồ "Đếm xác" Captcha thành công và Captcha phá hỏng.
  - Ghi Log ngầm hệ thống, đè console.log vào Box giao diện.

### 7. Hệ Thống Chuông Cảnh Báo Viễn Thông (Telegram Alert)
- Tích hợp BOT API vào file `.env`. IP bị ban? Target bị chết? Bắn tin báo động ngay vào điện thoại chủ nhân theo thời gian thực 24/7.

---

## 📂 Cấu Trúc Thư Mục (Directory Structure)

```plaintext
/playwright-automation
│
├── /src                        # Core logic của hệ thống
│   ├── /services               # Tầng giao tiếp nghiệp vụ & API ngoài
│   │   ├── browser.service.js  # Nơi xử lý Stealth Layer và Proxy Rotator
│   │   ├── ocr.service.js      # Khởi tạo Workers Local Cache & thư viện Jimp
│   │   ├── task.service.js     # Quản lý Cookies/State và nghiệp vụ gõ Captcha
│   │   └── telegram.service.js # Tương tác với Telegram Bot API
│   │
│   ├── /utils                  # Công cụ hỗ trợ độc lập
│   │   ├── logger.js           # Xử lý Console màu và Dump lỗi ra TXT
│   │   └── mouse-helper.js     # Chứa thuật toán Bezier & gõ phím nhân tạo
│   │
│   ├── /ui                     # Giao diện hiển thị
│   │   └── dashboard.js        # Cấu hình lưới Terminal blessed-contrib
│   │
│   ├── pipeline.js             # Mạch máu chính ghép nối Service lại với nhau
│   └── scheduler.js            # Lên lịch Cron-job và giả lập vòng lặp 24/7
│
├── /data                       # Chứa tài nguyên dữ liệu dùng chung (Auto-generated)
│   ├── /failed_ocr             # Bãi chứa OCR đọc nhầm/thất bại để train lại model
│   ├── /sessions               # Nơi lưu trữ Session Cookie tránh việc đăng nhập lại
│   └── /tesseract-data         # Ổ chứa file ngôn ngữ .traineddata kéo thẳng từ máy gốc
│
├── /logs                       # Nơi Logger.js nhả file văn bản hàng ngày
│   ├── app.log                 # Log luồng bình thường
│   └── error.log               # Log lỗi Crash hệ thống
│
├── .env                        # Chìa khóa Bot (Token & ID Telegram) - Tuyệt đối không Push 
├── proxies.txt                 # Nơi đổ danh sách Proxy, hệ thống sẽ chĩa luồng vào đây lấy
├── index.js                    # Điểm nổ máy (Entry point) đầu tiên của cả Project
└── package.json                # Liệt kê thông số kỹ thuật (Module ES6 chuẩn)
```

---

## 🛠 Cách Khởi Động Động Cơ
Vui lòng điền Telegram Token vào `.env`, Proxy vào `proxies.txt` (nếu có), mở VS Code Terminal và Gõ Rõ:

```bash
npm install
node index.js
```
