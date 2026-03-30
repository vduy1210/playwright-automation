// src/scheduler.js
import cron from "node-cron";
import { Logger } from "./utils/logger.js";
import { AutomationPipeline } from "./pipeline.js";
import { TelegramService } from "./services/telegram.service.js";
import { logBox } from "./ui/dashboard.js";

// Gỡ đè console.log vào widget Box Log
const originalLog = console.log;
console.log = (...args) => {
    logBox.log(args.join(' ')); 
};
const originalWarn = console.warn;
console.warn = (...args) => {
    logBox.log(args.join(' '));
};

export class Scheduler {
    constructor() {
        this.pipeline = new AutomationPipeline();
        this.alertSystem = new TelegramService();
    }

    async boot() {
        await this.pipeline.init();
        
        // Mô phỏng 1 Loop: Quét mảng Proxy test trang web cách 3 giây 1 lượt
        console.log("🛠️ Scheduler đang tiến hành luồng vô hạn demo...");
        
        // Fake logic Cron job 24/7 nhưng thực tế demo ta chạy loop Interval cho dễ test
        setInterval(async () => {
            try {
                // Ví dụ 1 Job Cron là 1 Flow truy cập
                const success = await this.pipeline.runDemoWithRetry("https://example.com");
                
                if(!success) {
                    await this.alertSystem.sendAlert("Quy trình sập tại lượt thử nghiệm. Xin kiểm tra Proxy!");
                }
            } catch (err) {
                 await this.alertSystem.sendAlert(`*FATAL ERROR CRASH*: ${err.message}`);
                 process.exit(1); 
            }
        }, 15000); // 15s nổ 1 đơn (Fake Cron)

        // Demo Thực tế sử dụng node-cron:
        // Đặt Crontab để luồng ngủ 15 phút vào 12h trưa mỗi ngày
        cron.schedule('0 12 * * *', async () => {
             console.log("⏰ Đã 12h Trưa. Kích hoạt lệnh Sleep toàn cục 30 phút.");
             await this.alertSystem.sendAlert("Bot đã tự động ngắt kết nối đi ăn cơm trưa! (Hành vi nhân đạo)");
             // Stop luồng Interval ở đây... 
        });
    }
}
