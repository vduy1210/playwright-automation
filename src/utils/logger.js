// src/utils/logger.js
import fs from "fs";
import path from "path";

// Tạo thư mục logs và OCR_fails nếu chưa có để đảm bảo an toàn IO
const logDir = path.resolve('logs');
const ocrFailDir = path.resolve('data/failed_ocr');

if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
if (!fs.existsSync(ocrFailDir)) fs.mkdirSync(ocrFailDir, { recursive: true });

export const Logger = {
    info: (msg) => {
        const timestamp = new Date().toISOString();
        const output = `[INFO] ${timestamp} - ${msg}`;
        console.log(`\x1b[32m${output}\x1b[0m`); // Màu xanh
        fs.appendFileSync(path.join(logDir, 'app.log'), `${output}\n`);
    },
    
    warn: (msg) => {
        const timestamp = new Date().toISOString();
        const output = `[WARN] ${timestamp} - ${msg}`;
        console.warn(`\x1b[33m${output}\x1b[0m`); // Màu vàng
        fs.appendFileSync(path.join(logDir, 'app.log'), `${output}\n`);
    },
    
    error: (msg, errorObj = null) => {
        const timestamp = new Date().toISOString();
        const errorStack = errorObj ? `\nStack: ${errorObj.stack || errorObj}` : '';
        const output = `[ERROR] ${timestamp} - ${msg}${errorStack}`;
        console.error(`\x1b[31m${output}\x1b[0m`); // Màu đỏ
        fs.appendFileSync(path.join(logDir, 'error.log'), `${output}\n`);
    },

    saveFailedOCR: (imageBuffer, predictedText) => {
        const timestamp = new Date().getTime();
        const safeText = predictedText.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 20);
        const fileName = `${timestamp}_${safeText}_.png`;
        const filePath = path.join(ocrFailDir, fileName);
        
        fs.writeFileSync(filePath, imageBuffer);
        Logger.warn(`Đã lưu mẫu OCR chưa hoàn hảo vào data/failed_ocr/${fileName} để retrain.`);
    }
};
