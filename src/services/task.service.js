import { Logger } from "../utils/logger.js";
import { MouseHelper } from "../utils/mouse-helper.js"; // Giả định bạn đã có module này
import fs from "fs";
import path from "path";

export class TaskService {
    constructor() {
        // Đổi tên file session cho đồng bộ với logic cũ của bạn
        this.sessionPath = path.resolve('data/sessions/protypers_state.json');

        const dir = path.dirname(this.sessionPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    }

    /**
     * Kiểm tra và tái sử dụng Cookie
     */
    getSessionConfig() {
        if (fs.existsSync(this.sessionPath)) {
            Logger.info("🎯 Tìm thấy Session! Đang nạp 'Thẻ từ' để vào thẳng Dashboard...");
            return { storageState: this.sessionPath };
        }
        return {};
    }

    /**
     * Luồng Đăng nhập Thực tế & Lưu Session
     */
    async loginAndSaveSession(page) {
        Logger.info("🚀 Bắt đầu luồng Login thực chiến...");

        // Selector thực tế của ProTypers (Cần check lại F12 nếu web đổi ID)
        const TARGET_URL = "https://www.protypers.com/login";
        const EMAIL_SEL = "input[name='email']";
        const PASSWORD_SEL = "input[name='password']";
        const LOGIN_BTN = "button[type='submit']";

        try {
            await page.goto(TARGET_URL, { waitUntil: 'networkidle' });

            // Giả lập người dùng dừng lại 1-2s để nhìn trang web
            await page.waitForTimeout(Math.random() * 1500 + 1000);

            // 1. Nhập Email (Gõ như người thật)
            Logger.info("✍️ Đang điền Email: lenguyenvuduy123456@gmail.com");
            await MouseHelper.moveSmoothly(page, EMAIL_SEL); // Di chuyển chuột tới ô input
            await page.click(EMAIL_SEL);
            await MouseHelper.humanType(page, "lenguyenvuduy123456@gmail.com");

            await page.waitForTimeout(Math.random() * 800 + 500);

            // 2. Nhập Password
            Logger.info("✍️ Đang điền Password...");
            await MouseHelper.moveSmoothly(page, PASSWORD_SEL);
            await page.click(PASSWORD_SEL);
            await MouseHelper.humanType(page, "Lnvd1210@");

            // 3. Kiểm tra xem có Captcha lúc Login không
            const captchaVisible = await page.$("img#captcha_image");
            if (captchaVisible) {
                Logger.warn("⚠️ Phát hiện Captcha bảo vệ lúc Login!");
                Logger.info("Hãy giải tay trên trình duyệt hoặc tích hợp OCR tại đây.");
                // Nếu muốn tự động giải, gọi ocrService.process ở đây
            }

            // 4. Click nút Login
            await MouseHelper.moveSmoothly(page, LOGIN_BTN);
            await page.click(LOGIN_BTN);

            // Đợi chuyển trang thành công
            await page.waitForNavigation({ waitUntil: 'networkidle' });

            if (page.url().includes('Dashboard')) {
                Logger.success("✅ Đăng nhập thành công! Đang đóng băng Session...");
                await page.context().storageState({ path: this.sessionPath });
                Logger.info(`Lưu Session thành công tại: ${this.sessionPath}`);
            } else {
                throw new Error("Không thể chuyển hướng vào Dashboard. Sai pass hoặc bị block?");
            }

        } catch (error) {
            Logger.error(`❌ Lỗi Login: ${error.message}`);
            // Chụp ảnh màn hình lỗi để debug
            await page.screenshot({ path: 'logs/login_error.png' });
        }
    }

    /**
     * Cơ chế "KHÔNG BIẾT" (Vượt mặt mã khó như 74753W)
     */
    async skipDifficultCaptcha(page) {
        Logger.warn("🤖 OCR độ tin cậy thấp. Kích hoạt nút 'KHÔNG BIẾT' để an toàn.");

        // Selector của nút "KHÔNG BIẾT" (Duy kiểm tra lại ID/Value trên web)
        const dontKnowBtn = "input[value='KHÔNG BIẾT']";

        try {
            await MouseHelper.moveSmoothly(page, dontKnowBtn);
            await page.click(dontKnowBtn);
            await page.waitForTimeout(1000); // Đợi 1s để hệ thống load mã mới
            Logger.info("Đã bỏ qua mã khó thành công.");
        } catch (e) {
            Logger.error("Không tìm thấy nút KHÔNG BIẾT: " + e.message);
        }
    }

    /**
     * Module "Nhân tính": Báo sai kết quả (Report)
     */
    async reportIncorrectOCR(page) {
        Logger.warn("🤖 Hành vi Nhân Tính: Đang bấm Report lỗi Server.");
        const reportBtn = "button#report-button-id"; // Thay ID chuẩn tại đây

        try {
            if (await page.$(reportBtn)) {
                await MouseHelper.moveSmoothly(page, reportBtn);
                await page.click(reportBtn);
                Logger.info("Đã gửi báo cáo lỗi OCR.");
            }
        } catch (e) {
            Logger.debug("Nút Report không xuất hiện hoặc đã bị ẩn.");
        }
    }
}