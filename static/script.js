/* ========================================
   命运转盘 · 抽奖逻辑 (Chart.js + CSS 动画)
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ---------- DOM 元素 ----------
    const canvas = document.getElementById("wheelCanvas");
    const spinBtn = document.getElementById("spinBtn");
    const updateBtn = document.getElementById("updateBtn");
    const optionsInput = document.getElementById("optionsInput");
    const resultText = document.getElementById("resultText");
    const wheelContainer = document.querySelector(".wheel-container");

    // ---------- 配色方案 ----------
    const colors = [
        "#FF6B6B", "#4ECDC4", "#FFD93D", "#6C5CE7",
        "#00B894", "#E17055", "#74B9FF", "#E84393",
        "#FDCB6E", "#00CEC9", "#FF7675", "#81ECEC"
    ];

    // ---------- 状态变量 ----------
    let chart = null;
    let currentRotation = 0;  // 累积旋转角度（度）
    let spinning = false;

    // ---------- 工具函数 ----------
    function parseOptions() {
        return optionsInput.value
            .split("\n")
            .map(s => s.trim())
            .filter(s => s.length > 0);
    }

    function getColor(index) {
        return colors[index % colors.length];
    }

    // ---------- Chart.js 饼图渲染 ----------
    function renderChart() {
        const options = parseOptions();
        if (options.length === 0) {
            alert("请至少输入 1 个选项！");
            return;
        }

        const data = {
            labels: options,
            datasets: [{
                data: options.map(() => 1),  // 等分
                backgroundColor: options.map((_, i) => getColor(i)),
                borderColor: "#1a1a2e",
                borderWidth: 2,
            }]
        };

        const config = {
            type: "pie",
            data: data,
            options: {
                responsive: false,
                animation: { duration: 0 },
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false },
                }
            }
        };

        // 销毁旧图表实例
        if (chart) {
            chart.destroy();
        }

        chart = new Chart(canvas, config);
    }

    // ---------- 抽奖逻辑 ----------
    function spin() {
        if (spinning) return;

        const options = parseOptions();
        if (options.length < 2) {
            alert("请至少输入 2 个选项！");
            return;
        }

        spinning = true;
        spinBtn.disabled = true;
        spinBtn.textContent = "旋转中...";

        // 随机选择 5~10 圈
        const extraSpins = Math.floor(Math.random() * 6) + 5;
        // 随机偏移角度（0~360），让结果不可预测
        const randomOffset = Math.random() * 360;
        // 总旋转角度（度）
        const totalRotation = currentRotation + extraSpins * 360 + randomOffset;

        // 应用 CSS transform 动画
        // cubic-bezier 缓动：先快后慢
        wheelContainer.style.transition = "transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)";
        wheelContainer.style.transform = `rotate(${totalRotation}deg)`;

        // 更新累积角度
        currentRotation = totalRotation;

        // 4 秒后计算结果
        setTimeout(() => {
            // 归一化角度到 0~360
            const normalizedAngle = ((totalRotation % 360) + 360) % 360;
            // 指针在顶部（0°位置），Chart.js 饼图从顶部开始顺时针绘制
            // 指针所指角度 = (360 - normalizedAngle) % 360
            const pointerAngle = (360 - normalizedAngle) % 360;

            // 计算扇区索引
            const sectorAngle = 360 / options.length;
            const selectedIndex = Math.floor(pointerAngle / sectorAngle);

            const winner = options[selectedIndex];

            // 显示结果
            resultText.textContent = winner;
            resultText.style.animation = "none";
            resultText.offsetHeight;  // 触发重排
            resultText.style.animation = "resultPop 0.6s ease";

            spinning = false;
            spinBtn.disabled = false;
            spinBtn.textContent = "开始抽奖";

            // 弹窗提示
            setTimeout(() => {
                alert(`🎉 恭喜！抽中：${winner}`);
            }, 300);

        }, 4100);  // 略多于 4 秒确保动画结束
    }

    // ---------- 更新选项 ----------
    function updateOptions() {
        const options = parseOptions();
        if (options.length < 1) {
            alert("请至少输入 1 个选项！");
            return;
        }

        // 重置旋转
        currentRotation = 0;
        wheelContainer.style.transition = "none";
        wheelContainer.style.transform = "rotate(0deg)";

        // 重新渲染图表
        renderChart();

        // 重置结果显示
        resultText.textContent = "—";
    }

    // ---------- 事件绑定 ----------
    spinBtn.addEventListener("click", spin);
    updateBtn.addEventListener("click", updateOptions);

    // ---------- 初始化 ----------
    // 确保 Chart.js 已加载
    if (typeof Chart !== "undefined") {
        renderChart();
    } else {
        // 如果 CDN 未加载完成，等待加载
        const checkChart = setInterval(() => {
            if (typeof Chart !== "undefined") {
                clearInterval(checkChart);
                renderChart();
            }
        }, 100);
    }
});
