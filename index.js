// index.js
import { startDashboard } from "./src/ui/dashboard.js";
import { Scheduler } from "./src/scheduler.js";

async function main() {
    // 1. Kickstart giao diện Monitoring Bảng điều khiển Terminal
    startDashboard();

    // 2. Gọi Scheduler Lên lịch & chạy ngầm Bot theo mô hình Cronjob Queue
    const scheduler = new Scheduler();
    scheduler.boot();
}

// Bắt đầu cỗ máy V2
main();

// Xử lý thoát app an toàn Ctrl+C
process.on('SIGINT', () => {
    console.log("🛑 Dừng khẩn cấp toàn bộ quy trình, đang dọn dẹp RAM...");
    process.exit(0);
});
