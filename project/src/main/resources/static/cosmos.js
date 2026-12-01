/**
 * Pure Light Lavender ASCII Solar System Background
 * Полностью автономный полноэкранный фон без UI и текста.
 */
(function () {
    const canvas = document.getElementById('ascii-cosmos');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });

    const config = {
        cellSize: 11,
        speedMultiplier: 1.0,
        tiltY: 0.52,
        showOrbits: true
    };

    // Светлая лавандово-фиолетовая палитра
    const PALETTE = {
        bgStarDim: '#d8ccf2',
        bgStarMid: '#b794f6',
        bgStarBright: '#8b5cf6',
        bgStarSparkle: '#6d28d9',
        orbitLine: '#ddd2f5',
        sunCore: '#4c1d95',
        sunInner: '#7c3aed',
        sunOuter: '#a855f7',
        sunCorona: '#c084fc'
    };

    // Планеты Солнечной системы
    const PLANETS = [
        {
            orbitFactor: 0.14,
            radiusFactor: 0.011,
            speed: 1.65,
            angle: 0.8,
            colors: ['#2e1065', '#5b21b6', '#7c3aed', '#a78bfa'],
            chars: ['@', '#', '=', '-', ':', '.'],
            banded: false
        },
        {
            orbitFactor: 0.21,
            radiusFactor: 0.017,
            speed: 1.22,
            angle: 2.4,
            colors: ['#3b0764', '#701a75', '#a21caf', '#d946ef'],
            chars: ['#', '*', '=', '~', '-', ':'],
            banded: true
        },
        {
            orbitFactor: 0.29,
            radiusFactor: 0.019,
            speed: 1.0,
            angle: 4.1,
            colors: ['#1e1b4b', '#3730a3', '#6d28d9', '#8b5cf6'],
            chars: ['@', '#', '+', ':', '~', '.'],
            banded: false,
            hasMoon: true
        },
        {
            orbitFactor: 0.37,
            radiusFactor: 0.014,
            speed: 0.80,
            angle: 5.5,
            colors: ['#4a044e', '#86198f', '#c026d3', '#e879f9'],
            chars: ['%', '*', '+', '-', ':', '.'],
            banded: false
        },
        {
            orbitFactor: 0.50,
            radiusFactor: 0.042,
            speed: 0.48,
            angle: 1.5,
            colors: ['#2e1065', '#5b21b6', '#7c3aed', '#a855f7'],
            chars: ['@', '%', '#', '~', '=', '-'],
            banded: true
        },
        {
            orbitFactor: 0.65,
            radiusFactor: 0.034,
            speed: 0.35,
            angle: 3.7,
            colors: ['#3b0764', '#6b21a8', '#9333ea', '#c084fc'],
            chars: ['@', '*', '+', '=', '-', '.'],
            banded: true,
            rings: {
                inner: 1.45,
                outer: 2.35,
                tilt: 0.34,
                colorInner: '#8b5cf6',
                colorOuter: '#a855f7'
            }
        },
        {
            orbitFactor: 0.79,
            radiusFactor: 0.024,
            speed: 0.24,
            angle: 0.3,
            colors: ['#1e1b4b', '#4c1d95', '#7c3aed', '#a78bfa'],
            chars: ['#', '*', '=', '~', ':', '.'],
            banded: false
        },
        {
            orbitFactor: 0.91,
            radiusFactor: 0.023,
            speed: 0.18,
            angle: 4.9,
            colors: ['#170d36', '#3730a3', '#5b21b6', '#8b5cf6'],
            chars: ['#', '+', '=', '-', ':', '.'],
            banded: true
        }
    ];

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let charBuffer = [];
    let colorBuffer = [];
    let depthBuffer = [];
    let stars = [];
    let shootingStars = [];

    const mouse = {
        x: 0,
        y: 0,
        targetX: 0,
        targetY: 0
    };

    function initStars() {
        const starCount = Math.floor((width * height) / 4200);
        stars = [];
        for (let i = 0; i < starCount; i++) {
            const depth = Math.random();
            let color = PALETTE.bgStarDim;
            let charPool = ['·', '.'];
            if (depth > 0.85) {
                color = PALETTE.bgStarSparkle;
                charPool = ['✦', '✧', '*'];
            } else if (depth > 0.55) {
                color = PALETTE.bgStarBright;
                charPool = ['+', '*', '✧'];
            } else if (depth > 0.28) {
                color = PALETTE.bgStarMid;
                charPool = ['.', '+', ':'];
            }
            stars.push({
                x: Math.random(),
                y: Math.random(),
                depth: 0.2 + depth * 0.8,
                baseChar: charPool[Math.floor(Math.random() * charPool.length)],
                color: color,
                twinkleSpeed: 1.2 + Math.random() * 3.2,
                twinklePhase: Math.random() * Math.PI * 2,
                isSparkle: depth > 0.82
            });
        }
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        width = Math.max(
            rect.width || 0,
            window.innerWidth || 0,
            document.documentElement.clientWidth || 0
        );
        height = Math.max(
            rect.height || 0,
            window.innerHeight || 0,
            document.documentElement.clientHeight || 0
        );
        if (width === 0 || height === 0) {
            width = 1280;
            height = 800;
        }
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const cellW = config.cellSize * 0.65;
        const cellH = config.cellSize;
        cols = Math.max(10, Math.ceil(width / cellW));
        rows = Math.max(10, Math.ceil(height / cellH));
        const total = cols * rows;
        charBuffer = new Array(total).fill(' ');
        colorBuffer = new Array(total).fill('');
        depthBuffer = new Float32Array(total);
        initStars();
    }

    function setCell(c, r, ch, color, z) {
        if (c < 0 || c >= cols || r < 0 || r >= rows) return;
        const idx = r * cols + c;
        if (z >= depthBuffer[idx]) {
            depthBuffer[idx] = z;
            charBuffer[idx] = ch;
            colorBuffer[idx] = color;
        }
    }

    function spawnShootingStar() {
        const startX = Math.random() * cols * 0.85;
        const startY = Math.random() * rows * 0.45;
        const angle = Math.PI * (0.14 + Math.random() * 0.22);
        const speed = 35 + Math.random() * 30;
        shootingStars.push({
            x: startX,
            y: startY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed * 0.55,
            life: 0,
            maxLife: 0.7 + Math.random() * 0.5
        });
    }

    function renderStarfield(time, dt) {
        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            const px = (s.x + mouse.x * 0.015 * s.depth + 1) % 1;
            const py = (s.y + mouse.y * 0.015 * s.depth + 1) % 1;
            const c = Math.floor(px * cols);
            const r = Math.floor(py * rows);
            const wave = Math.sin(time * s.twinkleSpeed + s.twinklePhase);
            if (wave < -0.78) continue;
            let ch = s.baseChar;
            if (s.isSparkle && wave > 0.65) {
                ch = wave > 0.88 ? '✦' : '✧';
            }
            setCell(c, r, ch, s.color, -100 + s.depth);
        }

        if (Math.random() < dt * 0.22 && shootingStars.length < 2) {
            spawnShootingStar();
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const st = shootingStars[i];
            st.x += st.vx * dt;
            st.y += st.vy * dt;
            st.life += dt;
            if (st.life >= st.maxLife) {
                shootingStars.splice(i, 1);
                continue;
            }
            const headC = Math.round(st.x);
            const headR = Math.round(st.y);
            setCell(headC, headR, '✦', PALETTE.bgStarSparkle, -50);
            const trailChars = ['*', '+', '-', '·'];
            for (let t = 1; t <= 5; t++) {
                const tc = Math.round(st.x - (st.vx * 0.032) * t);
                const tr = Math.round(st.y - (st.vy * 0.032) * t);
                const tColor = t < 3 ? PALETTE.bgStarBright : PALETTE.bgStarMid;
                setCell(tc, tr, trailChars[Math.min(t - 1, trailChars.length - 1)], tColor, -50 - t);
            }
        }
    }

    function renderOrbit(centerCol, centerRow, radiusCols, aspectRatio) {
        const steps = Math.max(48, Math.floor(radiusCols * 5.2));
        for (let i = 0; i < steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            const c = Math.round(centerCol + Math.cos(a) * radiusCols);
            const r = Math.round(centerRow + Math.sin(a) * radiusCols * config.tiltY * aspectRatio);
            const z = Math.sin(a) * radiusCols * 0.1 - 10;
            setCell(c, r, '·', PALETTE.orbitLine, z);
        }
    }

    function renderSun(centerCol, centerRow, sunRadiusCols, aspectRatio, time) {
        const maxR = Math.ceil(sunRadiusCols * 1.65);
        const minC = Math.floor(centerCol - maxR);
        const maxC = Math.ceil(centerCol + maxR);
        const minR = Math.floor(centerRow - maxR * aspectRatio);
        const maxRRow = Math.ceil(centerRow + maxR * aspectRatio);

        for (let r = minR; r <= maxRRow; r++) {
            for (let c = minC; c <= maxC; c++) {
                const dx = c - centerCol;
                const dy = (r - centerRow) / aspectRatio;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const norm = dist / sunRadiusCols;
                if (norm > 1.55) continue;
                const angle = Math.atan2(dy, dx);
                const pulse = Math.sin(angle * 7 + time * 3.2) * 0.06 + Math.cos(angle * 4 - time * 2.1) * 0.05;
                if (norm <= 1.0) {
                    const z = Math.sqrt(Math.max(0, 1 - norm * norm)) * sunRadiusCols;
                    const swirl = Math.sin(dx * 0.6 + time * 2) * Math.cos(dy * 0.6 - time * 1.5);
                    let ch = '@';
                    let color = PALETTE.sunCore;
                    if (norm < 0.45) {
                        ch = swirl > 0.2 ? '#' : '@';
                        color = PALETTE.sunCore;
                    } else if (norm < 0.78) {
                        ch = swirl > 0 ? '%' : '#';
                        color = PALETTE.sunInner;
                    } else {
                        ch = '*';
                        color = PALETTE.sunOuter;
                    }
                    setCell(c, r, ch, color, z);
                } else if (norm <= 1.32 + pulse) {
                    if ((c + r + Math.floor(time * 6)) % 2 === 0) {
                        setCell(c, r, '+', PALETTE.sunOuter, -0.5);
                    }
                } else if (norm <= 1.52 + pulse) {
                    if ((c * 3 + r * 5 + Math.floor(time * 8)) % 4 === 0) {
                        setCell(c, r, '·', PALETTE.sunCorona, -1);
                    }
                }
            }
        }
    }

    function renderPlanet(p, centerCol, centerRow, maxOrbitCols, minDimPx, cellW, aspectRatio, time) {
        const orbitCols = p.orbitFactor * maxOrbitCols;
        const px = Math.cos(p.angle) * orbitCols;
        const py = Math.sin(p.angle) * orbitCols * config.tiltY * aspectRatio;
        const pz = Math.sin(p.angle) * orbitCols;
        const pCol = centerCol + px;
        const pRow = centerRow + py;
        const perspective = 1 + (pz / Math.max(1, maxOrbitCols)) * 0.14;
        const radiusCols = Math.max(1.3, ((p.radiusFactor * minDimPx) / cellW) * perspective);

        const lightX = -px;
        const lightY = -py / aspectRatio;
        const lightZ = -pz;
        const lightLen = Math.hypot(lightX, lightY, lightZ) || 1;
        const lx = lightX / lightLen;
        const ly = lightY / lightLen;
        const lz = lightZ / lightLen;

        if (p.rings) {
            const rOuter = radiusCols * p.rings.outer;
            const rInner = radiusCols * p.rings.inner;
            const ringTilt = p.rings.tilt;
            const minRC = Math.floor(pCol - rOuter);
            const maxRC = Math.ceil(pCol + rOuter);
            const minRR = Math.floor(pRow - rOuter * ringTilt * aspectRatio - 1);
            const maxRR = Math.ceil(pRow + rOuter * ringTilt * aspectRatio + 1);
            for (let r = minRR; r <= maxRR; r++) {
                for (let c = minRC; c <= maxRC; c++) {
                    const dx = c - pCol;
                    const dy = (r - pRow) / (ringTilt * aspectRatio);
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist >= rInner && dist <= rOuter) {
                        const ringNorm = (dist - rInner) / (rOuter - rInner);
                        if (ringNorm > 0.56 && ringNorm < 0.65) continue;
                        const ringZ = pz + (r - pRow) * 1.8;
                        const ch = ringNorm < 0.56 ? '=' : '-';
                        const color = ringNorm < 0.56 ? p.rings.colorInner : p.rings.colorOuter;
                        setCell(c, r, ch, color, ringZ);
                    }
                }
            }
        }

        const boundC = Math.ceil(radiusCols + 1);
        const boundR = Math.ceil(radiusCols * aspectRatio + 1);
        for (let r = Math.floor(pRow - boundR); r <= Math.ceil(pRow + boundR); r++) {
            for (let c = Math.floor(pCol - boundC); c <= Math.ceil(pCol + boundC); c++) {
                const dx = (c - pCol) / radiusCols;
                const dy = ((r - pRow) / aspectRatio) / radiusCols;
                const d2 = dx * dx + dy * dy;
                if (d2 <= 1.0) {
                    const dz = Math.sqrt(1.0 - d2);
                    const sphereZ = pz + dz * radiusCols;
                    let ndotl = dx * lx + dy * ly + dz * lz;
                    let lightIntensity = Math.max(0.08, Math.min(1, (ndotl + 0.35) / 1.35));
                    if (p.banded) {
                        const band = Math.sin(dy * 9 + time * 0.8) * 0.14;
                        lightIntensity = Math.max(0.05, Math.min(1, lightIntensity + band));
                    }
                    const charIdx = Math.min(
                        p.chars.length - 1,
                        Math.floor((1 - lightIntensity) * p.chars.length)
                    );
                    const colorIdx = Math.min(
                        p.colors.length - 1,
                        Math.floor(lightIntensity * p.colors.length)
                    );
                    setCell(c, r, p.chars[charIdx], p.colors[colorIdx], sphereZ);
                }
            }
        }

        if (p.hasMoon) {
            const moonAngle = time * 3.4;
            const moonDist = radiusCols * 2.1;
            const mc = Math.round(pCol + Math.cos(moonAngle) * moonDist);
            const mr = Math.round(pRow + Math.sin(moonAngle) * moonDist * 0.45 * aspectRatio);
            const mz = pz + Math.sin(moonAngle) * moonDist;
            setCell(mc, mr, 'o', '#6d28d9', mz);
        }
    }

    let lastTime = performance.now();

    function frame(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        const time = now * 0.001;

        mouse.x += (mouse.targetX - mouse.x) * 0.06;
        mouse.y += (mouse.targetY - mouse.y) * 0.06;

        charBuffer.fill(' ');
        colorBuffer.fill('');
        depthBuffer.fill(-9999);

        const cellW = config.cellSize * 0.65;
        const cellH = config.cellSize;
        const aspectRatio = cellW / cellH;

        const centerCol = Math.floor(cols * 0.5 + mouse.x * 4);
        const centerRow = Math.floor(rows * 0.5 + mouse.y * 3);
        const maxOrbitPx = Math.min(width * 0.46, (height * 0.44) / config.tiltY);
        const maxOrbitCols = maxOrbitPx / cellW;
        const minDimPx = Math.min(width, height);

        renderStarfield(time, dt);

        if (config.showOrbits) {
            for (let i = 0; i < PLANETS.length; i++) {
                renderOrbit(centerCol, centerRow, PLANETS[i].orbitFactor * maxOrbitCols, aspectRatio);
            }
        }

        const sunRadiusCols = Math.max(3.2, (minDimPx * 0.055) / cellW);
        renderSun(centerCol, centerRow, sunRadiusCols, aspectRatio, time);

        for (let i = 0; i < PLANETS.length; i++) {
            const p = PLANETS[i];
            p.angle += p.speed * 0.35 * config.speedMultiplier * dt;
            renderPlanet(p, centerCol, centerRow, maxOrbitCols, minDimPx, cellW, aspectRatio, time);
        }

        ctx.clearRect(0, 0, width, height);
        ctx.font = '600 ' + config.cellSize + 'px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
        ctx.textBaseline = 'top';

        let currentColor = '';
        for (let r = 0; r < rows; r++) {
            const y = r * cellH;
            const rowOffset = r * cols;
            for (let c = 0; c < cols; c++) {
                const idx = rowOffset + c;
                const ch = charBuffer[idx];
                if (ch === ' ') continue;
                const color = colorBuffer[idx];
                if (color !== currentColor) {
                    ctx.fillStyle = color;
                    currentColor = color;
                }
                ctx.fillText(ch, c * cellW, y);
            }
        }

        requestAnimationFrame(frame);
    }

    window.addEventListener('mousemove', function (e) {
        mouse.targetX = (e.clientX / Math.max(1, width) - 0.5) * 2;
        mouse.targetY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    });

    window.addEventListener('resize', resize);

    let started = false;
    function startAnimation() {
        if (started) return;
        started = true;
        resize();
        lastTime = performance.now();
        requestAnimationFrame(frame);
    }

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        startAnimation();
    } else {
        window.addEventListener('DOMContentLoaded', startAnimation);
    }

    window.addEventListener('load', function () {
        resize();
        startAnimation();
    });
})();
