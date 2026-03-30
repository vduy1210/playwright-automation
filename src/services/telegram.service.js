// src/services/telegram.service.js
import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import { Logger } from '../utils/logger.js';

dotenv.config();

export class TelegramService {
    constructor() {
        this.token = process.env.TELEGRAM_BOT_TOKEN;
        this.chatId = process.env.TELEGRAM_CHAT_ID;
        
        // Nếu không có token trong .env thì vẫn chạy bình thường nhưng Log cảnh báo
        if (this.token && this.token !== '123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdef') {
            this.bot = new TelegramBot(this.token, { polling: false });
            Logger.info("Đã kết nối luồng Telegram Bot để cảnh báo.");
        } else {
            this.bot = null;
            Logger.warn("Chưa cấu hình Telegram Token thực tế. Module Alert đang chạy giả lập.");
        }
    }

    async sendAlert(message) {
        if (!this.bot) {
            Logger.warn(`[TELEGRAM MOCK]: Gửi tin nhắn "${message}"`);
            return;
        }

        try {
            await this.bot.sendMessage(this.chatId, `🚨 *BOT CHÚ Ý:*\n${message}`, { parse_mode: 'Markdown' });
        } catch (error) {
            Logger.error("Không thể đẩy tin nhắn lên Telegram:", error);
        }
    }
}
