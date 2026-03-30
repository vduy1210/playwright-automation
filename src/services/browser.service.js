// src/services/browser.service.js
import { chromium } from "playwright-extra";
import stealthPlugin from "puppeteer-extra-plugin-stealth";
import { Logger } from "../utils/logger.js";
import fs from "fs";
import path from "path";

chromium.use(stealthPlugin());

export class BrowserService {
    constructor() {
        this.browser = null;
        this.proxies = [];
        this.proxyIndex = 0;
        
        // Ngân hàng User-Agent để quay vòng
        this.userAgents = [
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
            "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1",
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36"
        ];
    }

    async init() {
        // Tải danh sách Proxy trên file .TXT
        this.loadProxies();
        
        Logger.info("Khởi động BrowserService (Stealth Mode + Proxy Rotator)...");
        this.browser = await chromium.launch({
            headless: false,
            args: ['--disable-dev-shm-usage', '--no-sandbox']
        });
    }

    loadProxies() {
        try {
            const fileData = fs.readFileSync(path.resolve('proxies.txt'), 'utf8');
            this.proxies = fileData.split('\n')
                                   .map(p => p.trim())
                                   .filter(p => p && !p.startsWith('#'));
                                   
            if (this.proxies.length > 0) Logger.info(`Đã nạp thành công ${this.proxies.length} Proxies vào Rotator Pool.`);
            else Logger.warn("Rotator Cảnh báo: File proxies.txt trống hoặc thiếu dữ liệu hợp lệ.");
        } catch (error) {
            Logger.warn("Chưa tìm thấy File proxies.txt, Proxy Rotator đã vô hiệu hóa.");
            this.proxies = [];
        }
    }

    getRandomFingerprint() {
        // Random ra một thiết bị di động/PC + Độ phân giải khác biệt
        const userAgent = this.userAgents[Math.floor(Math.random() * this.userAgents.length)];
        const width = [1920, 1366, 1536, 1280, 1440, 390][Math.floor(Math.random() * 6)];
        const height = [1080, 768, 864, 720, 900, 844][Math.floor(Math.random() * 6)];
        
        return { userAgent, viewport: { width, height } };
    }

    /**
     * Tạo Context siêu cấp bảo mật kèm Proxy động
     */
    async createStealthContext(sessionConfig = {}) {
        if (!this.browser) throw new Error("Browser chưa Init!");
        
        const fingerprint = this.getRandomFingerprint();
        
        const contextOptions = {
            ...fingerprint,
            locale: 'en-US',
            timezoneId: 'America/New_York', // Fake về bờ Đông Mỹ
            ...sessionConfig // Bom storageState (Cookie, Token) vào đây 
        };

        // Kỹ thuật Xoay vòng (Round-Robin Rotator)
        if (this.proxies.length > 0) {
            const rawProxy = this.proxies[this.proxyIndex];
            this.proxyIndex = (this.proxyIndex + 1) % this.proxies.length;
            
            // rawProxy có định dạng (user:pass@ip:port) -> tách chuỗi
            const proxyParts = rawProxy.split('@');
            if (proxyParts.length === 2) {
                const creds = proxyParts[0].split(':');
                contextOptions.proxy = { 
                    server: `http://${proxyParts[1]}`, 
                    username: creds[0], 
                    password: creds[1] 
                }; 
            } else {
                contextOptions.proxy = { server: `http://${rawProxy}` }; 
            }
            Logger.info(`[Rotator] Assign Proxy: ${rawProxy} | UserAgent gốc: ${fingerprint.userAgent.substring(0,20)}...`);
        }

        const context = await this.browser.newContext(contextOptions);
        return context;
    }

    async close() {
        if (this.browser) await this.browser.close();
    }
}
