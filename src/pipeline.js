// src/pipeline.js
import { BrowserService } from "./services/browser.service.js";
import { OCRService } from "./services/ocr.service.js";
import { TaskService } from "./services/task.service.js";
import { Logger } from "./utils/logger.js";
import { clickHumanLike, humanType } from "./utils/mouse-helper.js";

// Global biến lưu thành tích để đẩy ra UI Dashboard
export const Stats = { success: 0, fail: 0, runtime: 0, lastLatency: 0 };

export class AutomationPipeline {
    constructor() {
        this.browserService = new BrowserService();
        this.ocrService = new OCRService();
        this.taskService = new TaskService();
    }

    async init() {
        await this.browserService.init();
        await this.ocrService.init(2); 
    }

    async runDemoWithRetry(targetUrl, maxRetries = 3) {
        let attempts = 0;
        while (attempts < maxRetries) {
            attempts++;
            const { success, text } = await this.executeFlow(targetUrl);
            
            if (success) {
                Stats.success++;
                return true;
            } else {
                Stats.fail++;
                if (text === "OCR_FATAL") {
                    // Cố tình báo sai để duy trì uy tín Account (Smart-Retry Loop)
                    // (Hàm Execute Cũ đã bấm report ở dưới rồi)
                }
                await new Promise(r => setTimeout(r, 2000));
            }
        }
        return false;
    }

    async executeFlow(targetUrl) {
        let context;
        let page;
        const startTime = Date.now();
        
        try {
            // Lấy Session Manager bơm vào Context
            const sessionConfig = Object.keys(this.taskService.getSessionConfig()).length > 0 
                                  ? this.taskService.getSessionConfig() 
                                  : {};
                                  
            // Sinh Context Tàng hình mượn Rotator
            context = await this.browserService.createStealthContext(sessionConfig); 
            page = await context.newPage();
            
            await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
            
            // Mẫu Logic Giả lập "Nếu chưa đăng nhập thì đăng nhập Save Token"
            // await this.taskService.loginAndSaveSession(page);
            
            // ---------------- [OCR VISION] ----------------
            const targetElement = page.locator('h1').first();
            await targetElement.waitFor({ state: 'visible', timeout: 5000 });
            
            const rawBuffer = await targetElement.screenshot(); 

            // Time logic OCR
            const result = await this.ocrService.recognize(rawBuffer);
            
            // Mô phỏng 1 -> 2s con người suy nghĩ khi đọc hiểu tấm ảnh Captcha
            const thinkingTime = Math.floor(Math.random() * 1000) + 1000;
            const logMsg = `[SLEEP] Đang "do dự" ${thinkingTime}ms để giả lập người thật...`;
            console.warn(logMsg);
            Logger.info(logMsg); // Fix console.warn bị đè UI
            await page.waitForTimeout(thinkingTime);
            
            if (!result.text || result.text.length < 3) {
                // Nhận dạng nát, Report Server và báo OCR_FATAL để tăng uy tín
                Logger.saveFailedOCR(result.processedBuffer, "failed");
                await this.taskService.reportIncorrectOCR(page);
                return { success: false, text: "OCR_FATAL" };
            }

            // ---------------- [HUMAN-LIKE INPUT LOGIC] ----------------
            await page.goto('https://www.google.com', { waitUntil: 'domcontentloaded' });
            const searchInput = "textarea[name='q']";
            
            await clickHumanLike(page, searchInput, {x: 100, y: 100}); 
            await humanType(page, searchInput, result.text);
            await page.waitForTimeout(500); 
            
            Stats.lastLatency = Date.now() - startTime;
            return { success: true, text: result.text };

        } catch (error) {
            Logger.error("Execute Flow gẫy:", error.message);
            return { success: false, text: "FAIL" };
        } finally {
            if (context) await context.close();
        }
    }

    async stop() {
        await this.ocrService.close();
        await this.browserService.close();
    }
}
