// src/ui/dashboard.js
import blessed from 'blessed';
import contrib from 'blessed-contrib';
import { Stats } from '../pipeline.js';

export const ScreenUI = blessed.screen({ smartCSR: true });
const grid = new contrib.grid({ rows: 12, cols: 12, screen: ScreenUI });

// 1. Line Chart hiển thị Latency (Tốc độ mạng/xử lý)
export const lineChart = grid.set(0, 0, 8, 8, contrib.line, { 
    style: { line: "yellow", text: "green", baseline: "black" },
    xLabelPadding: 3, xPadding: 5, showLegend: true,
    wholeNumbersOnly: false, label: 'Latencies (ms) Pipeline' 
});

// 2. LCD Gauge đong đếm số lượng Captcha giải Thành công 
export const successGauge = grid.set(0, 8, 4, 4, contrib.lcd, {
    label: "[Thành Công]", segmentWidth: 0.05, 
    segmentInterval: 0.11, strokeWidth: 0.1, elements: 4, 
    display: 0, elementSpacing: 4, elementPadding: 2, color: 'green'
});

// 3. LCD Gauge đong đếm số Fail
export const failGauge = grid.set(4, 8, 4, 4, contrib.lcd, {
    label: "[Thất Bại / Kẹt]", segmentWidth: 0.05, 
    segmentInterval: 0.11, strokeWidth: 0.1, elements: 4, 
    display: 0, elementSpacing: 4, elementPadding: 2, color: 'red'
});

// 4. Bảng Log Server đè lên Console cũ
export const logBox = grid.set(8, 0, 4, 12, contrib.log, { 
    fg: "green", selectedFg: "green", label: 'Server Logs' 
});

let xData = ['00:00','00:01','00:02','00:03'];
let yData = [0, 0, 0, 0];
const series = { title: "Response Time", x: xData, y: yData };

// Tạo Loop đè Data Stats thực tế vào Board cứ mỗi 0.5s
export function startDashboard() {
    setInterval(() => {
        // Update LCD
        successGauge.setDisplay(Stats.success);
        failGauge.setDisplay(Stats.fail);
        
        // Cập nhật mảng Chart
        if(Stats.lastLatency > 0) {
            yData.push(Stats.lastLatency);
            yData.shift();
            lineChart.setData([series]);
        }
        
        ScreenUI.render();
    }, 500);

    // Kích hoạt thoát = phím tắt
    ScreenUI.key(['escape', 'q', 'C-c'], function(ch, key) {
        return process.exit(0);
    });
}
