// DOM 요소
const canvas = document.getElementById('graph-canvas');
const ctx = canvas.getContext('2d');
const equationInput = document.getElementById('equation');
const plotBtn = document.getElementById('plot-btn');
const clearBtn = document.getElementById('clear-btn');
const resetViewBtn = document.getElementById('reset-view');
const xMinInput = document.getElementById('x-min');
const xMaxInput = document.getElementById('x-max');
const yMinInput = document.getElementById('y-min');
const yMaxInput = document.getElementById('y-max');
const savedEquationsDiv = document.getElementById('saved-equations');
const coordinatesDiv = document.getElementById('coordinates');
const exampleBtns = document.querySelectorAll('.example-btn');

// 캔버스 크기 설정
canvas.width = 700;
canvas.height = 700;

// 그래프 설정
let xMin = -10;
let xMax = 10;
let yMin = -10;
let yMax = 10;

// 저장된 방정식들
let equations = [];
const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22'];
let colorIndex = 0;

// 수학 함수 파서 (y = f(x) 형태)
function parseEquation(equation) {
    let expr = equation
        .replace(/\^/g, '**')
        .replace(/sqrt/g, 'Math.sqrt')
        .replace(/sin/g, 'Math.sin')
        .replace(/cos/g, 'Math.cos')
        .replace(/tan/g, 'Math.tan')
        .replace(/abs/g, 'Math.abs')
        .replace(/exp/g, 'Math.exp')
        .replace(/log/g, 'Math.log10')
        .replace(/ln/g, 'Math.log')
        .replace(/pi/g, 'Math.PI')
        .replace(/e(?![a-z])/g, 'Math.E');
    
    return (x) => {
        try {
            return eval(expr);
        } catch (e) {
            return NaN;
        }
    };
}

// 암시적 방정식 파서 (예: 17x²-16|x|y+17y²=225)
function parseImplicitEquation(equation) {
    // = 기호로 분리
    const parts = equation.split('=');
    if (parts.length !== 2) {
        return null;
    }
    
    let leftExpr = parts[0].trim();
    let rightValue = parseFloat(parts[1].trim());
    
    // 수학 표현식 변환
    leftExpr = leftExpr
        .replace(/\^/g, '**')
        .replace(/sqrt/g, 'Math.sqrt')
        .replace(/sin/g, 'Math.sin')
        .replace(/cos/g, 'Math.cos')
        .replace(/tan/g, 'Math.tan')
        .replace(/abs\(/g, 'Math.abs(')
        .replace(/exp/g, 'Math.exp')
        .replace(/log/g, 'Math.log10')
        .replace(/ln/g, 'Math.log')
        .replace(/pi/g, 'Math.PI')
        .replace(/e(?![a-z])/g, 'Math.E')
        // |x| 형태를 Math.abs(x)로 변환
        .replace(/\|x\|/g, 'Math.abs(x)')
        .replace(/\|y\|/g, 'Math.abs(y)')
        // x², y² 등을 x**2, y**2로 변환
        .replace(/x²/g, 'x**2')
        .replace(/y²/g, 'y**2')
        .replace(/x³/g, 'x**3')
        .replace(/y³/g, 'y**3');
    
    return (x, y) => {
        try {
            const result = eval(leftExpr);
            return Math.abs(result - rightValue);
        } catch (e) {
            return Infinity;
        }
    };
}

// 좌표 변환 함수
function toCanvasX(x) {
    return ((x - xMin) / (xMax - xMin)) * canvas.width;
}

function toCanvasY(y) {
    return canvas.height - ((y - yMin) / (yMax - yMin)) * canvas.height;
}

function toGraphX(canvasX) {
    return (canvasX / canvas.width) * (xMax - xMin) + xMin;
}

function toGraphY(canvasY) {
    return (1 - canvasY / canvas.height) * (yMax - yMin) + yMin;
}

// 그리드와 축 그리기
function drawGrid() {
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    const xStep = (xMax - xMin) / 10;
    for (let i = 0; i <= 10; i++) {
        const x = xMin + i * xStep;
        const canvasX = toCanvasX(x);
        
        ctx.beginPath();
        ctx.moveTo(canvasX, 0);
        ctx.lineTo(canvasX, canvas.height);
        ctx.stroke();
    }
    
    const yStep = (yMax - yMin) / 10;
    for (let i = 0; i <= 10; i++) {
        const y = yMin + i * yStep;
        const canvasY = toCanvasY(y);
        
        ctx.beginPath();
        ctx.moveTo(0, canvasY);
        ctx.lineTo(canvas.width, canvasY);
        ctx.stroke();
    }
}

// 축 그리기
function drawAxes() {
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    
    const xAxisPos = toCanvasX(0);
    if (xAxisPos >= 0 && xAxisPos <= canvas.width) {
        ctx.beginPath();
        ctx.moveTo(xAxisPos, 0);
        ctx.lineTo(xAxisPos, canvas.height);
        ctx.stroke();
    }
    
    const yAxisPos = toCanvasY(0);
    if (yAxisPos >= 0 && yAxisPos <= canvas.height) {
        ctx.beginPath();
        ctx.moveTo(0, yAxisPos);
        ctx.lineTo(canvas.width, yAxisPos);
        ctx.stroke();
    }
    
    ctx.fillStyle = '#333';
    ctx.font = '12px Arial';
    
    const xStep = (xMax - xMin) / 10;
    for (let i = 0; i <= 10; i++) {
        const x = xMin + i * xStep;
        if (Math.abs(x) > 0.01 || x === 0) {
            const canvasX = toCanvasX(x);
            const yPos = yAxisPos >= 0 && yAxisPos <= canvas.height ? yAxisPos : canvas.height - 10;
            ctx.fillText(x.toFixed(1), canvasX - 15, Math.min(yPos + 20, canvas.height - 5));
        }
    }
    
    const yStep = (yMax - yMin) / 10;
    for (let i = 0; i <= 10; i++) {
        const y = yMin + i * yStep;
        if (Math.abs(y) > 0.01 || y === 0) {
            const canvasY = toCanvasY(y);
            const xPos = xAxisPos >= 0 && xAxisPos <= canvas.width ? xAxisPos : 10;
            ctx.fillText(y.toFixed(1), Math.max(xPos + 5, 5), canvasY + 5);
        }
    }
}

// 명시적 함수 그리기 (y = f(x))
function drawExplicitFunction(func, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    let started = false;
    const step = (xMax - xMin) / canvas.width;
    
    for (let x = xMin; x <= xMax; x += step) {
        const y = func(x);
        
        if (!isNaN(y) && isFinite(y) && y >= yMin && y <= yMax) {
            const canvasX = toCanvasX(x);
            const canvasY = toCanvasY(y);
            
            if (!started) {
                ctx.moveTo(canvasX, canvasY);
                started = true;
            } else {
                ctx.lineTo(canvasX, canvasY);
            }
        } else {
            if (started) {
                ctx.stroke();
                ctx.beginPath();
                started = false;
            }
        }
    }
    
    if (started) {
        ctx.stroke();
    }
}

// 암시적 함수 그리기 (contour plot 방식)
function drawImplicitFunction(func, color) {
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;
    
    // RGB 색상 추출
    const rgb = hexToRgb(color);
    
    // 각 픽셀에 대해 방정식 계산
    const threshold = 0.15; // 방정식을 만족하는 임계값
    
    for (let canvasY = 0; canvasY < canvas.height; canvasY++) {
        for (let canvasX = 0; canvasX < canvas.width; canvasX++) {
            const x = toGraphX(canvasX);
            const y = toGraphY(canvasY);
            
            const value = func(x, y);
            const normalizedValue = value / Math.max(Math.abs(xMax - xMin), Math.abs(yMax - yMin));
            
            const idx = (canvasY * canvas.width + canvasX) * 4;
            
            if (normalizedValue < threshold) {
                // 방정식을 만족하는 점
                const intensity = 1 - (normalizedValue / threshold);
                data[idx] = rgb.r;
                data[idx + 1] = rgb.g;
                data[idx + 2] = rgb.b;
                data[idx + 3] = Math.floor(intensity * 255);
            }
        }
    }
    
    ctx.putImageData(imageData, 0, 0);
}

// 16진수 색상을 RGB로 변환
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}

// 전체 그래프 그리기
function drawGraph() {
    // 캔버스 초기화
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 그리드와 축 그리기
    drawGrid();
    drawAxes();
    
    // 모든 방정식 그리기
    equations.forEach(eq => {
        if (eq.type === 'explicit') {
            drawExplicitFunction(eq.func, eq.color);
        } else if (eq.type === 'implicit') {
            drawImplicitFunction(eq.func, eq.color);
        }
    });
}

// 방정식 추가
function addEquation() {
    const equation = equationInput.value.trim();
    if (!equation) return;
    
    const color = colors[colorIndex % colors.length];
    colorIndex++;
    
    // 암시적 방정식인지 확인 (= 기호 포함)
    if (equation.includes('=')) {
        const func = parseImplicitEquation(equation);
        if (func) {
            equations.push({
                equation: equation,
                func: func,
                color: color,
                type: 'implicit'
            });
        } else {
            alert('방정식을 파싱할 수 없습니다. 형식을 확인해주세요.');
            return;
        }
    } else {
        // 명시적 함수 (y = f(x))
        const func = parseEquation(equation);
        equations.push({
            equation: `y = ${equation}`,
            func: func,
            color: color,
            type: 'explicit'
        });
    }
    
    updateSavedEquations();
    drawGraph();
}

// 저장된 방정식 UI 업데이트
function updateSavedEquations() {
    savedEquationsDiv.innerHTML = '';
    
    equations.forEach((eq, index) => {
        const div = document.createElement('div');
        div.className = 'saved-equation';
        div.style.borderLeftColor = eq.color;
        
        const span = document.createElement('span');
        span.textContent = eq.equation;
        span.style.color = eq.color;
        
        const removeBtn = document.createElement('button');
        removeBtn.textContent = '삭제';
        removeBtn.onclick = () => {
            equations.splice(index, 1);
            updateSavedEquations();
            drawGraph();
        };
        
        div.appendChild(span);
        div.appendChild(removeBtn);
        savedEquationsDiv.appendChild(div);
    });
}

// 범위 업데이트
function updateRange() {
    xMin = parseFloat(xMinInput.value);
    xMax = parseFloat(xMaxInput.value);
    yMin = parseFloat(yMinInput.value);
    yMax = parseFloat(yMaxInput.value);
    
    drawGraph();
}

// 기본 보기로 리셋
function resetView() {
    xMin = -10;
    xMax = 10;
    yMin = -10;
    yMax = 10;
    
    xMinInput.value = xMin;
    xMaxInput.value = xMax;
    yMinInput.value = yMin;
    yMaxInput.value = yMax;
    
    drawGraph();
}

// 모든 방정식 지우기
function clearAll() {
    equations = [];
    colorIndex = 0;
    updateSavedEquations();
    drawGraph();
}

// 마우스 좌표 표시
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;
    
    const x = toGraphX(canvasX);
    const y = toGraphY(canvasY);
    
    coordinatesDiv.textContent = `x: ${x.toFixed(3)}, y: ${y.toFixed(3)}`;
});

canvas.addEventListener('mouseleave', () => {
    coordinatesDiv.textContent = '';
});

// 이벤트 리스너
plotBtn.addEventListener('click', addEquation);
clearBtn.addEventListener('click', clearAll);
resetViewBtn.addEventListener('click', resetView);

equationInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addEquation();
    }
});

xMinInput.addEventListener('change', updateRange);
xMaxInput.addEventListener('change', updateRange);
yMinInput.addEventListener('change', updateRange);
yMaxInput.addEventListener('change', updateRange);

// 예제 버튼
exampleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        equationInput.value = btn.dataset.eq;
        addEquation();
    });
});

// 초기 그래프 그리기
drawGraph();
