// src/utils/mouse-helper.js

/**
 * Gõ phím với độ trễ ngẫu nhiên mô phỏng người thật
 */
export const humanType = async (page, selector, text) => {
    await page.focus(selector);
    for (const char of text) {
        const delay = Math.floor(Math.random() * 100) + 50; 
        await page.keyboard.press(char, { delay });
        
        if (Math.random() < 0.05) {
            await page.waitForTimeout(Math.floor(Math.random() * 300) + 200); 
        }
    }
};

/**
 * Nội suy tính toán quỹ đạo Bézier
 */
const cubicBezier = (t, p0, p1, p2, p3) => {
    const cX = 3 * (p1.x - p0.x);
    const bX = 3 * (p2.x - p1.x) - cX;
    const aX = p3.x - p0.x - cX - bX;
    
    const cY = 3 * (p1.y - p0.y);
    const bY = 3 * (p2.y - p1.y) - cY;
    const aY = p3.y - p0.y - cY - bY;
    
    return {
        x: (aX * Math.pow(t, 3)) + (bX * Math.pow(t, 2)) + (cX * t) + p0.x,
        y: (aY * Math.pow(t, 3)) + (bY * Math.pow(t, 2)) + (cY * t) + p0.y
    };
};

/**
 * Click chuột cong cong giống người
 */
export const clickHumanLike = async (page, selector, currentMousePos = {x: 0, y: 0}) => {
    const element = page.locator(selector).first();
    const box = await element.boundingBox();
    
    if (!box) throw new Error(`Không tìm thấy element với selector: ${selector}`);

    const paddingX = box.width * 0.2;
    const paddingY = box.height * 0.2;
    const targetX = box.x + paddingX + Math.random() * (box.width - paddingX * 2);
    const targetY = box.y + paddingY + Math.random() * (box.height - paddingY * 2);

    const cp1 = { 
        x: currentMousePos.x + (Math.random() - 0.5) * 150, 
        y: currentMousePos.y + (Math.random() - 0.5) * 150 
    };
    const cp2 = { 
        x: targetX + (Math.random() - 0.5) * 150, 
        y: targetY + (Math.random() - 0.5) * 150 
    };

    const steps = 25;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const pos = cubicBezier(t, currentMousePos, cp1, cp2, {x: targetX, y: targetY});
        
        // Di chuyển mượt qua từng step
        await page.mouse.move(pos.x, pos.y);
        await page.waitForTimeout(Math.random() * 8 + 2); 
    }

    await page.mouse.down();
    await page.waitForTimeout(Math.random() * 40 + 20); 
    await page.mouse.up();
};

export const MouseHelper = {
    humanType,
    clickHumanLike,
    moveSmoothly: async (page, selector) => {
        // Tùy chỉnh hover mượt
        const element = page.locator(selector).first();
        const box = await element.boundingBox();
        if (box) {
            await page.hover(selector);
            await page.waitForTimeout(Math.random() * 200 + 100);
        }
    }
};
