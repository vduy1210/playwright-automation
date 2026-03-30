// src/services/ocr.service.js
import { Jimp } from "jimp";
import { createWorker } from "tesseract.js";
import { Logger } from "../utils/logger.js";
import fs from "fs";
import path from "path";

export class OCRService {
    constructor() {
        this.workerPool = [];
        this.workerIndex = 0;
        
        // Tạo thư mục tesseract-data gốc
        this.cachePath = path.resolve('data/tesseract-data');
        if (!fs.existsSync(this.cachePath)) fs.mkdirSync(this.cachePath, { recursive: true });
    }

    async init(poolSize = 2) {
        Logger.info(`Đang nạp ${poolSize} OCR Workers lên RAM (Local Cache)...`);
        
        for (let i = 0; i < poolSize; i++) {
            const worker = await createWorker('eng', 1, {
                // Tesseract sẽ check file .traineddata ở đây, nếu có sẽ không tải nữa
                cachePath: this.cachePath,
                logger: m => {} // Ẩn bớt log quá chi tiết của tesseract
            });
            
            await worker.setParameters({ 
                tesseract_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz '
            });
            this.workerPool.push(worker);
        }
        
        Logger.info("Tất cả OCR Workers đã sẵn sàng!");
    }

    getWorker() {
        const worker = this.workerPool[this.workerIndex];
        this.workerIndex = (this.workerIndex + 1) % this.workerPool.length;
        return worker;
    }

    async preprocessImage(imageBuffer) {
        // Tiền xử lý hoàn toàn qua Jimp (RAM)
        const image = await Jimp.read(imageBuffer);
        image.greyscale();
        image.contrast(0.8);
        return await image.getBuffer("image/png");
    }

    async recognize(imageBuffer) {
        try {
            const processedBuffer = await this.preprocessImage(imageBuffer);
            const worker = this.getWorker();
            
            const { data: { text } } = await worker.recognize(processedBuffer);
            return {
                text: text.replace(/[^a-zA-Z0-9\s]/g, '').trim(),
                processedBuffer
            };
        } catch (error) {
            Logger.error("Lỗi khi xử lý hình ảnh qua OCR", error);
            throw error;
        }
    }

    async close() {
        Logger.info("Đang huỷ các OCR workers...");
        for (const worker of this.workerPool) {
            await worker.terminate();
        }
    }
}
