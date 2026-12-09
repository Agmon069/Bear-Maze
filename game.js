/**
 * CARNIVAL MADNESS — PETUALANGAN LABIRIN PINKY SI BERUANG PINK
 * Game Labirin 3D Karnival (WebGL 3D & Web Audio API)
 *
 * Kontrol Gerak:
 * - W (atau Panah Atas) : Tekan sekali untuk maju 1 petak, tahan untuk maju terus
 * - A (atau Panah Kiri / Q) : Menoleh ke Kiri (90°)
 * - D (atau Panah Kanan / E) : Menoleh ke Kanan (90°)
 * - S (atau Panah Bawah) : Putar balik ke Belakang (180°)
 * - M : Buka / Tutup Peta Labirin
 * - F : Mode Layar Penuh (Fullscreen)
 *
 * Fitur:
 * - Dunia 3D warna-warni & horor karnival
 * - Model 3D "Pinky si Beruang Pink" (telinga bulat, pipi merona, pita, perut krem, ekor pom-pom)
 * - Misi 3 Kunci Pelangi (Mint, Madu, Stroberi) untuk membuka Pintu Kejutan
 * - Peta Radar Mini penuh warna dengan kompas N-E-S-W
 * - Musik Kotak Musik (Music Box) ceria & SFX lucu menggunakan Web Audio API murni
 */

(function () {
    "use strict";

    // ==========================================
    // 1. HELPER & DOM REFERENCES
    // ==========================================
    const $ = (id) => document.getElementById(id);

    const canvas = $("gameCanvas");
    const minimapCanvas = $("minimapCanvas");
    const minimapCtx = minimapCanvas.getContext("2d");

    // UI Elements
    const keySlot1 = $("keySlot1");
    const keySlot2 = $("keySlot2");
    const keySlot3 = $("keySlot3");
    const keySlot4 = $("keySlot4");
    const keysCountLabel = document.querySelector(".keys-container .hud-label");
    const heartbeatCard = $("heartbeatCard");
    const heartIcon = $("heartIcon");
    const bpmValue = $("bpmValue");
    const hudFacingText = $("hudFacingText");
    const survivalTimerEl = $("survivalTimer");
    const monsterTicker = $("monsterTicker");
    const tickerText = $("tickerText");
    const playerStatusEl = $("playerStatus");
    const playerFacingText = $("playerFacingText");
    const monsterDistanceText = $("monsterDistanceText");
    const playerCoordsEl = $("playerCoords");
    const vignetteOverlay = $("vignetteOverlay");
    const jumpscareOverlay = $("jumpscareOverlay");
    const canvasWrap = $("canvasWrap");
    const gameToast = $("gameToast");
    const interactionPrompt = $("interactionPrompt");
    const minimapOverlay = $("minimapOverlay");

    // Screens
    const startScreen = $("startScreen");
    const gameOverScreen = $("gameOverScreen");
    const victoryScreen = $("victoryScreen");

    // Cheat Menu Elements
    const cheatBtn = $("cheatBtn");
    const cheatAuthModal = $("cheatAuthModal");
    const cheatAuthForm = $("cheatAuthForm");
    const cheatPasswordInput = $("cheatPasswordInput");
    const toggleCheatPassBtn = $("toggleCheatPassBtn");
    const cheatAuthError = $("cheatAuthError");
    const cancelCheatAuthBtn = $("cancelCheatAuthBtn");
    const cheatMenuModal = $("cheatMenuModal");
    const cheatGodMode = $("cheatGodMode");
    const cheatInvisible = $("cheatInvisible");
    const cheatFreezeBear = $("cheatFreezeBear");
    const cheatSpeedBoost = $("cheatSpeedBoost");
    const cheatFullMap = $("cheatFullMap");
    const cheatGetAllKeysBtn = $("cheatGetAllKeysBtn");
    const cheatTeleportExitBtn = $("cheatTeleportExitBtn");
    const cheatInstantWinBtn = $("cheatInstantWinBtn");
    const cheatResetBtn = $("cheatResetBtn");
    const closeCheatMenuBtn = $("closeCheatMenuBtn");

    // Buttons & Difficulty Controls
    const startGameBtn = $("startGameBtn");
    const restartBtn = $("restartBtn");
    const playAgainBtn = $("playAgainBtn");
    const goChangeDiffBtn = $("goChangeDiffBtn");
    const vicChangeDiffBtn = $("vicChangeDiffBtn");
    const changeDiffBtn = $("changeDiffBtn");
    const hudDifficultyBtn = $("hudDifficultyBtn");
    const muteButton = $("muteButton");
    const muteIconImg = $("muteIconImg");
    const muteLabel = $("muteLabel");
    const mapToggleBtn = $("mapToggleBtn");
    const fullscreenBtn = $("fullscreenBtn");
    const quickRestartBtn = $("quickRestartBtn");
    const howToPlayBtn = $("howToPlayBtn");
    const gameShell = document.querySelector(".game-shell");
    const radarBox = document.querySelector(".persona-radar-box");
    const diffCards = document.querySelectorAll(".diff-card");
    const missionStep1 = $("missionStep1");
    const missionStep2 = $("missionStep2");
    const missionStep3 = $("missionStep3");
    const gameOverDesc = $("gameOverDesc");
    const victoryDesc = $("victoryDesc");

    // Stats display
    const goKeysFound = $("goKeysFound");
    const goSurvivalTime = $("goSurvivalTime");
    const vicTotalKeys = $("vicTotalKeys");
    const vicTime = $("vicTime");
    const vicBestTime = $("vicBestTime");

    const BEST_TIME_KEY = "carnivalMadnessBestTime";

    const DIFFICULTY_CONFIGS = {
        easy: {
            id: "easy",
            label: "🌸 EASY",
            keysRequired: 2,
            lethalHug: false,
            relentlessChase: false,
            alwaysFastHeartbeat: false,
            bonusKeyAfterThree: false,
            randomJumpscares: false,
            chaseStep: 0.72,
            patrolStep: 1.15,
            chaseAnim: 0.36,
            patrolAnim: 0.54,
            losRange: 11,
            horrorLevel: 0,
            mapCornerVignette: 0,
            clearColor: [0.16, 0.10, 0.12],
            lightColor: [1.0, 0.93, 0.88],
            lightBase: 0.92,
            flickerAmp: 0.10,
            ambientColor: [0.36, 0.30, 0.31],
            fogColor: [0.16, 0.10, 0.12],
            fogDensity: 0.030
        },
        normal: {
            id: "normal",
            label: "🧸 NORMAL",
            keysRequired: 3,
            lethalHug: true,
            relentlessChase: false,
            alwaysFastHeartbeat: false,
            bonusKeyAfterThree: false,
            randomJumpscares: false,
            chaseStep: 0.65,
            patrolStep: 1.05,
            chaseAnim: 0.32,
            patrolAnim: 0.48,
            losRange: 12,
            horrorLevel: 0,
            mapCornerVignette: 0,
            clearColor: [0.14, 0.09, 0.10],
            lightColor: [0.96, 0.88, 0.84],
            lightBase: 0.82,
            flickerAmp: 0.12,
            ambientColor: [0.30, 0.25, 0.26],
            fogColor: [0.14, 0.09, 0.10],
            fogDensity: 0.038
        },
        hard: {
            id: "hard",
            label: "🩸 HARD",
            keysRequired: 3,
            lethalHug: true,
            relentlessChase: false,
            alwaysFastHeartbeat: false,
            bonusKeyAfterThree: false,
            randomJumpscares: false,
            chaseStep: 0.50,
            patrolStep: 0.84,
            chaseAnim: 0.25,
            patrolAnim: 0.38,
            losRange: 12,
            horrorLevel: 1,
            mapCornerVignette: 0.94,
            clearColor: [0.06, 0.025, 0.035],
            lightColor: [0.94, 0.78, 0.75],
            lightBase: 0.68,
            flickerAmp: 0.16,
            ambientColor: [0.14, 0.09, 0.10],
            fogColor: [0.06, 0.025, 0.035],
            fogDensity: 0.085
        },
        veryhard: {
            id: "veryhard",
            label: "💀 VERY HARD",
            keysRequired: 3,
            lethalHug: true,
            relentlessChase: true,
            alwaysFastHeartbeat: true,
            bonusKeyAfterThree: true,
            randomJumpscares: true,
            chaseStep: 0.42,
            patrolStep: 0.72,
            chaseAnim: 0.21,
            patrolAnim: 0.33,
            losRange: 14,
            horrorLevel: 2,
            mapCornerVignette: 1.0,
            clearColor: [0.012, 0.004, 0.006],
            lightColor: [0.85, 0.56, 0.54],
            lightBase: 0.36,
            flickerAmp: 0.30,
            ambientColor: [0.028, 0.014, 0.018],
            fogColor: [0.012, 0.004, 0.006],
            fogDensity: 0.195
        }
    };

    // Session Cheat Password (regenerated randomly every page reload, never persisted)
    function generateSessionCheatPassword() {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let code = "";
        if (window.crypto && window.crypto.getRandomValues) {
            const arr = new Uint32Array(6);
            window.crypto.getRandomValues(arr);
            for (let i = 0; i < 6; i++) {
                code += chars[arr[i] % chars.length];
            }
        } else {
            for (let i = 0; i < 6; i++) {
                code += chars[Math.floor(Math.random() * chars.length)];
            }
        }
        return `PINKY-${code}`;
    }

    const SESSION_CHEAT_PASSWORD = generateSessionCheatPassword();
    let cheatUnlocked = false;
    const cheatState = {
        godMode: false,
        invisible: false,
        freezeBear: false,
        speedBoost: false,
        fullMap: false
    };

    console.info(
        "%c🔐 [Carnival Madness] Sandi Cheat Sesi Ini (berubah tiap reload): " + SESSION_CHEAT_PASSWORD,
        "color: #f472b6; font-weight: bold; font-size: 13px; background: #2b1920; padding: 4px 8px; border-radius: 6px;"
    );

    // Direction Constants: 0: NORTH, 1: EAST, 2: SOUTH, 3: WEST
    const DIR_NORTH = 0;
    const DIR_EAST = 1;
    const DIR_SOUTH = 2;
    const DIR_WEST = 3;

    const DIR_NAMES = ["UTARA (N)", "TIMUR (E)", "SELATAN (S)", "BARAT (W)"];

    // Delta [dr, dc] for each direction
    const DIR_DELTAS = [
        [-1, 0], // NORTH (-Z)
        [0, 1],  // EAST (+X)
        [1, 0],  // SOUTH (+Z)
        [0, -1]  // WEST (-X)
    ];

    // Angles for camera yaw (in radians, camera looks down -Z)
    const DIR_ANGLES = [
        0,
        Math.PI * 0.5,
        Math.PI,
        Math.PI * 1.5
    ];

    // Angles for Pinky the Bear yaw (in radians, bear snout faces +Z)
    const MONSTER_DIR_YAWS = [
        Math.PI,
        Math.PI * 0.5,
        0,
        Math.PI * 1.5
    ];

    // ==========================================
    // 2. MAT4 3D MATRIX MATHEMATICS
    // ==========================================
    const Mat4 = {
        create: () => new Float32Array(16),

        identity: (out) => {
            out.fill(0);
            out[0] = out[5] = out[10] = out[15] = 1;
            return out;
        },

        perspective: (out, fovy, aspect, near, far) => {
            const f = 1.0 / Math.tan(fovy / 2);
            const nf = 1 / (near - far);
            out.fill(0);
            out[0] = f / aspect;
            out[5] = f;
            out[10] = (far + near) * nf;
            out[11] = -1;
            out[14] = (2 * far * near) * nf;
            return out;
        },

        lookAt: (out, eye, center, up) => {
            let x0, x1, x2, y0, y1, y2, z0, z1, z2, len;
            const eyex = eye[0], eyey = eye[1], eyez = eye[2];
            const upx = up[0], upy = up[1], upz = up[2];
            const centerx = center[0], centery = center[1], centerz = center[2];

            z0 = eyex - centerx;
            z1 = eyey - centery;
            z2 = eyez - centerz;
            len = 1 / Math.hypot(z0, z1, z2);
            z0 *= len; z1 *= len; z2 *= len;

            x0 = upy * z2 - upz * z1;
            x1 = upz * z0 - upx * z2;
            x2 = upx * z1 - upy * z0;
            len = Math.hypot(x0, x1, x2);
            if (!len) { x0 = 0; x1 = 0; x2 = 0; }
            else { len = 1 / len; x0 *= len; x1 *= len; x2 *= len; }

            y0 = z1 * x2 - z2 * x1;
            y1 = z2 * x0 - z0 * x2;
            y2 = z0 * x1 - z1 * x0;
            len = Math.hypot(y0, y1, y2);
            if (!len) { y0 = 0; y1 = 0; y2 = 0; }
            else { len = 1 / len; y0 *= len; y1 *= len; y2 *= len; }

            out[0] = x0; out[1] = y0; out[2] = z0; out[3] = 0;
            out[4] = x1; out[5] = y1; out[6] = z1; out[7] = 0;
            out[8] = x2; out[9] = y2; out[10] = z2; out[11] = 0;
            out[12] = -(x0 * eyex + x1 * eyey + x2 * eyez);
            out[13] = -(y0 * eyex + y1 * eyey + y2 * eyez);
            out[14] = -(z0 * eyex + z1 * eyey + z2 * eyez);
            out[15] = 1;
            return out;
        },

        multiply: (out, a, b) => {
            const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
            const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
            const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
            const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

            let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
            out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
            out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
            out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
            out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

            b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
            out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
            out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
            out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
            out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

            b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
            out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
            out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
            out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
            out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

            b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
            out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
            out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
            out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
            out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
            return out;
        },

        translate: (out, a, v) => {
            const x = v[0], y = v[1], z = v[2];
            if (a === out) {
                out[12] = a[0] * x + a[4] * y + a[8] * z + a[12];
                out[13] = a[1] * x + a[5] * y + a[9] * z + a[13];
                out[14] = a[2] * x + a[6] * y + a[10] * z + a[14];
                out[15] = a[3] * x + a[7] * y + a[11] * z + a[15];
            } else {
                for (let i = 0; i < 12; i++) out[i] = a[i];
                out[12] = a[0] * x + a[4] * y + a[8] * z + a[12];
                out[13] = a[1] * x + a[5] * y + a[9] * z + a[13];
                out[14] = a[2] * x + a[6] * y + a[10] * z + a[14];
                out[15] = a[3] * x + a[7] * y + a[11] * z + a[15];
            }
            return out;
        },

        rotateX: (out, a, rad) => {
            const s = Math.sin(rad), c = Math.cos(rad);
            const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
            const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
            if (a !== out) {
                out[0] = a[0]; out[1] = a[1]; out[2] = a[2]; out[3] = a[3];
                out[12] = a[12]; out[13] = a[13]; out[14] = a[14]; out[15] = a[15];
            }
            out[4] = a10 * c + a20 * s;
            out[5] = a11 * c + a21 * s;
            out[6] = a12 * c + a22 * s;
            out[7] = a13 * c + a23 * s;
            out[8] = a20 * c - a10 * s;
            out[9] = a21 * c - a11 * s;
            out[10] = a22 * c - a12 * s;
            out[11] = a23 * c - a13 * s;
            return out;
        },

        rotateY: (out, a, rad) => {
            const s = Math.sin(rad), c = Math.cos(rad);
            const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
            const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
            if (a !== out) {
                out[4] = a[4]; out[5] = a[5]; out[6] = a[6]; out[7] = a[7];
                out[12] = a[12]; out[13] = a[13]; out[14] = a[14]; out[15] = a[15];
            }
            out[0] = a00 * c - a20 * s;
            out[1] = a01 * c - a21 * s;
            out[2] = a02 * c - a22 * s;
            out[3] = a03 * c - a23 * s;
            out[8] = a00 * s + a20 * c;
            out[9] = a01 * s + a21 * c;
            out[10] = a02 * s + a22 * c;
            out[11] = a03 * s + a23 * c;
            return out;
        },

        rotateZ: (out, a, rad) => {
            const s = Math.sin(rad), c = Math.cos(rad);
            const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
            const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
            if (a !== out) {
                out[8] = a[8]; out[9] = a[9]; out[10] = a[10]; out[11] = a[11];
                out[12] = a[12]; out[13] = a[13]; out[14] = a[14]; out[15] = a[15];
            }
            out[0] = a00 * c + a10 * s;
            out[1] = a01 * c + a11 * s;
            out[2] = a02 * c + a12 * s;
            out[3] = a03 * c + a13 * s;
            out[4] = a10 * c - a00 * s;
            out[5] = a11 * c - a01 * s;
            out[6] = a12 * c - a02 * s;
            out[7] = a13 * c - a03 * s;
            return out;
        },

        scale: (out, a, v) => {
            const x = v[0], y = v[1], z = v[2];
            out[0] = a[0] * x; out[1] = a[1] * x; out[2] = a[2] * x; out[3] = a[3] * x;
            out[4] = a[4] * y; out[5] = a[5] * y; out[6] = a[6] * y; out[7] = a[7] * y;
            out[8] = a[8] * z; out[9] = a[9] * z; out[10] = a[10] * z; out[11] = a[11] * z;
            out[12] = a[12]; out[13] = a[13]; out[14] = a[14]; out[15] = a[15];
            return out;
        }
    };

    // ==========================================
    // 3. PLAYFUL KIDS SOUND SYNTHESIZER (WEB AUDIO API)
    // ==========================================
    class DungeonAudio {
        constructor() {
            this.ctx = null;
            this.muted = false;
            this.ambientGain = null;
            this.ambientFilter = null;
            this.ambientLfo = null;
            this.ambientOscs = [];
            this.chimeTimer = null;
            this.noiseBuffer = null;
            this.stepFoot = false;
            this.melodyStep = 0;
            this.horrorLevel = 0; // 0: Easy/Normal, 1: Hard, 2: Very Hard

            this.bgmBuffer = null;
            this.reversedBgmBuffer = null;
            this.clickBuffer = null;
            this.assetsLoadingStarted = false;

            this.bgmSource = null;
            this.bgmPreGain = null;
            this.bgmShaper = null;
            this.bgmToneFilter = null;
            this.bgmGain = null;
            this.bgmActiveMode = null;
            this.distortionHardCurve = null;
            this.distortionVeryHardCurve = null;
        }

        makeDistortionCurve(amount = 20) {
            const samples = 44100;
            const curve = new Float32Array(samples);
            const deg = Math.PI / 180;
            for (let i = 0; i < samples; i++) {
                const x = (i * 2) / samples - 1;
                curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
            }
            return curve;
        }

        createReversedBuffer(srcBuffer) {
            if (!srcBuffer || !this.ctx) return null;
            const rev = this.ctx.createBuffer(
                srcBuffer.numberOfChannels,
                srcBuffer.length,
                srcBuffer.sampleRate
            );
            for (let ch = 0; ch < srcBuffer.numberOfChannels; ch++) {
                const src = srcBuffer.getChannelData(ch);
                const dst = rev.getChannelData(ch);
                const len = src.length;
                for (let i = 0; i < len; i++) {
                    dst[i] = src[len - 1 - i];
                }
            }
            return rev;
        }

        decodeAudioSafe(dataUrl) {
            if (!this.ctx || !dataUrl || !dataUrl.includes(",")) return Promise.resolve(null);
            try {
                const b64 = dataUrl.split(",")[1];
                const bin = atob(b64);
                const len = bin.length;
                const bytes = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    bytes[i] = bin.charCodeAt(i);
                }
                return new Promise((resolve) => {
                    const p = this.ctx.decodeAudioData(
                        bytes.buffer,
                        (buf) => resolve(buf),
                        () => resolve(null)
                    );
                    if (p && typeof p.catch === "function") {
                        p.catch(() => resolve(null));
                    }
                });
            } catch (e) {
                console.warn("Audio decode error:", e);
                return Promise.resolve(null);
            }
        }

        ensureBgmGraph() {
            if (!this.ctx || this.bgmGain) return;
            this.bgmPreGain = this.ctx.createGain();
            this.bgmShaper = this.ctx.createWaveShaper();
            this.bgmShaper.oversample = "4x";
            this.bgmToneFilter = this.ctx.createBiquadFilter();
            this.bgmToneFilter.type = "lowpass";
            this.bgmToneFilter.Q.setValueAtTime(0.8, this.ctx.currentTime);
            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.setValueAtTime(this.muted ? 0.0001 : 0.30, this.ctx.currentTime);

            this.bgmPreGain.connect(this.bgmShaper);
            this.bgmShaper.connect(this.bgmToneFilter);
            this.bgmToneFilter.connect(this.bgmGain);
            this.bgmGain.connect(this.ctx.destination);

            this.distortionHardCurve = this.makeDistortionCurve(22);
            this.distortionVeryHardCurve = this.makeDistortionCurve(38);
        }

        loadAudioAssets() {
            if (this.assetsLoadingStarted || !this.ctx) return;
            this.assetsLoadingStarted = true;
            const assets = window.BEAR_MAZE_AUDIO_ASSETS;
            if (!assets) return;

            this.ensureBgmGraph();

            if (assets.click) {
                this.decodeAudioSafe(assets.click).then((buf) => {
                    if (buf) this.clickBuffer = buf;
                });
            }

            if (assets.bgm) {
                this.decodeAudioSafe(assets.bgm).then((buf) => {
                    if (!buf) return;
                    this.bgmBuffer = buf;
                    this.reversedBgmBuffer = this.createReversedBuffer(buf);
                    this.stopSynthAmbient();
                    this.restartBgmForDifficulty();
                });
            }
        }

        stopSynthAmbient() {
            if (this.chimeTimer) {
                clearTimeout(this.chimeTimer);
                this.chimeTimer = null;
            }
            if (this.ambientLfo) {
                try { this.ambientLfo.stop(); } catch (e) {}
                this.ambientLfo = null;
            }
            this.ambientOscs.forEach((osc) => {
                try { osc.stop(); } catch (e) {}
            });
            this.ambientOscs = [];
            if (this.ambientGain && this.ctx) {
                try {
                    this.ambientGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
                } catch (e) {}
            }
        }

        getTargetBgmParams(level, monsterState = "PATROL") {
            if (level === 2) {
                return {
                    reverse: true,
                    playbackRate: 0.66,
                    preGain: 2.5,
                    curve: this.distortionVeryHardCurve,
                    filterFreq: monsterState === "CHASE" ? 1550 : 1200,
                    gain: monsterState === "CHASE" ? 0.34 : 0.28
                };
            }
            if (level === 1) {
                return {
                    reverse: true,
                    playbackRate: 0.78,
                    preGain: 1.8,
                    curve: this.distortionHardCurve,
                    filterFreq: monsterState === "CHASE" ? 1950 : 1550,
                    gain: monsterState === "CHASE" ? 0.32 : 0.25
                };
            }
            return {
                reverse: false,
                playbackRate: 1.0,
                preGain: 1.0,
                curve: null,
                filterFreq: 18000,
                gain: monsterState === "CHASE" ? 0.36 : 0.30
            };
        }

        restartBgmForDifficulty() {
            if (!this.ctx || !this.bgmBuffer) return;
            this.ensureBgmGraph();

            if (this.bgmSource) {
                try { this.bgmSource.stop(); } catch (e) {}
                try { this.bgmSource.disconnect(); } catch (e) {}
                this.bgmSource = null;
            }

            const now = this.ctx.currentTime;
            const params = this.getTargetBgmParams(this.horrorLevel, "PATROL");
            const buf = params.reverse ? (this.reversedBgmBuffer || this.bgmBuffer) : this.bgmBuffer;

            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            src.loop = true;
            src.playbackRate.setValueAtTime(params.playbackRate, now);

            this.bgmPreGain.gain.setValueAtTime(params.preGain, now);
            this.bgmShaper.curve = params.curve;
            this.bgmToneFilter.frequency.setValueAtTime(params.filterFreq, now);

            const targetGain = this.muted ? 0.0001 : params.gain;
            this.bgmGain.gain.setValueAtTime(0.0001, now);
            this.bgmGain.gain.linearRampToValueAtTime(targetGain, now + 0.16);

            src.connect(this.bgmPreGain);
            src.start(0);
            this.bgmSource = src;
            this.bgmActiveMode = this.horrorLevel;
        }

        setDifficulty(diff) {
            this.horrorLevel = (diff === "veryhard") ? 2 : (diff === "hard" ? 1 : 0);
            if (!this.ctx) return;

            if (this.bgmBuffer) {
                if (this.bgmActiveMode !== this.horrorLevel || !this.bgmSource) {
                    this.restartBgmForDifficulty();
                }
                return;
            }

            if (this.ambientOscs.length === 0) return;

            const now = this.ctx.currentTime;
            const freqs = this.horrorLevel === 2
                ? [64.8, 97.5, 139.2, 154.8]
                : (this.horrorLevel === 1
                    ? [65.41, 98.00, 138.59, 155.56]
                    : [130.81, 196.00, 261.63, 329.63]);

            this.ambientOscs.forEach((osc, idx) => {
                if (freqs[idx] !== undefined) {
                    osc.frequency.setTargetAtTime(freqs[idx], now, 0.35);
                }
                osc.type = this.horrorLevel > 0
                    ? (idx % 2 === 0 ? "sawtooth" : "triangle")
                    : (idx % 2 === 0 ? "sine" : "triangle");
            });

            if (this.ambientLfo) {
                this.ambientLfo.frequency.setTargetAtTime(this.horrorLevel > 0 ? 0.25 : 0.12, now, 0.3);
            }
        }

        init() {
            if (this.ctx) return;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
            this.initNoiseBuffer();
            this.loadAudioAssets();
            if (!window.BEAR_MAZE_AUDIO_ASSETS || !window.BEAR_MAZE_AUDIO_ASSETS.bgm) {
                this.startAmbientMusic();
                this.startChimeLoop();
            }
        }

        resume() {
            if (this.ctx && this.ctx.state === "suspended") {
                this.ctx.resume();
            }
        }

        initNoiseBuffer() {
            if (!this.ctx || this.noiseBuffer) return;
            const bufferSize = Math.floor(this.ctx.sampleRate * 1.5);
            this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const output = this.noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }
        }

        getNoiseBuffer() {
            if (!this.noiseBuffer && this.ctx) {
                this.initNoiseBuffer();
            }
            return this.noiseBuffer;
        }

        toggleMute() {
            this.muted = !this.muted;
            if (this.ctx) {
                const now = this.ctx.currentTime;
                if (this.ambientGain) {
                    const targetVol = this.muted ? 0.0001 : 0.09;
                    this.ambientGain.gain.setValueAtTime(targetVol, now);
                }
                if (this.bgmGain) {
                    const params = this.getTargetBgmParams(this.horrorLevel, "PATROL");
                    const targetBgmVol = this.muted ? 0.0001 : params.gain;
                    this.bgmGain.gain.setTargetAtTime(targetBgmVol, now, 0.05);
                }
            }
            return this.muted;
        }

        startAmbientMusic() {
            if (!this.ctx || this.ambientGain) return;
            try {
                this.ambientGain = this.ctx.createGain();
                this.ambientGain.gain.setValueAtTime(this.muted ? 0.0001 : 0.09, this.ctx.currentTime);

                this.ambientFilter = this.ctx.createBiquadFilter();
                this.ambientFilter.type = "lowpass";
                this.ambientFilter.frequency.setValueAtTime(480, this.ctx.currentTime);
                this.ambientFilter.Q.setValueAtTime(1.2, this.ctx.currentTime);

                // Gentle warm LFO filter sweep
                const lfo = this.ctx.createOscillator();
                const lfoGain = this.ctx.createGain();
                lfo.frequency.setValueAtTime(this.horrorLevel > 0 ? 0.25 : 0.12, this.ctx.currentTime);
                lfoGain.gain.setValueAtTime(140, this.ctx.currentTime);
                lfo.connect(lfoGain);
                lfoGain.connect(this.ambientFilter.frequency);
                lfo.start();
                this.ambientLfo = lfo;

                const chordFrequencies = this.horrorLevel === 2
                    ? [64.8, 97.5, 139.2, 154.8]
                    : (this.horrorLevel === 1
                        ? [65.41, 98.00, 138.59, 155.56]
                        : [130.81, 196.00, 261.63, 329.63]);

                chordFrequencies.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const oscGain = this.ctx.createGain();
                    osc.type = this.horrorLevel > 0
                        ? (idx % 2 === 0 ? "sawtooth" : "triangle")
                        : (idx % 2 === 0 ? "sine" : "triangle");
                    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

                    const vol = (idx === 0) ? 0.22 : 0.14;
                    oscGain.gain.setValueAtTime(vol, this.ctx.currentTime);

                    osc.connect(oscGain);
                    oscGain.connect(this.ambientFilter);
                    osc.start();
                    this.ambientOscs.push(osc);
                });

                this.ambientFilter.connect(this.ambientGain);
                this.ambientGain.connect(this.ctx.destination);
            } catch (e) {
                console.warn("Ambient music error", e);
            }
        }

        startChimeLoop() {
            if (this.chimeTimer) return;
            const scheduleNext = () => {
                const delay = 1800 + Math.random() * 2200; // Cheerful toy music box notes every 1.8 - 4.0s
                this.chimeTimer = setTimeout(() => {
                    this.playEerieChime();
                    scheduleNext();
                }, delay);
            };
            scheduleNext();
        }

        playEerieChime() {
            if (this.muted || !this.ctx || this.ctx.state === "suspended" || this.bgmBuffer) return;
            try {
                const now = this.ctx.currentTime;
                const isHorror = this.horrorLevel > 0;
                const scale = isHorror
                    ? [392.00, 415.30, 493.88, 523.25, 554.37, 622.25]
                    : [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
                const freq = scale[this.melodyStep % scale.length];
                this.melodyStep = (this.melodyStep + 1 + Math.floor(Math.random() * 2)) % scale.length;

                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc1.type = "sine";
                osc1.frequency.setValueAtTime(freq, now);

                osc2.type = "triangle";
                osc2.frequency.setValueAtTime(isHorror ? freq * 1.414 : freq * 2.0, now);

                const baseVol = isHorror ? 0.048 : 0.055;
                const dur = isHorror ? 2.1 : 1.4;
                gain.gain.setValueAtTime(0.001, now);
                gain.gain.linearRampToValueAtTime(baseVol, now + 0.025);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

                osc1.connect(gain);
                osc2.connect(gain);
                gain.connect(this.ctx.destination);

                osc1.start(now);
                osc2.start(now);
                osc1.stop(now + dur + 0.05);
                osc2.stop(now + dur + 0.05);
            } catch (e) {}
        }

        updateAmbience(monsterState, distTiles) {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            if (this.bgmBuffer && this.bgmToneFilter && this.bgmGain) {
                const params = this.getTargetBgmParams(this.horrorLevel, monsterState);
                this.bgmToneFilter.frequency.setTargetAtTime(params.filterFreq, now, 0.4);
                this.bgmGain.gain.setTargetAtTime(params.gain, now, 0.35);
                return;
            }
            if (!this.ambientFilter || !this.ambientGain) return;
            const isHorror = this.horrorLevel > 0;

            if (monsterState === "CHASE") {
                this.ambientFilter.frequency.setTargetAtTime(isHorror ? 920 : 800, now, 0.4);
                this.ambientGain.gain.setTargetAtTime(isHorror ? 0.18 : 0.14, now, 0.3);
            } else if (distTiles < 7) {
                this.ambientFilter.frequency.setTargetAtTime(isHorror ? 520 : 600, now, 0.5);
                this.ambientGain.gain.setTargetAtTime(isHorror ? 0.14 : 0.11, now, 0.4);
            } else {
                this.ambientFilter.frequency.setTargetAtTime(isHorror ? 280 : 450, now, 0.8);
                this.ambientGain.gain.setTargetAtTime(isHorror ? 0.11 : 0.08, now, 0.8);
            }
        }

        playClickSample(volume = 0.55) {
            if (!this.ctx || !this.clickBuffer) return false;
            const src = this.ctx.createBufferSource();
            const gain = this.ctx.createGain();
            src.buffer = this.clickBuffer;
            gain.gain.setValueAtTime(volume, this.ctx.currentTime);
            src.connect(gain);
            gain.connect(this.ctx.destination);
            src.start(0);
            return true;
        }

        playButtonClick() {
            if (this.muted) return;
            if (!this.ctx) this.init();
            if (!this.ctx) return;
            this.resume();

            if (this.playClickSample(0.55)) return;

            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(980, now + 0.055);

            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.07);
        }

        playButtonHover() {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(1150, now);
            gain.gain.setValueAtTime(0.025, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.035);
        }

        playUiConfirm() {
            if (this.muted) return;
            if (!this.ctx) this.init();
            if (!this.ctx) return;
            this.resume();
            this.playClickSample(0.45);
            const now = this.ctx.currentTime;
            const chord = [523.25, 659.25, 783.99, 1046.50]; // Happy C5-E5-G5-C6 arpeggio
            chord.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                const time = now + idx * 0.045;
                osc.type = "triangle";
                osc.frequency.setValueAtTime(freq, time);
                gain.gain.setValueAtTime(0.15, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(time);
                osc.stop(time + 0.26);
            });
        }

        playStepSound() {
            if (this.muted || !this.ctx) return;
            this.resume();
            const now = this.ctx.currentTime;
            this.stepFoot = !this.stepFoot;
            const isHorror = this.horrorLevel > 0;

            const tapOsc = this.ctx.createOscillator();
            const tapGain = this.ctx.createGain();
            tapOsc.type = "triangle";
            tapOsc.frequency.setValueAtTime(isHorror ? (this.stepFoot ? 190 : 165) : (this.stepFoot ? 340 : 300), now);
            tapOsc.frequency.exponentialRampToValueAtTime(isHorror ? 78 : 140, now + 0.06);

            tapGain.gain.setValueAtTime(isHorror ? 0.20 : 0.24, now);
            tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

            tapOsc.connect(tapGain);
            tapGain.connect(this.ctx.destination);
            tapOsc.start(now);
            tapOsc.stop(now + 0.075);

            const noiseBuf = this.getNoiseBuffer();
            if (noiseBuf) {
                const noise = this.ctx.createBufferSource();
                noise.buffer = noiseBuf;
                const noiseFilter = this.ctx.createBiquadFilter();
                noiseFilter.type = "bandpass";
                noiseFilter.frequency.setValueAtTime(isHorror ? (this.stepFoot ? 1100 : 950) : (this.stepFoot ? 1900 : 1650), now);
                noiseFilter.Q.setValueAtTime(isHorror ? 1.8 : 2.5, now);

                const noiseGain = this.ctx.createGain();
                noiseGain.gain.setValueAtTime(0.14, now);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

                noise.connect(noiseFilter);
                noiseFilter.connect(noiseGain);
                noiseGain.connect(this.ctx.destination);
                noise.start(now);
                noise.stop(now + 0.06);
            }
        }

        playTurnSound() {
            if (this.muted || !this.ctx) return;
            this.resume();
            const now = this.ctx.currentTime;

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(280, now);
            osc.frequency.exponentialRampToValueAtTime(380, now + 0.07);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.09);
        }

        playBump() {
            if (this.muted || !this.ctx) return;
            this.resume();
            const now = this.ctx.currentTime;
            // Cute cartoon boing bump
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(160, now);
            osc.frequency.exponentialRampToValueAtTime(240, now + 0.07);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.16);
            gain.gain.setValueAtTime(0.28, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.18);
        }

        playMonsterFootstep(distance, angleDiff) {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const distVol = Math.max(0, 1.0 - distance / 18.0);
            if (distVol <= 0.01) return;

            const isHorror = this.horrorLevel > 0;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

            osc.type = isHorror ? "triangle" : "sine";
            osc.frequency.setValueAtTime(isHorror ? 92 : 140, now);
            osc.frequency.exponentialRampToValueAtTime(isHorror ? 34 : 75, now + 0.22);

            const vol = distVol * (isHorror ? 0.36 : 0.28);
            gain.gain.setValueAtTime(vol, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (isHorror ? 0.26 : 0.20));

            if (panner) {
                const pan = Math.sin(angleDiff);
                panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);
                osc.connect(gain);
                gain.connect(panner);
                panner.connect(this.ctx.destination);
            } else {
                osc.connect(gain);
                gain.connect(this.ctx.destination);
            }

            osc.start(now);
            osc.stop(now + 0.28);
        }

        playMonsterRoar(distance) {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const distVol = Math.max(0.2, 1.0 - distance / 22.0);

            if (this.horrorLevel > 0) {
                // Eerie horror shriek-growl on Hard / Very Hard
                [240, 355].forEach((baseF, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    const filter = this.ctx.createBiquadFilter();

                    osc.type = idx === 0 ? "sawtooth" : "triangle";
                    osc.frequency.setValueAtTime(baseF, now);
                    osc.frequency.exponentialRampToValueAtTime(baseF * 2.1, now + 0.14);
                    osc.frequency.exponentialRampToValueAtTime(baseF * 0.62, now + 0.55);

                    filter.type = "lowpass";
                    filter.frequency.setValueAtTime(1400, now);

                    gain.gain.setValueAtTime(0.001, now);
                    gain.gain.linearRampToValueAtTime(0.22 * distVol, now + 0.04);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

                    osc.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.6);
                });
                return;
            }

            // Cute teddy bear squeak-squeak greeting ("Pip-pip!")
            [0, 0.14].forEach((offset, idx) => {
                const t = now + offset;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = "triangle";
                const startF = idx === 0 ? 520 : 620;
                osc.frequency.setValueAtTime(startF, t);
                osc.frequency.exponentialRampToValueAtTime(startF * 1.35, t + 0.08);
                osc.frequency.exponentialRampToValueAtTime(startF * 0.9, t + 0.12);

                gain.gain.setValueAtTime(0.24 * distVol, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.14);
            });
        }

        playHeartbeatSound(volume = 0.15) {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const isHorror = this.horrorLevel > 0;
            const mult = isHorror ? 1.25 : 1.0;

            const playThump = (time, freq, gainVal) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, time);
                osc.frequency.exponentialRampToValueAtTime(isHorror ? 34 : 45, time + 0.12);
                gain.gain.setValueAtTime(gainVal * 0.7 * mult, time);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(time);
                osc.stop(time + 0.14);
            };

            playThump(now, isHorror ? 78 : 95, volume);
            playThump(now + 0.13, isHorror ? 64 : 80, volume * 0.72);
        }

        playKeyPickup() {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const notes = this.horrorLevel > 0
                ? [440.00, 523.25, 622.25, 783.99, 932.33]
                : [587.33, 783.99, 987.77, 1174.66, 1567.98];
            notes.forEach((freq, idx) => {
                const noteTime = now + idx * 0.065;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = this.horrorLevel > 0 ? "sine" : "triangle";
                osc.frequency.setValueAtTime(freq, noteTime);
                gain.gain.setValueAtTime(0.16, noteTime);
                gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.42);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(noteTime);
                osc.stop(noteTime + 0.45);
            });
        }

        playDoorUnlocked() {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const notes = this.horrorLevel > 0
                ? [220.00, 261.63, 311.13, 440.00]
                : [392.00, 523.25, 659.25, 783.99];
            notes.forEach((freq, idx) => {
                const t = now + idx * 0.12;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = this.horrorLevel > 0 ? "triangle" : "sine";
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(0.2, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.55);
            });
        }

        playWarmHug() {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const notes = [523.25, 659.25, 783.99];
            notes.forEach((freq, idx) => {
                const t = now + idx * 0.08;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(0.16, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.38);
            });
        }

        playBonusKeySpawn() {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            // Ominous tolling bell + descending dread chord
            [110.0, 155.56, 220.0, 311.13].forEach((freq, idx) => {
                const t = now + idx * 0.09;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = idx % 2 === 0 ? "sawtooth" : "triangle";
                osc.frequency.setValueAtTime(freq, t);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t + 1.1);
                gain.gain.setValueAtTime(0.12, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 1.2);
            });
        }

        playRandomJumpscare(variant = 0) {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const sets = [
                [185.0, 196.0, 392.0, 554.37, 830.61],
                [130.81, 138.59, 277.18, 523.25, 739.99],
                [98.0, 146.83, 207.65, 440.0, 622.25],
                [220.0, 233.08, 466.16, 659.25, 932.33]
            ];
            const freqs = sets[variant % sets.length];
            freqs.forEach((f, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = idx % 2 === 0 ? "sawtooth" : "square";
                osc.frequency.setValueAtTime(f, now);
                osc.frequency.exponentialRampToValueAtTime(f * (variant % 2 === 0 ? 1.35 : 0.65), now + 0.42);
                gain.gain.setValueAtTime(0.09, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.5);
            });

            const noiseBuf = this.getNoiseBuffer();
            if (noiseBuf) {
                const noise = this.ctx.createBufferSource();
                noise.buffer = noiseBuf;
                const filter = this.ctx.createBiquadFilter();
                filter.type = "bandpass";
                filter.frequency.setValueAtTime(1400 + (variant * 300), now);
                const nGain = this.ctx.createGain();
                nGain.gain.setValueAtTime(0.28, now);
                nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
                noise.connect(filter);
                filter.connect(nGain);
                nGain.connect(this.ctx.destination);
                noise.start(now);
                noise.stop(now + 0.42);
            }
        }

        playJumpscare() {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            if (this.horrorLevel > 0) {
                // Dissonant horror sting + filtered noise burst
                const stingFreqs = [146.83, 155.56, 293.66, 415.30, 622.25];
                stingFreqs.forEach((freq) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = "sawtooth";
                    osc.frequency.setValueAtTime(freq, now);
                    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.65);
                    gain.gain.setValueAtTime(0.11, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.72);
                });

                const noiseBuf = this.getNoiseBuffer();
                if (noiseBuf) {
                    const noise = this.ctx.createBufferSource();
                    noise.buffer = noiseBuf;
                    const filter = this.ctx.createBiquadFilter();
                    filter.type = "bandpass";
                    filter.frequency.setValueAtTime(900, now);
                    const nGain = this.ctx.createGain();
                    nGain.gain.setValueAtTime(0.26, now);
                    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
                    noise.connect(filter);
                    filter.connect(nGain);
                    nGain.connect(this.ctx.destination);
                    noise.start(now);
                    noise.stop(now + 0.5);
                }
                return;
            }

            // Cute playful "Gotcha Hug!" melody instead of scary jumpscare
            const notes = [659.25, 587.33, 523.25, 659.25, 523.25];
            notes.forEach((freq, idx) => {
                const t = now + idx * 0.11;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = "triangle";
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(0.22, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.25);
            });
        }

        playVictory() {
            if (this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const chords = [
                [261.63, 329.63, 392.00],
                [349.23, 440.00, 523.25],
                [392.00, 493.88, 587.33],
                [523.25, 659.25, 783.99, 1046.50]
            ];

            chords.forEach((chord, cIdx) => {
                const chordTime = now + cIdx * 0.32;
                const dur = cIdx === chords.length - 1 ? 1.4 : 0.30;
                chord.forEach(freq => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = "triangle";
                    osc.frequency.setValueAtTime(freq, chordTime);
                    gain.gain.setValueAtTime(0.14, chordTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, chordTime + dur);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(chordTime);
                    osc.stop(chordTime + dur + 0.05);
                });
            });
        }
    }

    const audio = new DungeonAudio();

    // ==========================================
    // 4. PROCEDURAL TEXTURE GENERATOR (VINTAGE DUSTY PINK & CREAM STRIPED WALLPAPER)
    // ==========================================
    class TextureGenerator {
        static createCanvasCopy(srcCanvas) {
            const cvs = document.createElement("canvas");
            cvs.width = srcCanvas.width;
            cvs.height = srcCanvas.height;
            const ctx = cvs.getContext("2d");
            ctx.drawImage(srcCanvas, 0, 0);
            return cvs;
        }

        static makeCanvasFromImage(img, size = 512) {
            const cvs = document.createElement("canvas");
            cvs.width = size;
            cvs.height = size;
            const ctx = cvs.getContext("2d");
            ctx.drawImage(img, 0, 0, size, size);
            return cvs;
        }

        static createWallTexture() {
            const cvs = document.createElement("canvas");
            cvs.width = 256; cvs.height = 256;
            const ctx = cvs.getContext("2d");

            // Fallback palette matching uploaded striped wall texture
            const stripeWidths = [22, 16, 26, 20, 18, 26];
            const stripeColors = ["#a85346", "#583a36", "#d89c94", "#6e463e", "#94483e", "#e2aba2"];
            let x = 0;
            let idx = 0;
            while (x < 256) {
                const w = stripeWidths[idx % stripeWidths.length];
                ctx.fillStyle = stripeColors[idx % stripeColors.length];
                ctx.fillRect(x, 0, w, 256);
                x += w;
                idx++;
            }
            return cvs;
        }

        static createBloodyTexture(baseCanvas, surfaceType = "wall", intensity = 1) {
            const cvs = TextureGenerator.createCanvasCopy(baseCanvas);
            const size = cvs.width;
            const s = size / 256;
            const ctx = cvs.getContext("2d");

            // Aged grim wash so blood stands out crisply against walls, floor, and ceiling
            const washAlpha = surfaceType === "wall"
                ? (intensity > 1 ? 0.34 : 0.22)
                : (surfaceType === "floor" ? (intensity > 1 ? 0.36 : 0.24) : (intensity > 1 ? 0.42 : 0.28));
            ctx.fillStyle = `rgba(18, 4, 8, ${washAlpha})`;
            ctx.fillRect(0, 0, size, size);

            const typeOffset = surfaceType === "floor" ? 131 : (surfaceType === "ceiling" ? 277 : 0);
            let seed = (intensity > 1 ? 9137 : 4821) + typeOffset;
            const rand = () => {
                seed = (seed * 1664525 + 1013904223) >>> 0;
                return seed / 4294967296;
            };

            const drawBloodDrip = (x, yStart, length, width, alpha) => {
                const grad = ctx.createLinearGradient(x, yStart, x, yStart + length);
                grad.addColorStop(0, `rgba(122, 6, 16, ${alpha})`);
                grad.addColorStop(0.7, `rgba(86, 4, 12, ${alpha * 0.92})`);
                grad.addColorStop(1, `rgba(48, 2, 7, ${alpha})`);
                ctx.fillStyle = grad;

                ctx.beginPath();
                ctx.moveTo(x - width * 0.5, yStart);
                ctx.lineTo(x + width * 0.5, yStart);
                ctx.lineTo(x + width * 0.34, yStart + length);
                ctx.arc(x, yStart + length, width * 0.48, 0, Math.PI * 2);
                ctx.fill();
            };

            const drawBloodSplatter = (cx, cy, radius, droplets, withDrips = true) => {
                ctx.fillStyle = "rgba(116, 6, 16, 0.88)";
                ctx.beginPath();
                const points = 13;
                for (let i = 0; i <= points; i++) {
                    const ang = (i / points) * Math.PI * 2;
                    const r = radius * (0.62 + rand() * 0.58);
                    const px = cx + Math.cos(ang) * r;
                    const py = cy + Math.sin(ang) * r;
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fill();

                // Dark dried clot core
                ctx.fillStyle = "rgba(54, 2, 8, 0.82)";
                ctx.beginPath();
                ctx.arc(
                    cx + (rand() - 0.5) * radius * 0.3,
                    cy + (rand() - 0.5) * radius * 0.3,
                    radius * 0.44,
                    0, Math.PI * 2
                );
                ctx.fill();

                // Spray droplets
                for (let d = 0; d < droplets; d++) {
                    const ang = rand() * Math.PI * 2;
                    const dist = radius * (1.05 + rand() * 1.5);
                    const dx = cx + Math.cos(ang) * dist;
                    const dy = cy + Math.sin(ang) * dist;
                    const dr = (1.4 + rand() * 3.8) * s;
                    ctx.fillStyle = rand() > 0.38 ? "rgba(136, 8, 20, 0.86)" : "rgba(66, 3, 11, 0.82)";
                    ctx.beginPath();
                    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
                    ctx.fill();
                }

                if (withDrips) {
                    const numDrips = 2 + Math.floor(rand() * 3);
                    for (let k = 0; k < numDrips; k++) {
                        const dx = cx + (rand() - 0.5) * radius * 1.1;
                        const dLen = (20 + rand() * (56 * intensity)) * s;
                        drawBloodDrip(dx, cy + radius * 0.35, dLen, (2.4 + rand() * 3.5) * s, 0.86);
                    }
                }
            };

            if (surfaceType === "wall") {
                const topDrips = intensity > 1 ? 18 : 11;
                for (let i = 0; i < topDrips; i++) {
                    const x = (10 + rand() * 236) * s;
                    const len = (20 + rand() * (88 * intensity)) * s;
                    drawBloodDrip(x, 3 * s, len, (2.2 + rand() * 4.2) * s, 0.88);
                }

                drawBloodSplatter(62 * s, 92 * s, 19 * Math.min(intensity, 1.3) * s, 15, true);
                drawBloodSplatter(178 * s, 134 * s, 23 * Math.min(intensity, 1.3) * s, 18, true);
                drawBloodSplatter(116 * s, 198 * s, 16 * Math.min(intensity, 1.25) * s, 12, true);
                if (intensity > 1) {
                    drawBloodSplatter(212 * s, 68 * s, 20 * s, 16, true);
                    drawBloodSplatter(38 * s, 186 * s, 18 * s, 14, true);
                }

                // Smeared claw/hand drag marks
                ctx.strokeStyle = "rgba(92, 5, 13, 0.78)";
                ctx.lineCap = "round";
                for (let m = 0; m < (intensity > 1 ? 6 : 4); m++) {
                    const sx = (34 + m * 14 + rand() * 6) * s;
                    const sy = (102 + rand() * 26) * s;
                    ctx.lineWidth = (2.6 + rand() * 2.1) * s;
                    ctx.beginPath();
                    ctx.moveTo(sx, sy);
                    ctx.quadraticCurveTo(sx + 8 * s, sy + 28 * s, sx + 3 * s, sy + (52 + rand() * 22) * s);
                    ctx.stroke();
                }

                const topShade = ctx.createLinearGradient(0, 0, 0, 48 * s);
                topShade.addColorStop(0, "rgba(10, 2, 4, 0.52)");
                topShade.addColorStop(1, "rgba(10, 2, 4, 0)");
                ctx.fillStyle = topShade;
                ctx.fillRect(0, 0, size, 48 * s);

                const botShade = ctx.createLinearGradient(0, 200 * s, 0, size);
                botShade.addColorStop(0, "rgba(10, 2, 4, 0)");
                botShade.addColorStop(1, "rgba(10, 2, 4, 0.60)");
                ctx.fillStyle = botShade;
                ctx.fillRect(0, 200 * s, size, size - 200 * s);
            } else if (surfaceType === "floor") {
                // Coagulated floor blood pools & drag streaks
                drawBloodSplatter(68 * s, 82 * s, 24 * Math.min(intensity, 1.35) * s, 16, false);
                drawBloodSplatter(182 * s, 168 * s, 26 * Math.min(intensity, 1.35) * s, 18, false);
                drawBloodSplatter(128 * s, 46 * s, 16 * Math.min(intensity, 1.25) * s, 12, false);
                drawBloodSplatter(52 * s, 204 * s, 18 * Math.min(intensity, 1.25) * s, 12, false);
                if (intensity > 1) {
                    drawBloodSplatter(208 * s, 64 * s, 22 * s, 16, false);
                    drawBloodSplatter(126 * s, 134 * s, 21 * s, 16, false);
                }

                // Smeared blood trails dragged across wood planks
                ctx.strokeStyle = "rgba(84, 5, 13, 0.72)";
                ctx.lineCap = "round";
                const trails = intensity > 1 ? 5 : 3;
                for (let t = 0; t < trails; t++) {
                    const tx = (36 + rand() * 140) * s;
                    const ty = (40 + rand() * 170) * s;
                    ctx.lineWidth = (4 + rand() * 5) * s;
                    ctx.beginPath();
                    ctx.moveTo(tx, ty);
                    ctx.quadraticCurveTo(tx + (30 + rand() * 40) * s, ty + (rand() - 0.5) * 30 * s, tx + (58 + rand() * 44) * s, ty + (rand() - 0.5) * 26 * s);
                    ctx.stroke();
                }
            } else {
                // Horror ceiling blood seepage patches & splatters
                drawBloodSplatter(76 * s, 72 * s, 22 * Math.min(intensity, 1.35) * s, 14, false);
                drawBloodSplatter(186 * s, 152 * s, 25 * Math.min(intensity, 1.35) * s, 16, false);
                drawBloodSplatter(112 * s, 206 * s, 18 * Math.min(intensity, 1.25) * s, 12, false);
                if (intensity > 1) {
                    drawBloodSplatter(48 * s, 178 * s, 22 * s, 16, false);
                    drawBloodSplatter(196 * s, 54 * s, 20 * s, 14, false);
                }

                // Subtle bloody seepage veins across ceiling
                ctx.strokeStyle = "rgba(74, 3, 10, 0.68)";
                ctx.lineCap = "round";
                for (let v = 0; v < (intensity > 1 ? 8 : 5); v++) {
                    const vx = rand() * size;
                    const vy = rand() * size;
                    ctx.lineWidth = (1.8 + rand() * 2.6) * s;
                    ctx.beginPath();
                    ctx.moveTo(vx, vy);
                    ctx.lineTo(vx + (rand() - 0.5) * 65 * s, vy + (rand() - 0.5) * 65 * s);
                    ctx.stroke();
                }
            }

            return cvs;
        }

        static createHorrorWallTexture(intensity = 1, baseCanvas = null) {
            return TextureGenerator.createBloodyTexture(baseCanvas || TextureGenerator.createWallTexture(), "wall", intensity);
        }

        static createHorrorFloorTexture(intensity = 1, baseCanvas = null) {
            return TextureGenerator.createBloodyTexture(baseCanvas || TextureGenerator.createFloorTexture(), "floor", intensity);
        }

        static createHorrorCeilingTexture(intensity = 1, baseCanvas = null) {
            return TextureGenerator.createBloodyTexture(baseCanvas || TextureGenerator.createCeilingTexture(), "ceiling", intensity);
        }

        static createFloorTexture() {
            const cvs = document.createElement("canvas");
            cvs.width = 256; cvs.height = 256;
            const ctx = cvs.getContext("2d");

            // Fallback palette matching uploaded wood plank grid texture
            ctx.fillStyle = "#6c3624";
            ctx.fillRect(0, 0, 256, 256);

            ctx.fillStyle = "#3c1a10";
            for (let x = 0; x < 256; x += 85) ctx.fillRect(x, 0, 8, 256);
            ctx.fillRect(0, 122, 256, 10);

            for (let i = 0; i < 60; i++) {
                const x = Math.random() * 256;
                const y = Math.random() * 256;
                ctx.fillStyle = (i % 2 === 0) ? "rgba(180, 108, 78, 0.16)" : "rgba(40, 16, 10, 0.22)";
                ctx.fillRect(x, y, 3, 18 + Math.random() * 34);
            }
            return cvs;
        }

        static createCeilingTexture() {
            const cvs = document.createElement("canvas");
            cvs.width = 256; cvs.height = 256;
            const ctx = cvs.getContext("2d");

            // Fallback palette matching uploaded deep burgundy/maroon fleck ceiling texture
            ctx.fillStyle = "#5a2228";
            ctx.fillRect(0, 0, 256, 256);

            for (let i = 0; i < 180; i++) {
                const x = Math.random() * 256;
                const y = Math.random() * 256;
                ctx.fillStyle = "rgba(38, 10, 14, 0.45)";
                ctx.beginPath();
                ctx.ellipse(x, y, 1.5, 4.5, Math.random() * Math.PI, 0, Math.PI * 2);
                ctx.fill();
            }
            return cvs;
        }

        static createDoorTexture() {
            const cvs = document.createElement("canvas");
            cvs.width = 256; cvs.height = 256;
            const ctx = cvs.getContext("2d");

            // Candy Castle Surprise Gate
            ctx.fillStyle = "#9333ea";
            ctx.fillRect(0, 0, 256, 256);

            const stripeColors = ["#f472b6", "#c084fc", "#f472b6", "#c084fc"];
            for (let p = 0; p < 4; p++) {
                ctx.fillStyle = stripeColors[p];
                ctx.fillRect(p * 64 + 4, 6, 56, 244);
            }

            // Golden candy bars
            ctx.fillStyle = "#fde047";
            ctx.fillRect(0, 28, 256, 22);
            ctx.fillRect(0, 118, 256, 26);
            ctx.fillRect(0, 206, 256, 22);

            // Center heart/star medallion
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(128, 131, 24, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ec4899";
            ctx.beginPath();
            ctx.arc(128, 131, 16, 0, Math.PI * 2);
            ctx.fill();

            return cvs;
        }

        static createMonsterTexture() {
            const cvs = document.createElement("canvas");
            cvs.width = 256; cvs.height = 256;
            const ctx = cvs.getContext("2d");

            // Soft Fluffy Cotton-Candy Pink Plush Bear Texture
            ctx.fillStyle = "#ff85b3";
            ctx.fillRect(0, 0, 256, 256);

            // Soft plush fur flecks
            for (let y = 0; y < 256; y += 10) {
                for (let x = 0; x < 256; x += 10) {
                    ctx.fillStyle = ((x + y) % 20 === 0) ? "rgba(255, 182, 213, 0.55)" : "rgba(244, 114, 182, 0.45)";
                    ctx.beginPath();
                    ctx.arc(x + 5, y + 5, 4.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            return cvs;
        }

        static createSolidWhiteTexture() {
            const cvs = document.createElement("canvas");
            cvs.width = 4; cvs.height = 4;
            const ctx = cvs.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, 4, 4);
            return cvs;
        }
    }

    // ==========================================
    // 4B. WAVEFRONT OBJ LOADER & EAR-CLIPPING TRIANGULATOR
    // ==========================================
    const OBJ_MATERIAL_COLORS = {
        ijo: [0.16, 0.90, 0.48, 1.0],
        kuning: [1.0, 0.80, 0.14, 1.0],
        merah: [1.0, 0.22, 0.36, 1.0],
        pink: [1.0, 0.74, 0.87, 1.0],
        "pink.001": [0.96, 0.50, 0.72, 1.0],
        putih: [0.97, 0.94, 0.96, 1.0],
        default: [0.95, 0.95, 0.95, 1.0]
    };

    class ObjModelLoader {
        static resolveIndex(rawToken, totalLen) {
            if (!rawToken) return -1;
            const idx = parseInt(rawToken, 10);
            if (Number.isNaN(idx) || idx === 0) return -1;
            return idx > 0 ? idx - 1 : totalLen + idx;
        }

        static computeNewellNormal(pts) {
            let nx = 0, ny = 0, nz = 0;
            const n = pts.length;
            for (let i = 0; i < n; i++) {
                const a = pts[i];
                const b = pts[(i + 1) % n];
                nx += (a[1] - b[1]) * (a[2] + b[2]);
                ny += (a[2] - b[2]) * (a[0] + b[0]);
                nz += (a[0] - b[0]) * (a[1] + b[1]);
            }
            const len = Math.hypot(nx, ny, nz);
            if (len < 1e-8) return null;
            return [nx / len, ny / len, nz / len];
        }

        static buildPlaneBasis(normal) {
            const ref = Math.abs(normal[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
            let vx = normal[1] * ref[2] - normal[2] * ref[1];
            let vy = normal[2] * ref[0] - normal[0] * ref[2];
            let vz = normal[0] * ref[1] - normal[1] * ref[0];
            const vLen = Math.hypot(vx, vy, vz) || 1;
            vx /= vLen; vy /= vLen; vz /= vLen;

            const ux = vy * normal[2] - vz * normal[1];
            const uy = vz * normal[0] - vx * normal[2];
            const uz = vx * normal[1] - vy * normal[0];
            return { u: [ux, uy, uz], v: [vx, vy, vz] };
        }

        static triangulatePolygon(pts) {
            const n = pts.length;
            if (n < 3) return [];
            if (n === 3) return [[0, 1, 2]];

            const normal = ObjModelLoader.computeNewellNormal(pts);
            if (!normal) {
                const fan = [];
                for (let i = 1; i < n - 1; i++) fan.push([0, i, i + 1]);
                return fan;
            }

            const { u, v } = ObjModelLoader.buildPlaneBasis(normal);
            const origin = pts[0];
            const pts2d = new Array(n);
            for (let i = 0; i < n; i++) {
                const dx = pts[i][0] - origin[0];
                const dy = pts[i][1] - origin[1];
                const dz = pts[i][2] - origin[2];
                pts2d[i] = [dx * u[0] + dy * u[1] + dz * u[2], dx * v[0] + dy * v[1] + dz * v[2]];
            }

            let area2 = 0;
            for (let i = 0; i < n; i++) {
                const p0 = pts2d[i];
                const p1 = pts2d[(i + 1) % n];
                area2 += p0[0] * p1[1] - p1[0] * p0[1];
            }

            const work = [];
            for (let i = 0; i < n; i++) work.push(i);
            const flipped = area2 < 0;
            if (flipped) work.reverse();

            const cross2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
            const pointInTri = (p, a, b, c) =>
                cross2(a, b, p) >= -1e-7 && cross2(b, c, p) >= -1e-7 && cross2(c, a, p) >= -1e-7;

            const triangles = [];
            let guard = 0;
            const maxGuard = n * n + 10;
            while (work.length > 3 && guard++ < maxGuard) {
                const m = work.length;
                let clipped = false;
                for (let i = 0; i < m; i++) {
                    const ia = work[(i - 1 + m) % m];
                    const ib = work[i];
                    const ic = work[(i + 1) % m];
                    const a = pts2d[ia], b = pts2d[ib], c = pts2d[ic];
                    if (cross2(a, b, c) <= 1e-8) continue;

                    let hasInside = false;
                    for (let j = 0; j < m; j++) {
                        const ij = work[j];
                        if (ij === ia || ij === ib || ij === ic) continue;
                        const pj = pts2d[ij];
                        if (Math.hypot(pj[0] - a[0], pj[1] - a[1]) < 1e-7 ||
                            Math.hypot(pj[0] - b[0], pj[1] - b[1]) < 1e-7 ||
                            Math.hypot(pj[0] - c[0], pj[1] - c[1]) < 1e-7) continue;
                        if (pointInTri(pj, a, b, c)) {
                            hasInside = true;
                            break;
                        }
                    }

                    if (!hasInside) {
                        triangles.push(flipped ? [ia, ic, ib] : [ia, ib, ic]);
                        work.splice(i, 1);
                        clipped = true;
                        break;
                    }
                }
                if (!clipped) break;
            }

            if (work.length === 3) {
                triangles.push(flipped ? [work[0], work[2], work[1]] : [work[0], work[1], work[2]]);
            } else if (work.length > 3) {
                for (let i = 1; i < work.length - 1; i++) {
                    triangles.push(flipped ? [work[0], work[i + 1], work[i]] : [work[0], work[i], work[i + 1]]);
                }
            }
            return triangles;
        }

        static createGLSubMesh(gl, material, verts, inds) {
            const vbo = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

            const ibo = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(inds), gl.STATIC_DRAW);

            return { material, vbo, ibo, count: inds.length };
        }

        static buildFromObjText(gl, objText, options = {}) {
            const positions = [];
            const normals = [];
            const texcoords = [];
            const rawFaces = [];
            let currentMtl = "default";

            const lines = objText.split(/\r?\n/);
            for (let l = 0; l < lines.length; l++) {
                const trimmed = lines[l].trim();
                if (!trimmed || trimmed.startsWith("#")) continue;

                if (trimmed.startsWith("v ")) {
                    const parts = trimmed.slice(2).trim().split(/\s+/);
                    positions.push([parseFloat(parts[0]), parseFloat(parts[1]), parseFloat(parts[2])]);
                } else if (trimmed.startsWith("vn ")) {
                    const parts = trimmed.slice(3).trim().split(/\s+/);
                    normals.push([parseFloat(parts[0]), parseFloat(parts[1]), parseFloat(parts[2])]);
                } else if (trimmed.startsWith("vt ")) {
                    const parts = trimmed.slice(3).trim().split(/\s+/);
                    texcoords.push([parseFloat(parts[0]) || 0, parseFloat(parts[1]) || 0]);
                } else if (trimmed.startsWith("usemtl ")) {
                    currentMtl = trimmed.slice(7).trim() || "default";
                } else if (trimmed.startsWith("f ")) {
                    const tokens = trimmed.slice(2).trim().split(/\s+/);
                    const corners = [];
                    for (let i = 0; i < tokens.length; i++) {
                        const segs = tokens[i].split("/");
                        const vi = ObjModelLoader.resolveIndex(segs[0], positions.length);
                        const vti = segs.length > 1 ? ObjModelLoader.resolveIndex(segs[1], texcoords.length) : -1;
                        const vni = segs.length > 2 ? ObjModelLoader.resolveIndex(segs[2], normals.length) : -1;
                        if (vi >= 0 && vi < positions.length) {
                            corners.push({ vi, vti, vni });
                        }
                    }
                    if (corners.length >= 3) {
                        rawFaces.push({ mtl: currentMtl, corners });
                    }
                }
            }

            if (options.centerGeometry && positions.length > 0) {
                let minX = Infinity, maxX = -Infinity;
                let minY = Infinity, maxY = -Infinity;
                let minZ = Infinity, maxZ = -Infinity;
                for (let i = 0; i < positions.length; i++) {
                    const p = positions[i];
                    if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
                    if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
                    if (p[2] < minZ) minZ = p[2]; if (p[2] > maxZ) maxZ = p[2];
                }
                const cx = (minX + maxX) * 0.5;
                const cy = (minY + maxY) * 0.5;
                const cz = (minZ + maxZ) * 0.5;
                for (let i = 0; i < positions.length; i++) {
                    positions[i] = [positions[i][0] - cx, positions[i][1] - cy, positions[i][2] - cz];
                }
            }

            const buckets = new Map();
            const getBucket = (mtl) => {
                if (!buckets.has(mtl)) buckets.set(mtl, { verts: [], inds: [], vertMap: new Map() });
                return buckets.get(mtl);
            };

            for (let f = 0; f < rawFaces.length; f++) {
                const face = rawFaces[f];
                const bucket = getBucket(face.mtl);
                const polyPts = face.corners.map((c) => positions[c.vi]);
                const fallbackNorm = ObjModelLoader.computeNewellNormal(polyPts) || [0, 1, 0];
                const cornerIndices = new Array(face.corners.length);

                for (let i = 0; i < face.corners.length; i++) {
                    const c = face.corners[i];
                    const n = (c.vni >= 0 && normals[c.vni]) ? normals[c.vni] : fallbackNorm;
                    const uv = (c.vti >= 0 && texcoords[c.vti]) ? texcoords[c.vti] : [0, 0];
                    const key = c.vni >= 0
                        ? `${c.vi}|${c.vti}|${c.vni}`
                        : `${c.vi}|${c.vti}|${n[0].toFixed(3)},${n[1].toFixed(3)},${n[2].toFixed(3)}`;

                    let vIdx = bucket.vertMap.get(key);
                    if (vIdx === undefined) {
                        const p = positions[c.vi];
                        vIdx = bucket.verts.length / 8;
                        bucket.verts.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1]);
                        bucket.vertMap.set(key, vIdx);
                    }
                    cornerIndices[i] = vIdx;
                }

                const tris = ObjModelLoader.triangulatePolygon(polyPts);
                for (let t = 0; t < tris.length; t++) {
                    bucket.inds.push(
                        cornerIndices[tris[t][0]],
                        cornerIndices[tris[t][1]],
                        cornerIndices[tris[t][2]]
                    );
                }
            }

            const groups = [];
            buckets.forEach((b, mtl) => {
                if (b.inds.length > 0) {
                    groups.push(ObjModelLoader.createGLSubMesh(gl, mtl, b.verts, b.inds));
                }
            });
            return { groups };
        }
    }

    // ==========================================
    // 5. WEBGL 3D RENDERER (BRIGHT & COLORFUL KIDS LIGHTING)
    // ==========================================
    class DungeonRenderer {
        constructor(canvasEl) {
            this.canvas = canvasEl;
            this.gl = canvasEl.getContext("webgl", { antialias: false, powerPreference: "high-performance" }) ||
                      canvasEl.getContext("experimental-webgl");

            if (!this.gl) {
                alert("Browser tidak mendukung WebGL. Silakan buka di browser modern.");
                throw new Error("WebGL not supported");
            }

            this.initShaders();
            this.initTextures();
            this.initMeshBuffers();

            this.projMatrix = Mat4.create();
            this.viewMatrix = Mat4.create();
            this.modelMatrix = Mat4.create();
            this.mvpMatrix = Mat4.create();

            this.wallMesh = null;
            this.floorMesh = null;
            this.ceilMesh = null;

            this.resize();
            window.addEventListener("resize", () => this.resize());
        }

        resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            const w = Math.floor((this.canvas.clientWidth || 960) * dpr);
            const h = Math.floor((this.canvas.clientHeight || 540) * dpr);
            if (this.canvas.width !== w || this.canvas.height !== h) {
                this.canvas.width = w;
                this.canvas.height = h;
            }
            this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        }

        initShaders() {
            const vsSource = `
                attribute vec3 a_position;
                attribute vec3 a_normal;
                attribute vec2 a_texcoord;

                uniform mat4 u_mvp;
                uniform mat4 u_model;

                varying vec3 v_worldPos;
                varying vec3 v_normal;
                varying vec2 v_texcoord;

                void main() {
                    vec4 worldPos = u_model * vec4(a_position, 1.0);
                    v_worldPos = worldPos.xyz;
                    v_normal = normalize((u_model * vec4(a_normal, 0.0)).xyz);
                    v_texcoord = a_texcoord;
                    gl_Position = u_mvp * vec4(a_position, 1.0);
                }
            `;

            const fsSource = `
                precision mediump float;

                varying vec3 v_worldPos;
                varying vec3 v_normal;
                varying vec2 v_texcoord;

                uniform sampler2D u_texture;
                uniform vec3 u_cameraPos;
                uniform vec3 u_lightPos;
                uniform vec3 u_lightColor;
                uniform float u_lightIntensity;
                uniform vec3 u_ambientColor;
                uniform vec3 u_fogColor;
                uniform float u_fogDensity;
                uniform vec4 u_tintColor;
                uniform float u_emissive;

                void main() {
                    vec4 texColor = texture2D(u_texture, v_texcoord);
                    texColor *= u_tintColor;

                    vec3 normal = length(v_normal) > 0.01 ? normalize(v_normal) : vec3(0.0, 1.0, 0.0);
                    vec3 lightDir = u_lightPos - v_worldPos;
                    float dist = length(lightDir);
                    lightDir = dist > 0.01 ? lightDir / dist : vec3(0.0, 0.0, 1.0);

                    float attenuation = 1.0 / (1.0 + 0.055 * dist + 0.012 * dist * dist);
                    float diff = max(dot(normal, lightDir), 0.0);
                    diff = max(diff, 0.24);

                    vec3 diffuse = u_lightColor * diff * u_lightIntensity * attenuation;
                    vec3 lighting = u_ambientColor + diffuse + vec3(u_emissive);
                    vec3 litColor = texColor.rgb * lighting;

                    // Cozy dim rosewood distance fog
                    float viewDist = length(u_cameraPos - v_worldPos);
                    float fogFactor = clamp(exp(-viewDist * u_fogDensity), 0.0, 1.0);
                    vec3 finalColor = mix(u_fogColor, litColor, fogFactor);

                    gl_FragColor = vec4(finalColor, 1.0);
                }
            `;

            const gl = this.gl;
            const vShader = this.compileShader(gl.VERTEX_SHADER, vsSource);
            const fShader = this.compileShader(gl.FRAGMENT_SHADER, fsSource);

            this.program = gl.createProgram();
            gl.attachShader(this.program, vShader);
            gl.attachShader(this.program, fShader);
            gl.linkProgram(this.program);

            if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
                throw new Error("Shader link error: " + gl.getProgramInfoLog(this.program));
            }

            this.attribs = {
                position: gl.getAttribLocation(this.program, "a_position"),
                normal: gl.getAttribLocation(this.program, "a_normal"),
                texcoord: gl.getAttribLocation(this.program, "a_texcoord")
            };

            this.uniforms = {
                mvp: gl.getUniformLocation(this.program, "u_mvp"),
                model: gl.getUniformLocation(this.program, "u_model"),
                texture: gl.getUniformLocation(this.program, "u_texture"),
                cameraPos: gl.getUniformLocation(this.program, "u_cameraPos"),
                lightPos: gl.getUniformLocation(this.program, "u_lightPos"),
                lightColor: gl.getUniformLocation(this.program, "u_lightColor"),
                lightIntensity: gl.getUniformLocation(this.program, "u_lightIntensity"),
                ambientColor: gl.getUniformLocation(this.program, "u_ambientColor"),
                fogColor: gl.getUniformLocation(this.program, "u_fogColor"),
                fogDensity: gl.getUniformLocation(this.program, "u_fogDensity"),
                tintColor: gl.getUniformLocation(this.program, "u_tintColor"),
                emissive: gl.getUniformLocation(this.program, "u_emissive")
            };
        }

        compileShader(type, src) {
            const gl = this.gl;
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                throw new Error("Shader compile error: " + gl.getShaderInfoLog(s));
            }
            return s;
        }

        initTextures() {
            this.textures = {
                wall: this.createGLTexture(TextureGenerator.createWallTexture()),
                wallHard: this.createGLTexture(TextureGenerator.createHorrorWallTexture(1)),
                wallVeryHard: this.createGLTexture(TextureGenerator.createHorrorWallTexture(2.2)),
                floor: this.createGLTexture(TextureGenerator.createFloorTexture()),
                floorHard: this.createGLTexture(TextureGenerator.createHorrorFloorTexture(1)),
                floorVeryHard: this.createGLTexture(TextureGenerator.createHorrorFloorTexture(2.0)),
                ceiling: this.createGLTexture(TextureGenerator.createCeilingTexture()),
                ceilingHard: this.createGLTexture(TextureGenerator.createHorrorCeilingTexture(1)),
                ceilingVeryHard: this.createGLTexture(TextureGenerator.createHorrorCeilingTexture(2.0)),
                door: this.createGLTexture(TextureGenerator.createDoorTexture()),
                monster: this.createGLTexture(TextureGenerator.createMonsterTexture()),
                white: this.createGLTexture(TextureGenerator.createSolidWhiteTexture())
            };

            this.loadUploadedLevelTextures();
        }

        loadUploadedLevelTextures() {
            const texData = window.BEAR_MAZE_TEXTURE_DATA;
            if (!texData) return;

            ["wall", "floor", "ceiling"].forEach((kind) => {
                const dataUrl = texData[kind];
                if (!dataUrl) return;
                const img = new Image();
                img.onload = () => {
                    const cleanCanvas = TextureGenerator.makeCanvasFromImage(img, 512);
                    this.updateGLTexture(this.textures[kind], cleanCanvas);
                    this.updateGLTexture(
                        this.textures[kind + "Hard"],
                        TextureGenerator.createBloodyTexture(cleanCanvas, kind, 1.0)
                    );
                    this.updateGLTexture(
                        this.textures[kind + "VeryHard"],
                        TextureGenerator.createBloodyTexture(cleanCanvas, kind, kind === "wall" ? 2.2 : 2.0)
                    );
                };
                img.src = dataUrl;
            });
        }

        updateGLTexture(tex, image) {
            if (!tex) return;
            const gl = this.gl;
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.bindTexture(gl.TEXTURE_2D, null);
        }

        createGLTexture(image) {
            const tex = this.gl.createTexture();
            this.updateGLTexture(tex, image);
            return tex;
        }

        initMeshBuffers() {
            this.cubeMesh = this.buildCubeMesh();
            this.keyMesh = this.buildKeyMesh();
            this.objModels = this.buildObjModels();
        }

        buildObjModels() {
            const rawAssets = window.BEAR_MAZE_OBJ_ASSETS;
            if (!rawAssets) return {};
            return {
                gerbang: rawAssets.gerbang
                    ? ObjModelLoader.buildFromObjText(this.gl, rawAssets.gerbang, { centerGeometry: false })
                    : null,
                kunci_ijo: rawAssets.kunci_ijo
                    ? ObjModelLoader.buildFromObjText(this.gl, rawAssets.kunci_ijo, { centerGeometry: true })
                    : null,
                kunci_kuning: rawAssets.kunci_kuning
                    ? ObjModelLoader.buildFromObjText(this.gl, rawAssets.kunci_kuning, { centerGeometry: true })
                    : null,
                kunci_merah: rawAssets.kunci_merah
                    ? ObjModelLoader.buildFromObjText(this.gl, rawAssets.kunci_merah, { centerGeometry: true })
                    : null
            };
        }

        buildCubeMesh() {
            const gl = this.gl;
            const vertices = new Float32Array([
                // Front
                -0.5, -0.5,  0.5,   0,  0,  1,   0, 0,
                 0.5, -0.5,  0.5,   0,  0,  1,   1, 0,
                 0.5,  0.5,  0.5,   0,  0,  1,   1, 1,
                -0.5,  0.5,  0.5,   0,  0,  1,   0, 1,
                // Back
                -0.5, -0.5, -0.5,   0,  0, -1,   1, 0,
                -0.5,  0.5, -0.5,   0,  0, -1,   1, 1,
                 0.5,  0.5, -0.5,   0,  0, -1,   0, 1,
                 0.5, -0.5, -0.5,   0,  0, -1,   0, 0,
                // Top
                -0.5,  0.5, -0.5,   0,  1,  0,   0, 1,
                -0.5,  0.5,  0.5,   0,  1,  0,   0, 0,
                 0.5,  0.5,  0.5,   0,  1,  0,   1, 0,
                 0.5,  0.5, -0.5,   0,  1,  0,   1, 1,
                // Bottom
                -0.5, -0.5, -0.5,   0, -1,  0,   0, 0,
                 0.5, -0.5, -0.5,   0, -1,  0,   1, 0,
                 0.5, -0.5,  0.5,   0, -1,  0,   1, 1,
                -0.5, -0.5,  0.5,   0, -1,  0,   0, 1,
                // Right
                 0.5, -0.5, -0.5,   1,  0,  0,   1, 0,
                 0.5,  0.5, -0.5,   1,  0,  0,   1, 1,
                 0.5,  0.5,  0.5,   1,  0,  0,   0, 1,
                 0.5, -0.5,  0.5,   1,  0,  0,   0, 0,
                // Left
                -0.5, -0.5, -0.5,  -1,  0,  0,   0, 0,
                -0.5, -0.5,  0.5,  -1,  0,  0,   1, 0,
                -0.5,  0.5,  0.5,  -1,  0,  0,   1, 1,
                -0.5,  0.5, -0.5,  -1,  0,  0,   0, 1
            ]);

            const indices = new Uint16Array([
                0,  1,  2,    0,  2,  3,
                4,  5,  6,    4,  6,  7,
                8,  9,  10,   8,  10, 11,
                12, 13, 14,   12, 14, 15,
                16, 17, 18,   16, 18, 19,
                20, 21, 22,   20, 22, 23
            ]);

            const vbo = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
            gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

            const ibo = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

            return { vbo, ibo, count: indices.length };
        }

        buildKeyMesh() {
            const gl = this.gl;
            const verts = [];
            const inds = [];

            const addBox = (minX, minY, minZ, maxX, maxY, maxZ) => {
                const startIdx = verts.length / 8;
                const faces = [
                    [minX, minY, maxZ, 0, 0, 1, 0, 0], [maxX, minY, maxZ, 0, 0, 1, 1, 0],
                    [maxX, maxY, maxZ, 0, 0, 1, 1, 1], [minX, maxY, maxZ, 0, 0, 1, 0, 1],
                    [minX, minY, minZ, 0, 0, -1, 1, 0], [minX, maxY, minZ, 0, 0, -1, 1, 1],
                    [maxX, maxY, minZ, 0, 0, -1, 0, 1], [maxX, minY, minZ, 0, 0, -1, 0, 0],
                    [minX, maxY, minZ, 0, 1, 0, 0, 1], [minX, maxY, maxZ, 0, 1, 0, 0, 0],
                    [maxX, maxY, maxZ, 0, 1, 0, 1, 0], [maxX, maxY, minZ, 0, 1, 0, 1, 1],
                    [minX, minY, minZ, 0, -1, 0, 0, 0], [maxX, minY, minZ, 0, -1, 0, 1, 0],
                    [maxX, minY, maxZ, 0, -1, 0, 1, 1], [minX, minY, maxZ, 0, -1, 0, 0, 1],
                    [maxX, minY, minZ, 1, 0, 0, 1, 0], [maxX, maxY, minZ, 1, 0, 0, 1, 1],
                    [maxX, maxY, maxZ, 1, 0, 0, 0, 1], [maxX, minY, maxZ, 1, 0, 0, 0, 0],
                    [minX, minY, minZ, -1, 0, 0, 0, 0], [minX, minY, maxZ, -1, 0, 0, 1, 0],
                    [minX, maxY, maxZ, -1, 0, 0, 1, 1], [minX, maxY, minZ, -1, 0, 0, 0, 1]
                ];

                for (let f = 0; f < faces.length; f++) {
                    verts.push(...faces[f]);
                }

                for (let i = 0; i < 6; i++) {
                    const offset = startIdx + i * 4;
                    inds.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3);
                }
            };

            addBox(-0.04, -0.4, -0.04, 0.04, 0.25, 0.04);
            addBox(-0.2, 0.25, -0.04, 0.2, 0.29, 0.04);
            addBox(-0.2, 0.45, -0.04, 0.2, 0.49, 0.04);
            addBox(-0.2, 0.25, -0.04, -0.16, 0.49, 0.04);
            addBox(0.16, 0.25, -0.04, 0.2, 0.49, 0.04);
            addBox(0.04, -0.38, -0.03, 0.16, -0.32, 0.03);
            addBox(0.04, -0.26, -0.03, 0.13, -0.20, 0.03);

            const vbo = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

            const ibo = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(inds), gl.STATIC_DRAW);

            return { vbo, ibo, count: inds.length };
        }

        buildMazeBuffers(maze) {
            const gl = this.gl;
            const tileSize = maze.tileSize;
            const wallH = 3.2;

            const wallVerts = [];
            const wallInds = [];
            const floorVerts = [];
            const floorInds = [];
            const ceilVerts = [];
            const ceilInds = [];

            const addQuad = (vArray, iArray, p1, p2, p3, p4, normal, uvScale = 1) => {
                const start = vArray.length / 8;
                vArray.push(
                    p1[0], p1[1], p1[2], normal[0], normal[1], normal[2], 0, 0,
                    p2[0], p2[1], p2[2], normal[0], normal[1], normal[2], uvScale, 0,
                    p3[0], p3[1], p3[2], normal[0], normal[1], normal[2], uvScale, uvScale,
                    p4[0], p4[1], p4[2], normal[0], normal[1], normal[2], 0, uvScale
                );
                iArray.push(
                    start, start + 1, start + 2,
                    start, start + 2, start + 3,
                    start, start + 2, start + 1,
                    start, start + 3, start + 2
                );
            };

            const grid = maze.grid;
            const rows = maze.rows;
            const cols = maze.cols;

            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const x1 = c * tileSize;
                    const x2 = x1 + tileSize;
                    const z1 = r * tileSize;
                    const z2 = z1 + tileSize;

                    if (grid[r][c] === 0) {
                        addQuad(floorVerts, floorInds, [x1, 0, z1], [x2, 0, z1], [x2, 0, z2], [x1, 0, z2], [0, 1, 0], 1);
                        addQuad(ceilVerts, ceilInds, [x1, wallH, z2], [x2, wallH, z2], [x2, wallH, z1], [x1, wallH, z1], [0, -1, 0], 1);

                        if (r > 0 && grid[r - 1][c] === 1) {
                            addQuad(wallVerts, wallInds, [x2, 0, z1], [x1, 0, z1], [x1, wallH, z1], [x2, wallH, z1], [0, 0, 1], 1);
                        }
                        if (r < rows - 1 && grid[r + 1][c] === 1) {
                            addQuad(wallVerts, wallInds, [x1, 0, z2], [x2, 0, z2], [x2, wallH, z2], [x1, wallH, z2], [0, 0, -1], 1);
                        }
                        if (c > 0 && grid[r][c - 1] === 1) {
                            addQuad(wallVerts, wallInds, [x1, 0, z1], [x1, 0, z2], [x1, wallH, z2], [x1, wallH, z1], [1, 0, 0], 1);
                        }
                        if (c < cols - 1 && grid[r][c + 1] === 1) {
                            addQuad(wallVerts, wallInds, [x2, 0, z2], [x2, 0, z1], [x2, wallH, z1], [x2, wallH, z2], [-1, 0, 0], 1);
                        }
                    }
                }
            }

            const createVBO = (vData, iData) => {
                const vbo = gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
                gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vData), gl.STATIC_DRAW);

                const ibo = gl.createBuffer();
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
                gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(iData), gl.STATIC_DRAW);
                return { vbo, ibo, count: iData.length };
            };

            this.wallMesh = createVBO(wallVerts, wallInds);
            this.floorMesh = createVBO(floorVerts, floorInds);
            this.ceilMesh = createVBO(ceilVerts, ceilInds);
        }

        beginFrame(cameraPos, cameraYaw, lightFlicker, diffConfig = DIFFICULTY_CONFIGS.normal) {
            const gl = this.gl;
            this.currentHorrorLevel = diffConfig.horrorLevel || 0;
            this.resize();

            gl.enable(gl.DEPTH_TEST);
            gl.depthFunc(gl.LEQUAL);
            gl.disable(gl.CULL_FACE);

            gl.clearColor(diffConfig.clearColor[0], diffConfig.clearColor[1], diffConfig.clearColor[2], 1.0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            gl.useProgram(this.program);

            const aspect = this.canvas.width / this.canvas.height;
            Mat4.perspective(this.projMatrix, 65 * Math.PI / 180, aspect, 0.1, 50.0);

            const lookX = cameraPos.x + Math.sin(cameraYaw);
            const lookY = cameraPos.y;
            const lookZ = cameraPos.z - Math.cos(cameraYaw);

            Mat4.lookAt(this.viewMatrix, [cameraPos.x, cameraPos.y, cameraPos.z], [lookX, lookY, lookZ], [0, 1, 0]);

            const torchX = cameraPos.x + Math.sin(cameraYaw) * 0.4;
            const torchY = cameraPos.y + 0.15;
            const torchZ = cameraPos.z - Math.cos(cameraYaw) * 0.4;

            const lightIntensity = Math.max(0.10, diffConfig.lightBase + lightFlicker * diffConfig.flickerAmp * 2.0);
            gl.uniform3f(this.uniforms.cameraPos, cameraPos.x, cameraPos.y, cameraPos.z);
            gl.uniform3f(this.uniforms.lightPos, torchX, torchY, torchZ);
            gl.uniform3f(this.uniforms.lightColor, diffConfig.lightColor[0], diffConfig.lightColor[1], diffConfig.lightColor[2]);
            gl.uniform1f(this.uniforms.lightIntensity, lightIntensity);
            gl.uniform3f(this.uniforms.ambientColor, diffConfig.ambientColor[0], diffConfig.ambientColor[1], diffConfig.ambientColor[2]);
            gl.uniform3f(this.uniforms.fogColor, diffConfig.fogColor[0], diffConfig.fogColor[1], diffConfig.fogColor[2]);
            gl.uniform1f(this.uniforms.fogDensity, diffConfig.fogDensity);
        }

        drawMesh(mesh, texture, modelMatrix, tint = [1, 1, 1, 1], emissive = 0.0) {
            if (!mesh || mesh.count === 0) return;
            const gl = this.gl;
            Mat4.multiply(this.mvpMatrix, this.projMatrix, this.viewMatrix);
            Mat4.multiply(this.mvpMatrix, this.mvpMatrix, modelMatrix);

            gl.uniformMatrix4fv(this.uniforms.mvp, false, this.mvpMatrix);
            gl.uniformMatrix4fv(this.uniforms.model, false, modelMatrix);
            gl.uniform4fv(this.uniforms.tintColor, tint);
            gl.uniform1f(this.uniforms.emissive, emissive);

            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.uniform1i(this.uniforms.texture, 0);

            gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
            const stride = 8 * 4;
            gl.enableVertexAttribArray(this.attribs.position);
            gl.vertexAttribPointer(this.attribs.position, 3, gl.FLOAT, false, stride, 0);
            gl.enableVertexAttribArray(this.attribs.normal);
            gl.vertexAttribPointer(this.attribs.normal, 3, gl.FLOAT, false, stride, 3 * 4);
            gl.enableVertexAttribArray(this.attribs.texcoord);
            gl.vertexAttribPointer(this.attribs.texcoord, 2, gl.FLOAT, false, stride, 6 * 4);

            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ibo);
            gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
        }

        /**
         * Renders "Pinky si Beruang Pink" — Cute 3D Pink Teddy Bear!
         */
        drawMonster(monster, time, diffConfig = DIFFICULTY_CONFIGS.normal) {
            const baseMat = Mat4.create();
            Mat4.identity(baseMat);
            Mat4.translate(baseMat, baseMat, [monster.curX, monster.curY, monster.curZ]);
            Mat4.rotateY(baseMat, baseMat, monster.curYaw);

            const isChasing = monster.state === "CHASE";
            const isFrozen = cheatState.freezeBear;
            const isHorror = diffConfig.horrorLevel > 0;
            const walkSpeed = isChasing ? (isHorror ? 10.5 : 8.5) : (isHorror ? 5.6 : 4.5);
            const legSwing = isFrozen ? 0 : Math.sin(time * walkSpeed) * 0.42;
            const bodyBob = isFrozen ? 0 : Math.abs(Math.cos(time * walkSpeed)) * 0.11;
            const headTilt = isFrozen ? 0 : Math.sin(time * (walkSpeed * 0.5)) * 0.08;

            const drawBox = (pos, size, rot = [0, 0, 0], tint = [1, 1, 1, 1], emissive = 0) => {
                const m = Mat4.create();
                Mat4.identity(m);
                Mat4.multiply(m, baseMat, m);
                Mat4.translate(m, m, [pos[0], pos[1] + bodyBob, pos[2]]);
                if (rot[1]) Mat4.rotateY(m, m, rot[1]);
                if (rot[0]) Mat4.rotateX(m, m, rot[0]);
                if (rot[2]) Mat4.rotateZ(m, m, rot[2]);
                Mat4.scale(m, m, size);
                this.drawMesh(this.cubeMesh, this.textures.monster, m, tint, emissive);
            };

            const mainPink = diffConfig.horrorLevel === 2
                ? [0.56, 0.15, 0.28, 1]
                : (isHorror ? [0.85, 0.35, 0.52, 1] : [1.0, 0.58, 0.78, 1]);
            const creamPink = diffConfig.horrorLevel === 2
                ? [0.74, 0.56, 0.60, 1]
                : (isHorror ? [0.88, 0.72, 0.76, 1] : [1.0, 0.90, 0.95, 1]);
            const blushPink = diffConfig.horrorLevel === 2
                ? [0.68, 0.02, 0.08, 1]
                : (isHorror ? [0.78, 0.05, 0.14, 1] : [1.0, 0.25, 0.55, 1]);
            const darkEye = isHorror ? [0.98, 0.04, 0.12, 1] : [0.16, 0.07, 0.14, 1];
            const eyeEmissive = diffConfig.horrorLevel === 2 ? 1.0 : (isHorror ? (isChasing ? 0.95 : 0.65) : 0.1);
            const sparkleColor = diffConfig.horrorLevel === 2 ? [1.0, 0.25, 0.25, 1] : (isHorror ? [1.0, 0.55, 0.55, 1] : [1.0, 1.0, 1.0, 1]);
            const ribbonBlue = isHorror ? [0.42, 0.08, 0.16, 1] : [0.22, 0.82, 1.0, 1];
            const ribbonGold = isHorror ? [0.85, 0.20, 0.24, 1] : [1.0, 0.85, 0.2, 1];

            // 1. Chubby Teddy Bear Belly / Torso
            drawBox([0, 1.18, 0], [1.08, 1.15, 0.88], [0, 0, 0], mainPink, 0.08);
            // Soft Cream-Pink Tummy Patch
            drawBox([0, 1.16, 0.42], [0.70, 0.78, 0.12], [0, 0, 0], creamPink, 0.18);

            // 2. Cute Bowtie / Ribbon on Chest
            drawBox([-0.18, 1.66, 0.47], [0.24, 0.16, 0.12], [0, 0, 0.22], ribbonBlue, 0.25);
            drawBox([0.18, 1.66, 0.47], [0.24, 0.16, 0.12], [0, 0, -0.22], ribbonBlue, 0.25);
            drawBox([0, 1.66, 0.49], [0.13, 0.13, 0.14], [0, 0, 0], ribbonGold, 0.35);

            // 3. Big Round Cuddly Bear Head
            drawBox([0, 2.15, 0.04], [0.96, 0.86, 0.84], [0, 0, headTilt], mainPink, 0.1);

            // 4. Two Round Bear Ears + Pastel Cream Inner Ear Pads
            drawBox([-0.42, 2.64, 0.04], [0.34, 0.34, 0.22], [0, 0, headTilt], mainPink, 0.1);
            drawBox([-0.42, 2.64, 0.12], [0.20, 0.20, 0.12], [0, 0, headTilt], creamPink, 0.2);

            drawBox([0.42, 2.64, 0.04], [0.34, 0.34, 0.22], [0, 0, headTilt], mainPink, 0.1);
            drawBox([0.42, 2.64, 0.12], [0.20, 0.20, 0.12], [0, 0, headTilt], creamPink, 0.2);

            // 5. Cute Cream Snout / Muzzle & Button Nose
            drawBox([0, 2.02, 0.48], [0.46, 0.30, 0.26], [0, 0, headTilt], creamPink, 0.2);
            drawBox([0, 2.10, 0.62], [0.16, 0.12, 0.12], [0, 0, headTilt], darkEye, 0.1);
            // Cute Happy Smile Mouth under nose
            drawBox([0, 1.94, 0.60], [0.18, 0.05, 0.08], [0, 0, headTilt], blushPink, 0.25);

            // 6. Big Kawaii Shiny Eyes + White Eye Sparkles (or glowing red eyes in Horror mode)
            drawBox([-0.24, 2.23, 0.46], [0.14, 0.17, 0.10], [0, 0, 0], darkEye, eyeEmissive);
            drawBox([-0.27, 2.27, 0.51], [0.06, 0.06, 0.06], [0, 0, 0], sparkleColor, 0.95);

            drawBox([0.24, 2.23, 0.46], [0.14, 0.17, 0.10], [0, 0, 0], darkEye, eyeEmissive);
            drawBox([0.21, 2.27, 0.51], [0.06, 0.06, 0.06], [0, 0, 0], sparkleColor, 0.95);

            // 7. Rosy Blushing Cheeks
            const cheekGlow = isChasing ? 0.65 : 0.38;
            drawBox([-0.37, 2.05, 0.45], [0.15, 0.10, 0.09], [0, 0, 0], blushPink, cheekGlow);
            drawBox([0.37, 2.05, 0.45], [0.15, 0.10, 0.09], [0, 0, 0], blushPink, cheekGlow);

            // 8. Cuddly Bear Arms (Reaching out for a hug!)
            const armRaise = isFrozen
                ? -0.25
                : (isChasing ? -0.65 + Math.sin(time * 12) * 0.2 : -0.25 + legSwing * 0.4);
            drawBox([-0.68, 1.32, 0.22], [0.32, 0.32, 0.65], [armRaise, -0.15, -0.2], mainPink, 0.08);
            drawBox([-0.72, 1.35, 0.52], [0.22, 0.22, 0.14], [armRaise, -0.15, -0.2], creamPink, 0.2);

            drawBox([0.68, 1.32, 0.22], [0.32, 0.32, 0.65], [-armRaise, 0.15, 0.2], mainPink, 0.08);
            drawBox([0.72, 1.35, 0.52], [0.22, 0.22, 0.14], [-armRaise, 0.15, 0.2], creamPink, 0.2);

            // 9. Chubby Bear Legs & Paws
            drawBox([-0.34, 0.48, Math.sin(legSwing) * 0.25], [0.38, 0.65, 0.42], [legSwing, 0, 0], mainPink, 0.08);
            drawBox([-0.34, 0.14, 0.12 + Math.sin(legSwing) * 0.28], [0.40, 0.24, 0.52], [0, 0, 0], creamPink, 0.15);

            drawBox([0.34, 0.48, -Math.sin(legSwing) * 0.25], [0.38, 0.65, 0.42], [-legSwing, 0, 0], mainPink, 0.08);
            drawBox([0.34, 0.14, 0.12 - Math.sin(legSwing) * 0.28], [0.40, 0.24, 0.52], [0, 0, 0], creamPink, 0.15);

            // 10. Cute Round Pom-Pom Bear Tail on the back
            const tailWag = isFrozen ? 0 : Math.sin(time * walkSpeed) * 0.12;
            drawBox([tailWag, 0.88, -0.52], [0.30, 0.30, 0.28], [0, 0, 0], creamPink, 0.2);
        }

        drawObjModel(model, modelMatrix, overrides = null) {
            if (!model || !model.groups) return;
            for (const group of model.groups) {
                const ov = overrides && overrides[group.material];
                if (ov && ov.skip) continue;
                const mat = (ov && ov.matrix) ? ov.matrix : modelMatrix;
                const tex = (ov && ov.texture) ? ov.texture : this.textures.white;
                const tint = (ov && ov.tint) ? ov.tint : (OBJ_MATERIAL_COLORS[group.material] || OBJ_MATERIAL_COLORS.default);
                const emissive = (ov && ov.emissive !== undefined) ? ov.emissive : 0.08;
                this.drawMesh(group, tex, mat, tint, emissive);
            }
        }

        drawKey(key, time) {
            const m = Mat4.create();
            Mat4.identity(m);
            const bob = Math.sin(time * 2.8 + key.id) * 0.14;

            const models = this.objModels || {};
            const objModel = key.id === 1
                ? models.kunci_ijo
                : (key.id === 2 ? models.kunci_kuning : models.kunci_merah);

            if (objModel) {
                Mat4.translate(m, m, [key.x, key.y + 0.14 + bob, key.z]);
                Mat4.rotateY(m, m, time * 2.0 + key.id);
                Mat4.scale(m, m, [1.15, 1.15, 1.85]);

                const isCursed = key.id === 4;
                const pulse = isCursed
                    ? 0.42 + Math.sin(time * 5.2) * 0.22
                    : 0.34 + Math.sin(time * 3.4 + key.id) * 0.10;
                const overrides = isCursed
                    ? {
                        merah: { tint: [0.95, 0.04, 0.12, 1.0], emissive: pulse + 0.12 },
                        putih: { tint: [0.86, 0.62, 0.66, 1.0], emissive: pulse * 0.7 }
                    }
                    : {
                        ijo: { tint: OBJ_MATERIAL_COLORS.ijo, emissive: pulse },
                        kuning: { tint: OBJ_MATERIAL_COLORS.kuning, emissive: pulse },
                        merah: { tint: OBJ_MATERIAL_COLORS.merah, emissive: pulse },
                        putih: { tint: OBJ_MATERIAL_COLORS.putih, emissive: pulse * 0.75 }
                    };

                this.drawObjModel(objModel, m, overrides);
                return;
            }

            Mat4.translate(m, m, [key.x, key.y + bob, key.z]);
            Mat4.rotateY(m, m, time * 2.0 + key.id);
            Mat4.scale(m, m, [1.45, 1.45, 1.45]);
            this.drawMesh(this.keyMesh, this.textures.wall, m, key.color, 0.85);
        }

        drawExitGate(gate, time, keysCount, keysRequired = 3, collectedKeyIds = null) {
            const m = Mat4.create();
            Mat4.identity(m);
            Mat4.translate(m, m, [gate.x, gate.y, gate.z]);
            Mat4.rotateY(m, m, gate.yaw);

            const gateModel = this.objModels && this.objModels.gerbang;
            if (gateModel) {
                const gm = Mat4.create();
                Mat4.scale(gm, m, [1.03, 0.975, 1.0]);

                const horrorLvl = this.currentHorrorLevel || 0;
                const isLit = (id, fallbackIdx) => collectedKeyIds ? collectedKeyIds.has(id) : (keysCount >= fallbackIdx);
                const ijoLit = isLit(1, 1);
                const kuningLit = isLit(2, 2);
                const merahLit = keysRequired === 2 ? (keysCount >= 2) : isLit(3, 3);
                const cursedLit = keysRequired === 4 ? isLit(4, 4) : false;

                const litGlow = (idx) => 0.92 + Math.sin(time * 4.2 + idx) * 0.25;
                const panelOpen = Math.min(1.0, Math.max(0.0, gate.openProgress || 0));
                const doorMat = Mat4.create();
                Mat4.translate(doorMat, gm, [0, 2.473 * panelOpen, 0]);
                Mat4.scale(doorMat, doorMat, [1.0, Math.max(0.01, 1.0 - panelOpen), 1.0]);

                const archPinkTint = horrorLvl === 2
                    ? [0.68, 0.20, 0.36, 1.0]
                    : (horrorLvl === 1 ? [0.84, 0.36, 0.56, 1.0] : OBJ_MATERIAL_COLORS["pink.001"]);
                const plinthTint = horrorLvl > 0
                    ? [0.82, 0.74, 0.76, 1.0]
                    : OBJ_MATERIAL_COLORS.putih;
                const innerDoorTint = horrorLvl === 2
                    ? [0.46, 0.10, 0.18, 1.0]
                    : (horrorLvl === 1 ? [0.72, 0.28, 0.44, 1.0] : OBJ_MATERIAL_COLORS.pink);

                const overrides = {
                    putih: { tint: plinthTint, emissive: 0.08 },
                    "pink.001": { tint: archPinkTint, emissive: 0.10 },
                    pink: panelOpen >= 0.98
                        ? { skip: true }
                        : {
                            matrix: doorMat,
                            tint: innerDoorTint,
                            emissive: gate.isUnlocked ? 0.42 : 0.12
                        },
                    ijo: {
                        tint: ijoLit ? OBJ_MATERIAL_COLORS.ijo : [0.28, 0.40, 0.34, 1.0],
                        emissive: ijoLit ? litGlow(0) : 0.08
                    },
                    kuning: {
                        tint: kuningLit ? OBJ_MATERIAL_COLORS.kuning : [0.42, 0.36, 0.24, 1.0],
                        emissive: kuningLit ? litGlow(1) : 0.08
                    },
                    merah: {
                        tint: merahLit ? OBJ_MATERIAL_COLORS.merah : [0.40, 0.24, 0.28, 1.0],
                        emissive: merahLit ? litGlow(2) : 0.08
                    }
                };

                this.drawObjModel(gateModel, gm, overrides);

                if (keysRequired === 4) {
                    const merahGroup = gateModel.groups.find((g) => g.material === "merah");
                    if (merahGroup) {
                        const cursedM = Mat4.create();
                        Mat4.translate(cursedM, gm, [0, -0.35, -0.02]);
                        const cursedTint = cursedLit ? [1.0, 0.06, 0.14, 1.0] : [0.28, 0.06, 0.09, 1.0];
                        const cursedGlow = cursedLit ? litGlow(3) : (0.18 + Math.sin(time * 5.0) * 0.08);
                        this.drawMesh(merahGroup, this.textures.white, cursedM, cursedTint, cursedGlow);
                    }
                }
                return;
            }

            // Procedural fallback gate frame
            const frameColor = [1.0, 0.72, 0.88, 1];
            const pL = Mat4.create();
            Mat4.translate(pL, m, [-1.6, 1.6, 0]);
            Mat4.scale(pL, pL, [0.4, 3.2, 0.5]);
            this.drawMesh(this.cubeMesh, this.textures.wall, pL, frameColor, 0.15);

            const pR = Mat4.create();
            Mat4.translate(pR, m, [1.6, 1.6, 0]);
            Mat4.scale(pR, pR, [0.4, 3.2, 0.5]);
            this.drawMesh(this.cubeMesh, this.textures.wall, pR, frameColor, 0.15);

            const pT = Mat4.create();
            Mat4.translate(pT, m, [0, 3.1, 0]);
            Mat4.scale(pT, pT, [3.6, 0.4, 0.5]);
            this.drawMesh(this.cubeMesh, this.textures.wall, pT, frameColor, 0.15);

            const openOffset = gate.openProgress * 1.35;
            const doorLeft = Mat4.create();
            Mat4.translate(doorLeft, m, [-0.75 - openOffset, 1.45, 0]);
            Mat4.scale(doorLeft, doorLeft, [1.4, 2.9, 0.18]);
            this.drawMesh(this.cubeMesh, this.textures.door, doorLeft);

            const doorRight = Mat4.create();
            Mat4.translate(doorRight, m, [0.75 + openOffset, 1.45, 0]);
            Mat4.scale(doorRight, doorRight, [1.4, 2.9, 0.18]);
            this.drawMesh(this.cubeMesh, this.textures.door, doorRight);

            const socketColors = [
                [0.1, 0.9, 0.5, 1],
                [1.0, 0.78, 0.1, 1],
                [1.0, 0.25, 0.65, 1],
                [1.0, 0.08, 0.16, 1]
            ];

            const startX = keysRequired === 2 ? -0.45 : (keysRequired === 4 ? -0.9 : -0.8);
            const spacing = keysRequired === 2 ? 0.9 : (keysRequired === 4 ? 0.6 : 0.8);
            for (let i = 0; i < keysRequired; i++) {
                const sM = Mat4.create();
                Mat4.translate(sM, m, [startX + i * spacing, 2.9, 0.28]);
                Mat4.scale(sM, sM, [0.24, 0.24, 0.12]);
                const isLit = i < keysCount;
                const emissive = isLit ? 1.0 + Math.sin(time * 4 + i) * 0.3 : 0.2;
                const col = isLit ? (socketColors[i] || socketColors[3]) : [0.75, 0.75, 0.8, 1];
                this.drawMesh(this.cubeMesh, this.textures.wall, sM, col, emissive);
            }
        }
    }

    // ==========================================
    // 6. PROCEDURAL MAZE GENERATOR
    // ==========================================
    class DungeonMaze {
        constructor(rows = 21, cols = 21, tileSize = 3.6, keysRequired = 3) {
            this.rows = rows % 2 === 0 ? rows + 1 : rows;
            this.cols = cols % 2 === 0 ? cols + 1 : cols;
            this.tileSize = tileSize;
            this.keysRequired = keysRequired;
            this.grid = [];
            this.explored = [];
            this.generate();
        }

        generate() {
            this.grid = Array.from({ length: this.rows }, () => new Array(this.cols).fill(1));
            this.explored = Array.from({ length: this.rows }, () => new Array(this.cols).fill(false));

            const stack = [];
            const startR = 1, startC = 1;
            this.grid[startR][startC] = 0;
            stack.push([startR, startC]);

            const dirs = [
                [-2, 0, -1, 0],
                [2, 0, 1, 0],
                [0, -2, 0, -1],
                [0, 2, 0, 1]
            ];

            while (stack.length > 0) {
                const [r, c] = stack[stack.length - 1];
                const neighbors = [];

                for (let i = dirs.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
                }

                for (const [dr, dc, wr, wc] of dirs) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr > 0 && nr < this.rows - 1 && nc > 0 && nc < this.cols - 1 && this.grid[nr][nc] === 1) {
                        neighbors.push([nr, nc, r + wr, c + wc]);
                    }
                }

                if (neighbors.length > 0) {
                    const [nextR, nextC, wallR, wallC] = neighbors[0];
                    this.grid[wallR][wallC] = 0;
                    this.grid[nextR][nextC] = 0;
                    stack.push([nextR, nextC]);
                } else {
                    stack.pop();
                }
            }

            for (let r = 2; r < this.rows - 2; r += 2) {
                for (let c = 2; c < this.cols - 2; c += 2) {
                    if (this.grid[r][c] === 1 && Math.random() < 0.22) {
                        this.grid[r][c] = 0;
                    }
                }
            }

            const openCells = [];
            for (let r = 1; r < this.rows - 1; r++) {
                for (let c = 1; c < this.cols - 1; c++) {
                    if (this.grid[r][c] === 0 && (r !== 1 || c !== 1)) {
                        openCells.push({ r, c, dist: Math.hypot(r - 1, c - 1) });
                    }
                }
            }

            openCells.sort((a, b) => b.dist - a.dist);

            const exitCell = openCells[0];
            let exitYaw = 0;
            for (const [dr, dc] of DIR_DELTAS) {
                const nr = exitCell.r + dr;
                const nc = exitCell.c + dc;
                if (this.grid[nr] && this.grid[nr][nc] === 0) {
                    exitYaw = Math.atan2(-dc, -dr);
                    break;
                }
            }
            this.exitGate = {
                r: exitCell.r,
                c: exitCell.c,
                x: exitCell.c * this.tileSize + this.tileSize / 2,
                y: 0,
                z: exitCell.r * this.tileSize + this.tileSize / 2,
                yaw: exitYaw,
                openProgress: 0,
                isUnlocked: false
            };

            const keyQuadrants = [
                { minR: Math.floor(this.rows / 2), maxR: this.rows - 2, minC: 1, maxC: Math.floor(this.cols / 2) },
                { minR: 1, maxR: Math.floor(this.rows / 2), minC: Math.floor(this.cols / 2), maxC: this.cols - 2 },
                { minR: Math.floor(this.rows / 2), maxR: this.rows - 2, minC: Math.floor(this.cols / 2), maxC: this.cols - 2 }
            ];

            const keyData = [
                { name: "Kunci Permen Mint", color: [0.1, 0.92, 0.55, 1] },
                { name: "Kunci Bintang Madu", color: [1.0, 0.78, 0.1, 1] },
                { name: "Kunci Stroberi Pink", color: [1.0, 0.28, 0.65, 1] }
            ];

            this.keys = [];
            keyQuadrants.slice(0, this.keysRequired).forEach((quad, idx) => {
                const candidates = openCells.filter(cell =>
                    cell.r >= quad.minR && cell.r <= quad.maxR &&
                    cell.c >= quad.minC && cell.c <= quad.maxC &&
                    (cell.r !== exitCell.r || cell.c !== exitCell.c)
                );

                const picked = candidates.length > 0 ? candidates[Math.floor(Math.random() * candidates.length)] : openCells[idx + 5];
                this.keys.push({
                    id: idx + 1,
                    name: keyData[idx].name,
                    color: keyData[idx].color,
                    r: picked.r,
                    c: picked.c,
                    x: picked.c * this.tileSize + this.tileSize / 2,
                    y: 1.0,
                    z: picked.r * this.tileSize + this.tileSize / 2,
                    collected: false
                });
            });

            const centerR = Math.floor(this.rows / 2);
            const centerC = Math.floor(this.cols / 2);
            let monsterR = centerR, monsterC = centerC;
            if (this.grid[monsterR][monsterC] === 1) {
                for (const cell of openCells) {
                    if (Math.hypot(cell.r - centerR, cell.c - centerC) < 4) {
                        monsterR = cell.r;
                        monsterC = cell.c;
                        break;
                    }
                }
            }

            this.monsterSpawn = {
                r: monsterR,
                c: monsterC,
                x: monsterC * this.tileSize + this.tileSize / 2,
                y: 0,
                z: monsterR * this.tileSize + this.tileSize / 2
            };
        }

        isWalkable(r, c) {
            if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return false;
            return this.grid[r][c] === 0;
        }

        hasLineOfSight(r1, c1, r2, c2) {
            if (r1 !== r2 && c1 !== c2) return false;
            if (r1 === r2) {
                const minC = Math.min(c1, c2);
                const maxC = Math.max(c1, c2);
                for (let c = minC + 1; c < maxC; c++) {
                    if (this.grid[r1][c] === 1) return false;
                }
                return true;
            } else {
                const minR = Math.min(r1, r2);
                const maxR = Math.max(r1, r2);
                for (let r = minR + 1; r < maxR; r++) {
                    if (this.grid[r][c1] === 1) return false;
                }
                return true;
            }
        }

        findPath(startR, startC, targetR, targetC) {
            if (startR === targetR && startC === targetC) return [];
            if (this.grid[targetR]?.[targetC] === 1) return [];

            const queue = [[startR, startC]];
            const visited = Array.from({ length: this.rows }, () => new Array(this.cols).fill(false));
            const parent = Array.from({ length: this.rows }, () => new Array(this.cols).fill(null));

            visited[startR][startC] = true;
            const neighbors = [[-1, 0], [1, 0], [0, -1], [0, 1]];

            while (queue.length > 0) {
                const [r, c] = queue.shift();
                if (r === targetR && c === targetC) {
                    const path = [];
                    let curr = [targetR, targetC];
                    while (curr && (curr[0] !== startR || curr[1] !== startC)) {
                        path.push(curr);
                        curr = parent[curr[0]][curr[1]];
                    }
                    return path.reverse();
                }

                for (const [dr, dc] of neighbors) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && !visited[nr][nc] && this.grid[nr][nc] === 0) {
                        visited[nr][nc] = true;
                        parent[nr][nc] = [r, c];
                        queue.push([nr, nc]);
                    }
                }
            }
            return [];
        }
    }

    // ==========================================
    // 7. CUTE PINK BEAR AI CONTROLLER
    // ==========================================
    class MonsterAI {
        constructor(maze, diffConfig = DIFFICULTY_CONFIGS.normal) {
            this.maze = maze;
            this.diffConfig = diffConfig;
            this.r = maze.monsterSpawn.r;
            this.c = maze.monsterSpawn.c;
            this.facing = DIR_SOUTH;

            this.prevR = this.r;
            this.prevC = this.c;
            this.prevYaw = MONSTER_DIR_YAWS[this.facing];

            this.curX = this.c * maze.tileSize + maze.tileSize / 2;
            this.curY = 0;
            this.curZ = this.r * maze.tileSize + maze.tileSize / 2;
            this.curYaw = this.prevYaw;

            this.state = "DORMANT";
            this.stateTimer = diffConfig.relentlessChase ? 3.5 : 5.0;
            this.stepCooldown = 0.8;
            this.currentPath = [];
            this.roarCooldown = 0;
            this.hugCooldown = 0;
            this.lostSightTimer = 0;
            this.hasLOS = false;
            this.lastSeenR = this.r;
            this.lastSeenC = this.c;

            this.isAnimating = false;
            this.animProgress = 1.0;
            this.animDuration = diffConfig.patrolAnim;

            this.isTurningToPlayer = false;
            this.isTurningInPlace = false;
            this.turnTargetYaw = this.curYaw;
        }

        normalizeAngle(a) {
            while (a <= -Math.PI) a += Math.PI * 2;
            while (a > Math.PI) a -= Math.PI * 2;
            return a;
        }

        yawToCardinalDir(yaw) {
            const fx = Math.sin(yaw);
            const fz = Math.cos(yaw);
            if (Math.abs(fz) >= Math.abs(fx)) {
                return fz < 0 ? DIR_NORTH : DIR_SOUTH;
            }
            return fx > 0 ? DIR_EAST : DIR_WEST;
        }

        getYawToPoint(tx, tz) {
            const dx = tx - this.curX;
            const dz = tz - this.curZ;
            if (Math.hypot(dx, dz) < 1e-4) return this.curYaw;
            return Math.atan2(dx, dz);
        }

        isFacingPoint(tx, tz, maxAngleRad = 0.55) {
            const dx = tx - this.curX;
            const dz = tz - this.curZ;
            if (Math.hypot(dx, dz) < 1e-4) return true;
            const targetYaw = Math.atan2(dx, dz);
            return Math.abs(this.normalizeAngle(targetYaw - this.curYaw)) <= maxAngleRad;
        }

        ensureTurnToPlayer(player) {
            if (!player || this.isFacingPoint(player.curX, player.curZ, 0.50)) return;
            this.isTurningToPlayer = true;
            this.isTurningInPlace = false;
        }

        rotateTowardYaw(targetYaw, dt, turnRate = 9.5) {
            const diff = this.normalizeAngle(targetYaw - this.curYaw);
            const maxStep = turnRate * dt;
            if (Math.abs(diff) <= maxStep || Math.abs(diff) <= 0.09) {
                this.curYaw = targetYaw;
                this.prevYaw = this.curYaw;
                this.facing = this.yawToCardinalDir(this.curYaw);
                return true;
            }
            this.curYaw += Math.sign(diff) * maxStep;
            this.prevYaw = this.curYaw;
            this.facing = this.yawToCardinalDir(this.curYaw);
            return false;
        }

        update(dt, player) {
            if (cheatState.freezeBear) {
                this.hasLOS = false;
                return;
            }

            if (this.roarCooldown > 0) this.roarCooldown -= dt;
            if (this.hugCooldown > 0) this.hugCooldown -= dt;

            if (this.isAnimating) {
                this.animProgress = Math.min(1.0, this.animProgress + dt / this.animDuration);
                const t = this.animProgress;
                const ease = 1 - Math.pow(1 - t, 3);

                const startX = this.prevC * this.maze.tileSize + this.maze.tileSize / 2;
                const startZ = this.prevR * this.maze.tileSize + this.maze.tileSize / 2;
                const targetX = this.c * this.maze.tileSize + this.maze.tileSize / 2;
                const targetZ = this.r * this.maze.tileSize + this.maze.tileSize / 2;

                this.curX = startX + (targetX - startX) * ease;
                this.curZ = startZ + (targetZ - startZ) * ease;

                if (this.isTurningToPlayer) {
                    const liveYaw = this.getYawToPoint(player.curX, player.curZ);
                    if (this.rotateTowardYaw(liveYaw, dt, 10.5)) {
                        this.isTurningToPlayer = false;
                    }
                } else {
                    const angleDiff = this.normalizeAngle(MONSTER_DIR_YAWS[this.facing] - this.prevYaw);
                    this.curYaw = this.prevYaw + angleDiff * ease;
                }

                if (this.animProgress >= 1.0) {
                    this.isAnimating = false;
                    this.prevR = this.r;
                    this.prevC = this.c;
                    this.prevYaw = this.curYaw;
                }
            }

            const isInvisible = cheatState.invisible;
            const distTiles = Math.hypot(player.r - this.r, player.c - this.c);
            const hasLOS = !isInvisible && distTiles < this.diffConfig.losRange && this.maze.hasLineOfSight(this.r, this.c, player.r, player.c);
            const canHear = !isInvisible && distTiles < 6.0 && player.isMoving;
            const touchBehind = !isInvisible && this.hugCooldown <= 0 && distTiles <= 1.25;
            this.hasLOS = hasLOS;

            switch (this.state) {
                case "DORMANT":
                    this.stateTimer -= dt;
                    if (this.hugCooldown <= 0 && (this.stateTimer <= 0 || canHear || hasLOS || touchBehind)) {
                        if (hasLOS || touchBehind || (this.diffConfig.relentlessChase && !isInvisible)) {
                            this.triggerChase(player, distTiles);
                        } else {
                            this.state = "PATROL";
                        }
                    }
                    break;

                case "PATROL":
                    if (hasLOS || touchBehind || (this.diffConfig.relentlessChase && !isInvisible)) {
                        this.triggerChase(player, distTiles);
                    } else if (canHear) {
                        this.state = "SUSPICIOUS";
                        this.currentPath = this.maze.findPath(this.r, this.c, player.r, player.c);
                    } else if (this.currentPath.length === 0) {
                        this.pickRandomPatrolPoint();
                    }
                    break;

                case "SUSPICIOUS":
                    if (hasLOS || touchBehind || (this.diffConfig.relentlessChase && !isInvisible)) {
                        this.triggerChase(player, distTiles);
                    } else if (this.currentPath.length === 0) {
                        this.state = "SEARCH";
                        this.stateTimer = 3.5;
                    }
                    break;

                case "CHASE":
                    if (isInvisible) {
                        this.state = "SEARCH";
                        this.stateTimer = 3.0;
                        this.currentPath = [];
                        this.lostSightTimer = 0;
                        this.isTurningToPlayer = false;
                        break;
                    }

                    if (this.diffConfig.relentlessChase) {
                        this.lostSightTimer = 0;
                        this.lastSeenR = player.r;
                        this.lastSeenC = player.c;
                        this.currentPath = this.maze.findPath(this.r, this.c, player.r, player.c);
                    } else if (hasLOS || touchBehind) {
                        this.lostSightTimer = 0;
                        this.lastSeenR = player.r;
                        this.lastSeenC = player.c;
                        this.currentPath = this.maze.findPath(this.r, this.c, player.r, player.c);
                    } else {
                        this.lostSightTimer += dt;
                        this.currentPath = this.maze.findPath(this.r, this.c, this.lastSeenR, this.lastSeenC);
                        if (this.lostSightTimer >= 3.0) {
                            this.state = "SEARCH";
                            this.stateTimer = 3.5;
                            this.currentPath = [];
                            this.lostSightTimer = 0;
                            this.isTurningToPlayer = false;
                        }
                    }

                    // If player slipped close beside/behind Pinky, face player before lunging/catching
                    if (!this.isAnimating && !this.isTurningToPlayer && distTiles <= 1.55 && !this.isFacingPoint(player.curX, player.curZ, 0.72)) {
                        this.isTurningToPlayer = true;
                        this.isTurningInPlace = false;
                    }
                    break;

                case "SEARCH":
                    this.stateTimer -= dt;
                    if (hasLOS || touchBehind || (this.diffConfig.relentlessChase && !isInvisible)) {
                        this.triggerChase(player, distTiles);
                    } else if (this.stateTimer <= 0) {
                        this.state = "PATROL";
                    }
                    break;
            }

            // Turn to face player FIRST before moving/chasing
            if (this.isTurningToPlayer) {
                if (this.isAnimating) return;
                const faceYaw = this.getYawToPoint(player.curX, player.curZ);
                if (this.rotateTowardYaw(faceYaw, dt, 10.0)) {
                    this.isTurningToPlayer = false;
                    this.currentPath = this.maze.findPath(this.r, this.c, player.r, player.c);
                    this.stepCooldown = 0;
                } else {
                    return;
                }
            }

            // Finish in-place 180-degree path reversal before advancing into next tile
            if (this.isTurningInPlace) {
                if (this.isAnimating) return;
                if (this.rotateTowardYaw(this.turnTargetYaw, dt, 10.0)) {
                    this.isTurningInPlace = false;
                    this.stepCooldown = 0;
                } else {
                    return;
                }
            }

            this.stepCooldown -= dt;
            const stepInterval = (this.state === "CHASE") ? this.diffConfig.chaseStep : this.diffConfig.patrolStep;

            if (this.state !== "DORMANT" && this.stepCooldown <= 0 && !this.isAnimating) {
                this.stepCooldown = stepInterval;
                this.executeNextStep(player, distTiles);
            }
        }

        executeNextStep(player, distTiles) {
            if (this.currentPath.length > 0) {
                const next = this.currentPath[0];
                const nextR = next[0];
                const nextC = next[1];

                const dr = nextR - this.r;
                const dc = nextC - this.c;

                let nextFacing = this.facing;
                if (dr === -1) nextFacing = DIR_NORTH;
                else if (dr === 1) nextFacing = DIR_SOUTH;
                else if (dc === -1) nextFacing = DIR_WEST;
                else if (dc === 1) nextFacing = DIR_EAST;

                // Never walk or lunge while still facing backwards: turn in place first if > ~100 deg
                const targetYaw = MONSTER_DIR_YAWS[nextFacing];
                if (Math.abs(this.normalizeAngle(targetYaw - this.curYaw)) > 1.75) {
                    this.isTurningInPlace = true;
                    this.turnTargetYaw = targetYaw;
                    return;
                }

                this.currentPath.shift();
                this.facing = nextFacing;

                this.prevR = this.r;
                this.prevC = this.c;
                this.prevYaw = this.curYaw;

                this.r = nextR;
                this.c = nextC;

                this.isAnimating = true;
                this.animProgress = 0;
                this.animDuration = (this.state === "CHASE") ? this.diffConfig.chaseAnim : this.diffConfig.patrolAnim;

                const angleDiff = DIR_ANGLES[this.facing] - DIR_ANGLES[player.facing];
                audio.playMonsterFootstep(distTiles, angleDiff);
            }
        }

        triggerChase(player, distTiles) {
            const wasChasing = this.state === "CHASE";
            if (!wasChasing && this.roarCooldown <= 0) {
                audio.playMonsterRoar(distTiles);
                this.roarCooldown = 6.0;
            }
            this.state = "CHASE";
            this.lostSightTimer = 0;
            this.lastSeenR = player.r;
            this.lastSeenC = player.c;

            if (!wasChasing) {
                // Already facing player -> chase immediately; otherwise turn toward player first!
                if (this.isFacingPoint(player.curX, player.curZ, 0.55)) {
                    this.isTurningToPlayer = false;
                    this.stepCooldown = Math.min(this.stepCooldown, 0.05);
                } else {
                    this.isTurningToPlayer = true;
                    this.isTurningInPlace = false;
                }
            }
        }

        pickRandomPatrolPoint() {
            const candidates = [];
            for (let r = 1; r < this.maze.rows - 1; r += 2) {
                for (let c = 1; c < this.maze.cols - 1; c += 2) {
                    if (this.maze.grid[r][c] === 0 && (r !== this.r || c !== this.c)) {
                        candidates.push([r, c]);
                    }
                }
            }
            if (candidates.length > 0) {
                const target = candidates[Math.floor(Math.random() * candidates.length)];
                this.currentPath = this.maze.findPath(this.r, this.c, target[0], target[1]);
            }
        }
    }

    // ==========================================
    // 8. PLAYER CONTROLLER
    // ==========================================
    class PlayerController {
        constructor(maze, isInputBlocked = null) {
            this.maze = maze;
            this.isInputBlocked = isInputBlocked;
            this.r = 1;
            this.c = 1;
            this.facing = DIR_NORTH;

            this.prevR = this.r;
            this.prevC = this.c;
            this.prevYaw = DIR_ANGLES[this.facing];

            this.curX = this.c * maze.tileSize + maze.tileSize / 2;
            this.curY = 1.45;
            this.curZ = this.r * maze.tileSize + maze.tileSize / 2;
            this.curYaw = this.prevYaw;

            this.isAnimating = false;
            this.animProgress = 1.0;
            this.animDuration = 0.16;
            this.isBump = false;
            this.isMoving = false;
            this.isContinuousStep = false;
            this.heldForwardKeys = new Set();
            this.isTouchForwardHeld = false;
            this.forwardHoldTime = 0;
            this.queuedTurn = null;
            this._cleanupFns = [];

            this.revealSurroundings();
            this.initListeners();
        }

        isForwardHeld() {
            return this.heldForwardKeys.size > 0 || this.isTouchForwardHeld;
        }

        clearHeldInputs() {
            this.heldForwardKeys.clear();
            this.isTouchForwardHeld = false;
            this.forwardHoldTime = 0;
            this.queuedTurn = null;
        }

        revealSurroundings() {
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    const rr = this.r + dr;
                    const cc = this.c + dc;
                    if (rr >= 0 && rr < this.maze.rows && cc >= 0 && cc < this.maze.cols) {
                        this.maze.explored[rr][cc] = true;
                    }
                }
            }
        }

        initListeners() {
            const onKeyDown = (e) => {
                if (e.repeat) return;
                if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
                if (this.isInputBlocked && this.isInputBlocked()) return;

                if (e.code === "KeyW" || e.code === "ArrowUp") {
                    if (!this.heldForwardKeys.has(e.code)) {
                        if (!this.isForwardHeld()) {
                            this.forwardHoldTime = 0;
                        }
                        this.heldForwardKeys.add(e.code);
                        this.tryStepForward(true);
                    }
                } else if (e.code === "KeyA" || e.code === "ArrowLeft" || e.code === "KeyQ") {
                    this.turnRelative(-1);
                } else if (e.code === "KeyD" || e.code === "ArrowRight" || e.code === "KeyE") {
                    this.turnRelative(1);
                } else if (e.code === "KeyS" || e.code === "ArrowDown") {
                    this.turnRelative(2);
                }

                if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
                    e.preventDefault();
                }
            };

            const onKeyUp = (e) => {
                if (e.code === "KeyW" || e.code === "ArrowUp") {
                    this.heldForwardKeys.delete(e.code);
                    if (!this.isForwardHeld()) {
                        this.forwardHoldTime = 0;
                    }
                }
            };

            const onWindowBlur = () => {
                this.clearHeldInputs();
            };

            window.addEventListener("keydown", onKeyDown);
            window.addEventListener("keyup", onKeyUp);
            window.addEventListener("blur", onWindowBlur);
            this._cleanupFns.push(() => {
                window.removeEventListener("keydown", onKeyDown);
                window.removeEventListener("keyup", onKeyUp);
                window.removeEventListener("blur", onWindowBlur);
            });

            const btnUp = $("btnUp");
            if (btnUp) {
                const startHold = (e) => {
                    e.preventDefault();
                    if (this.isInputBlocked && this.isInputBlocked()) return;
                    if (!this.isForwardHeld()) {
                        this.forwardHoldTime = 0;
                    }
                    this.isTouchForwardHeld = true;
                    audio.playButtonClick();
                    this.tryStepForward(true);
                };
                const endHold = () => {
                    this.isTouchForwardHeld = false;
                    if (!this.isForwardHeld()) {
                        this.forwardHoldTime = 0;
                    }
                };
                btnUp.addEventListener("pointerdown", startHold);
                btnUp.addEventListener("pointerup", endHold);
                btnUp.addEventListener("pointercancel", endHold);
                btnUp.addEventListener("pointerleave", endHold);
                this._cleanupFns.push(() => {
                    btnUp.removeEventListener("pointerdown", startHold);
                    btnUp.removeEventListener("pointerup", endHold);
                    btnUp.removeEventListener("pointercancel", endHold);
                    btnUp.removeEventListener("pointerleave", endHold);
                });
            }

            const bindTouchBtn = (id, action) => {
                const btn = $(id);
                if (!btn) return;
                const onTouch = (e) => {
                    e.preventDefault();
                    if (this.isInputBlocked && this.isInputBlocked()) return;
                    audio.playButtonClick();
                    action();
                };
                const onClick = (e) => {
                    e.preventDefault();
                    if (this.isInputBlocked && this.isInputBlocked()) return;
                    audio.playButtonClick();
                    action();
                };
                btn.addEventListener("touchstart", onTouch, { passive: false });
                btn.addEventListener("click", onClick);
                this._cleanupFns.push(() => {
                    btn.removeEventListener("touchstart", onTouch);
                    btn.removeEventListener("click", onClick);
                });
            };

            bindTouchBtn("btnLeft", () => this.turnRelative(-1));
            bindTouchBtn("btnRight", () => this.turnRelative(1));
            bindTouchBtn("btnDown", () => this.turnRelative(2));
            bindTouchBtn("btnTurnLeft", () => this.turnRelative(-1));
            bindTouchBtn("btnTurnRight", () => this.turnRelative(1));
        }

        destroy() {
            this.clearHeldInputs();
            this._cleanupFns.forEach((fn) => fn());
            this._cleanupFns = [];
        }

        turnRelative(delta) {
            if (this.isAnimating) {
                this.queuedTurn = delta;
                return;
            }
            audio.resume();
            audio.playTurnSound();

            this.prevYaw = this.curYaw;
            this.facing = (this.facing + delta + 4) % 4;

            this.isAnimating = true;
            this.isBump = false;
            this.isContinuousStep = false;
            this.animProgress = 0;
            this.animDuration = cheatState.speedBoost ? 0.05 : 0.14;
            this.isMoving = false;
        }

        tryStepForward(allowBump = true) {
            if (this.isAnimating) return;
            audio.resume();

            const [dr, dc] = DIR_DELTAS[this.facing];
            const nextR = this.r + dr;
            const nextC = this.c + dc;

            if (this.maze.isWalkable(nextR, nextC)) {
                this.prevR = this.r;
                this.prevC = this.c;
                this.r = nextR;
                this.c = nextC;

                this.isAnimating = true;
                this.isBump = false;
                this.isContinuousStep = !allowBump;
                this.animProgress = 0;
                this.animDuration = cheatState.speedBoost ? 0.06 : (allowBump ? 0.23 : 0.28);
                this.isMoving = true;

                audio.playStepSound();
            } else if (allowBump) {
                this.isAnimating = true;
                this.isBump = true;
                this.isContinuousStep = false;
                this.animProgress = 0;
                this.animDuration = cheatState.speedBoost ? 0.06 : 0.12;
                this.isMoving = false;
                audio.playBump();
            }
        }

        update(dt) {
            if (this.isInputBlocked && this.isInputBlocked()) {
                this.clearHeldInputs();
            } else if (this.isForwardHeld()) {
                this.forwardHoldTime += dt;
            }

            if (this.isAnimating) {
                this.animProgress = Math.min(1.0, this.animProgress + dt / this.animDuration);
                const t = this.animProgress;
                const ease = this.isContinuousStep ? t : (1 - Math.pow(1 - t, 3));

                let targetYaw = DIR_ANGLES[this.facing];
                let angleDiff = targetYaw - this.prevYaw;
                while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
                while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                this.curYaw = this.prevYaw + angleDiff * ease;

                const startX = this.prevC * this.maze.tileSize + this.maze.tileSize / 2;
                const startZ = this.prevR * this.maze.tileSize + this.maze.tileSize / 2;
                const targetX = this.c * this.maze.tileSize + this.maze.tileSize / 2;
                const targetZ = this.r * this.maze.tileSize + this.maze.tileSize / 2;

                if (this.isBump) {
                    const bounceFactor = Math.sin(t * Math.PI) * 0.22;
                    const [dr, dc] = DIR_DELTAS[this.facing];
                    this.curX = startX + dc * this.maze.tileSize * bounceFactor;
                    this.curZ = startZ + dr * this.maze.tileSize * bounceFactor;
                    this.curY = 1.45;
                } else {
                    this.curX = startX + (targetX - startX) * ease;
                    this.curZ = startZ + (targetZ - startZ) * ease;
                    this.curY = 1.45 + Math.sin(t * Math.PI) * 0.05;
                }

                if (this.animProgress >= 1.0) {
                    this.isAnimating = false;
                    this.isBump = false;
                    this.isMoving = false;
                    this.isContinuousStep = false;
                    this.prevR = this.r;
                    this.prevC = this.c;
                    this.prevYaw = DIR_ANGLES[this.facing];
                }
            } else {
                this.curY = 1.45;
            }

            if (!this.isAnimating) {
                const holdThreshold = cheatState.speedBoost ? 0.14 : 0.23;
                if (this.queuedTurn !== null) {
                    const turn = this.queuedTurn;
                    this.queuedTurn = null;
                    this.turnRelative(turn);
                } else if (this.isForwardHeld() && this.forwardHoldTime >= holdThreshold) {
                    this.tryStepForward(false);
                }
            }

            this.revealSurroundings();
        }
    }

    // ==========================================
    // 9. MAIN GAME ORCHESTRATOR
    // ==========================================
    class DungeonGame {
        constructor() {
            this.renderer = new DungeonRenderer(canvas);
            this.maze = null;
            this.monster = null;
            this.player = null;

            this.state = "START";
            this.difficulty = "normal";
            this.diffConfig = DIFFICULTY_CONFIGS.normal;
            this.keysCollected = 0;
            this.survivalSeconds = 0;
            this.survivalInterval = null;
            this.lastFrameTime = performance.now();

            this.toastTimer = null;
            this.heartbeatTimer = 0;
            this.currentBPM = 72;
            this.isCheatModalOpen = false;
            this.bonusKeySpawned = false;
            this.randomJumpscareTimer = 10.0;
            this.jumpscareHideTimeout = null;
            this.lastJumpscareVariant = -1;

            this.bestTime = localStorage.getItem(`${BEST_TIME_KEY}_${this.difficulty}`) || null;
            this.initEvents();
            this.setDifficulty("normal", false);
            this.buildDungeon();
        }

        setDifficulty(diffId, rebuild = false) {
            if (!DIFFICULTY_CONFIGS[diffId]) return;
            this.difficulty = diffId;
            this.diffConfig = DIFFICULTY_CONFIGS[diffId];
            this.bonusKeySpawned = false;
            this.bestTime = localStorage.getItem(`${BEST_TIME_KEY}_${this.difficulty}`) || null;
            audio.setDifficulty(this.difficulty);

            diffCards.forEach((card) => {
                const isSelected = card.dataset.difficulty === diffId;
                card.classList.toggle("active", isSelected);
                card.setAttribute("aria-checked", isSelected ? "true" : "false");
            });

            if (hudDifficultyBtn) {
                hudDifficultyBtn.textContent = this.diffConfig.label;
                hudDifficultyBtn.className = `diff-pill ${diffId}`;
            }

            if (missionStep1 && missionStep2 && missionStep3) {
                if (diffId === "easy") {
                    missionStep1.innerHTML = "<strong>Cari 2 Kunci Pelangi</strong>: Kunci Mint dan Madu di sudut labirin.";
                    missionStep2.innerHTML = "<strong>Pelukan Hangat Pinky</strong>: Jika tertangkap, Pinky hanya memelukmu (tidak mati!).";
                    missionStep3.innerHTML = "<strong>Buka Pintu Kejutan Pelangi</strong> setelah kedua kunci berhasil terkumpul!";
                } else if (diffId === "hard") {
                    missionStep1.innerHTML = "<strong>Cari 3 Kunci Pelangi</strong> di koridor berdinding bercak darah yang mulai gelap.";
                    missionStep2.innerHTML = "<strong>Pinky Lebih Cepat &amp; Seram</strong>: Sudut peta tertutup bayangan gelap!";
                    missionStep3.innerHTML = "<strong>Buka Pintu Kejutan</strong> dengan ketiga kunci sebelum tertangkap!";
                } else if (diffId === "veryhard") {
                    missionStep1.innerHTML = "<strong>Cari 3 + 1 Kunci Terkutuk</strong> di tengah kegelapan pekat &amp; bercak darah.";
                    missionStep2.innerHTML = "<strong>Kejar Tanpa Henti &amp; Jumpscare Acak</strong>: Pinky terus memburu &amp; jantung berpacu kencang!";
                    missionStep3.innerHTML = "<strong>Ambil Kunci Tambahan ke-4</strong> setelah 3 kunci didapat untuk kabur!";
                } else {
                    missionStep1.innerHTML = "<strong>Cari 3 Kunci Pelangi</strong>: Kunci Mint, Madu, dan Stroberi di sudut labirin.";
                    missionStep2.innerHTML = "<strong>Main Petak Umpet</strong>: Jangan sampai tertangkap pelukan Pinky si Beruang Pink!";
                    missionStep3.innerHTML = "<strong>Buka Pintu Kejutan Pelangi</strong> setelah ketiga kunci berhasil terkumpul!";
                }
            }

            if (minimapOverlay) {
                minimapOverlay.classList.toggle("horror-mode", this.diffConfig.horrorLevel > 0);
            }
            if (radarBox) {
                radarBox.classList.toggle("horror-frame", diffId === "hard");
                radarBox.classList.toggle("veryhard-frame", diffId === "veryhard");
            }

            this.updateKeysUI();
            if (rebuild) {
                this.buildDungeon();
                this.drawPersonaRadar();
            }
        }

        openDifficultyMenu() {
            if (this.survivalInterval) {
                clearInterval(this.survivalInterval);
                this.survivalInterval = null;
            }
            this.clearJumpscare();
            this.state = "START";
            this.hideAllModals();
            this.closeCheatModals();
            startScreen.classList.remove("hidden");
        }

        getRequiredKeysCount() {
            if (this.diffConfig.bonusKeyAfterThree && this.bonusKeySpawned) {
                return 4;
            }
            return this.diffConfig.keysRequired;
        }

        spawnBonusKey(silent = false) {
            if (!this.maze || this.bonusKeySpawned) return;
            const gate = this.maze.exitGate;
            const occupied = new Set(this.maze.keys.map((k) => `${k.r},${k.c}`));
            occupied.add(`${gate.r},${gate.c}`);
            if (this.player) occupied.add(`${this.player.r},${this.player.c}`);

            const candidates = [];
            for (let r = 1; r < this.maze.rows - 1; r++) {
                for (let c = 1; c < this.maze.cols - 1; c++) {
                    if (this.maze.grid[r][c] === 0 && !occupied.has(`${r},${c}`)) {
                        const dist = this.player ? Math.hypot(r - this.player.r, c - this.player.c) : 0;
                        candidates.push({ r, c, dist });
                    }
                }
            }

            if (candidates.length === 0) return;
            candidates.sort((a, b) => b.dist - a.dist);
            const poolSize = Math.min(6, candidates.length);
            const picked = candidates[Math.floor(Math.random() * poolSize)];

            this.maze.keys.push({
                id: 4,
                name: "Kunci Terkutuk (Darah)",
                color: [1.0, 0.08, 0.16, 1],
                r: picked.r,
                c: picked.c,
                x: picked.c * this.maze.tileSize + this.maze.tileSize / 2,
                y: 1.0,
                z: picked.r * this.maze.tileSize + this.maze.tileSize / 2,
                collected: false
            });

            this.bonusKeySpawned = true;
            this.updateKeysUI();
            this.drawPersonaRadar();

            if (!silent) {
                audio.playBonusKeySpawn();
                this.showToast("🩸 3 Kunci terkumpul... MUNCUL 1 KUNCI TAMBAHAN TERKUTUK! Ambil Kunci ke-4 untuk menang!");
            }
        }

        buildDungeon() {
            if (this.player && this.player.destroy) {
                this.player.destroy();
            }
            this.clearJumpscare();
            this.bonusKeySpawned = false;
            this.randomJumpscareTimer = 9 + Math.random() * 9;
            this.maze = new DungeonMaze(21, 21, 3.6, this.diffConfig.keysRequired);
            this.renderer.buildMazeBuffers(this.maze);
            this.monster = new MonsterAI(this.maze, this.diffConfig);
            this.player = new PlayerController(this.maze, () => this.isCheatModalOpen || this.state !== "PLAYING");
            this.keysCollected = 0;
            this.updateKeysUI();
            if (cheatState.fullMap) {
                this.revealFullMaze();
            }

            const distTiles = Math.hypot(this.player.r - this.monster.r, this.player.c - this.monster.c);
            this.updateMonsterStatus(distTiles);
            audio.updateAmbience(this.monster.state, distTiles);
            playerCoordsEl.textContent = `Labirin [Baris: ${this.player.r}, Kolom: ${this.player.c}]`;
        }

        revealFullMaze() {
            if (!this.maze) return;
            for (let r = 0; r < this.maze.rows; r++) {
                for (let c = 0; c < this.maze.cols; c++) {
                    this.maze.explored[r][c] = true;
                }
            }
        }

        startNewGame() {
            audio.init();
            audio.resume();
            audio.setDifficulty(this.difficulty);

            this.buildDungeon();
            this.survivalSeconds = 0;
            survivalTimerEl.textContent = "00:00";
            this.state = "PLAYING";

            this.hideAllModals();
            this.closeCheatModals();

            if (this.difficulty === "easy") {
                this.showToast("🌸 Mode Easy: Kumpulkan 2 Kunci Pelangi! Pinky hanya memeluk!");
            } else if (this.difficulty === "hard") {
                this.showToast("🩸 Mode Hard: Dinding berdarah & lorong gelap... Pinky lebih cepat!");
            } else if (this.difficulty === "veryhard") {
                this.showToast("💀 Mode Very Hard: Kegelapan pekat, kejar tanpa henti, & 3+1 Kunci Terkutuk!");
            } else {
                this.showToast("🧸 Ayo Main Petak Umpet! Kumpulkan 3 Kunci Pelangi!");
            }

            if (this.survivalInterval) clearInterval(this.survivalInterval);
            this.survivalInterval = setInterval(() => {
                if (this.state === "PLAYING" && !this.isCheatModalOpen) {
                    this.survivalSeconds++;
                    survivalTimerEl.textContent = this.formatTime(this.survivalSeconds);
                }
            }, 1000);
        }

        initEvents() {
            const unlockAudio = () => {
                audio.init();
                audio.resume();
            };
            window.addEventListener("click", unlockAudio, { once: true });
            window.addEventListener("keydown", unlockAudio, { once: true });
            window.addEventListener("touchstart", unlockAudio, { once: true });

            document.querySelectorAll("button, .icon-button, .cta-button, .touch-btn, .touch-action-btn, .diff-card").forEach(btn => {
                btn.addEventListener("mouseenter", () => audio.playButtonHover());
            });

            diffCards.forEach((card) => {
                card.addEventListener("click", () => {
                    audio.playButtonClick();
                    const chosen = card.dataset.difficulty;
                    this.setDifficulty(chosen, true);
                });
            });

            startGameBtn.addEventListener("click", () => {
                audio.playUiConfirm();
                this.startNewGame();
            });
            restartBtn.addEventListener("click", () => {
                audio.playUiConfirm();
                this.startNewGame();
            });
            playAgainBtn.addEventListener("click", () => {
                audio.playUiConfirm();
                this.startNewGame();
            });
            quickRestartBtn.addEventListener("click", () => {
                audio.playButtonClick();
                this.startNewGame();
            });
            if (goChangeDiffBtn) {
                goChangeDiffBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    this.openDifficultyMenu();
                });
            }
            if (vicChangeDiffBtn) {
                vicChangeDiffBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    this.openDifficultyMenu();
                });
            }
            if (changeDiffBtn) {
                changeDiffBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    this.openDifficultyMenu();
                });
            }
            if (hudDifficultyBtn) {
                hudDifficultyBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    this.openDifficultyMenu();
                });
            }

            muteButton.addEventListener("click", () => {
                audio.init();
                audio.playButtonClick();
                const muted = audio.toggleMute();
                if (muteIconImg) {
                    muteIconImg.src = muted
                        ? "assets/ui/main-menu/tombol suara-nonactive.png"
                        : "assets/ui/main-menu/tombol suara.png";
                }
                if (muteLabel) {
                    muteLabel.textContent = muted ? "Suara OFF" : "Suara ON";
                } else {
                    muteButton.textContent = muted ? "🔇 Suara OFF" : "🔊 Suara ON";
                }
                muteButton.setAttribute("aria-pressed", muted ? "true" : "false");
            });

            mapToggleBtn.addEventListener("click", () => {
                audio.playButtonClick();
                minimapOverlay.classList.toggle("hidden");
            });

            if (fullscreenBtn) {
                fullscreenBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    this.toggleFullscreen();
                });
            }

            const onFullscreenChange = () => this.updateFullscreenUI();
            document.addEventListener("fullscreenchange", onFullscreenChange);
            document.addEventListener("webkitfullscreenchange", onFullscreenChange);
            document.addEventListener("mozfullscreenchange", onFullscreenChange);
            document.addEventListener("MSFullscreenChange", onFullscreenChange);

            howToPlayBtn.addEventListener("click", () => {
                audio.playButtonClick();
                alert("CARA BERMAIN CARNIVAL MADNESS:\n\n• W (atau Panah Atas) : Tekan sekali untuk maju 1 petak, tahan untuk maju terus\n• A (atau Panah Kiri) : Menoleh ke Kiri (90°)\n• D (atau Panah Kanan) : Menoleh ke Kanan (90°)\n• S (atau Panah Bawah) : Putar Balik ke Belakang (180°)\n• M : Buka / Tutup Peta Mini\n• F : Mode Layar Penuh (Fullscreen)\n\nTINGKAT KESULITAN:\n• Easy : Hanya butuh 2 kunci & Pinky hanya memeluk (tidak mati)\n• Normal : 3 kunci, petak umpet klasik\n• Hard : Dinding bercak darah, agak gelap, Pinky lebih cepat, peta bersudut gelap, audio seram\n• Very Hard : Sangat gelap, bingkai peta sangat gelap, Pinky mengejar tanpa henti walau jauh, detak jantung selalu kencang, ada kunci tambahan ke-4 setelah 3 kunci, dan jumpscare acak!");
            });

            this.initCheatEvents();

            window.addEventListener("keydown", (e) => {
                if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
                    if (e.code === "Escape" && this.isCheatModalOpen) {
                        this.closeCheatModals();
                    }
                    return;
                }

                if (e.code === "Escape" && this.isCheatModalOpen) {
                    this.closeCheatModals();
                    return;
                }

                if (e.code === "Backquote") {
                    e.preventDefault();
                    audio.playButtonClick();
                    if (this.isCheatModalOpen) this.closeCheatModals();
                    else this.openCheatModal();
                    return;
                }

                if (this.isCheatModalOpen) return;

                if (e.code === "KeyM") {
                    audio.playButtonClick();
                    minimapOverlay.classList.toggle("hidden");
                }
                if (e.code === "KeyF" && !e.ctrlKey && !e.altKey && !e.metaKey) {
                    e.preventDefault();
                    audio.playButtonClick();
                    this.toggleFullscreen();
                }
                if (this.state === "START" && (e.code === "Enter" || e.code === "Space")) {
                    if (e.target && e.target.classList && e.target.classList.contains("diff-card")) return;
                    audio.playUiConfirm();
                    this.startNewGame();
                }
                if (this.state === "GAMEOVER" && (e.code === "Enter" || e.code === "Space")) {
                    audio.playUiConfirm();
                    this.startNewGame();
                }
                if (this.state === "VICTORY" && (e.code === "Enter" || e.code === "Space")) {
                    audio.playUiConfirm();
                    this.startNewGame();
                }
            });
        }

        initCheatEvents() {
            if (cheatBtn) {
                cheatBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    if (this.isCheatModalOpen) {
                        this.closeCheatModals();
                    } else {
                        this.openCheatModal();
                    }
                });
            }

            if (toggleCheatPassBtn && cheatPasswordInput) {
                toggleCheatPassBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    const isHidden = cheatPasswordInput.type === "password";
                    cheatPasswordInput.type = isHidden ? "text" : "password";
                    toggleCheatPassBtn.textContent = isHidden ? "🙈" : "👁️";
                });
            }

            if (cancelCheatAuthBtn) {
                cancelCheatAuthBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    this.closeCheatModals();
                });
            }

            if (closeCheatMenuBtn) {
                closeCheatMenuBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    this.closeCheatModals();
                });
            }

            if (cheatAuthForm) {
                cheatAuthForm.addEventListener("submit", (e) => {
                    e.preventDefault();
                    const entered = (cheatPasswordInput.value || "").trim().toUpperCase();
                    if (entered === SESSION_CHEAT_PASSWORD) {
                        cheatUnlocked = true;
                        if (cheatBtn) {
                            cheatBtn.classList.add("unlocked");
                            cheatBtn.textContent = "🛠️ Cheat";
                        }
                        if (cheatAuthError) cheatAuthError.classList.add("hidden");
                        cheatPasswordInput.value = "";
                        audio.playUiConfirm();
                        cheatAuthModal.classList.add("hidden");
                        cheatMenuModal.classList.remove("hidden");
                        this.showToast("🔓 Sandi benar! Menu Cheat terbuka untuk sesi ini.");
                    } else {
                        audio.playBump();
                        if (cheatAuthError) {
                            cheatAuthError.textContent = "❌ Sandi salah! Sandi berubah setiap kali halaman di-reload.";
                            cheatAuthError.classList.remove("hidden");
                        }
                        cheatPasswordInput.select();
                    }
                });
            }

            const bindCheatToggle = (el, key, onChange) => {
                if (!el) return;
                el.addEventListener("change", () => {
                    audio.playButtonClick();
                    cheatState[key] = el.checked;
                    if (onChange) onChange(el.checked);
                });
            };

            bindCheatToggle(cheatGodMode, "godMode");
            bindCheatToggle(cheatInvisible, "invisible", (enabled) => {
                if (enabled && this.monster && (this.monster.state === "CHASE" || this.monster.state === "SUSPICIOUS")) {
                    this.monster.state = "SEARCH";
                    this.monster.stateTimer = 2.5;
                    this.monster.currentPath = [];
                    this.monster.lostSightTimer = 0;
                    this.monster.hasLOS = false;
                }
            });
            bindCheatToggle(cheatFreezeBear, "freezeBear", () => {
                if (this.monster && this.player) {
                    const d = Math.hypot(this.player.r - this.monster.r, this.player.c - this.monster.c);
                    this.updateMonsterStatus(d);
                }
            });
            bindCheatToggle(cheatSpeedBoost, "speedBoost");
            bindCheatToggle(cheatFullMap, "fullMap", (enabled) => {
                if (enabled) {
                    this.revealFullMaze();
                    minimapOverlay.classList.remove("hidden");
                }
                this.drawPersonaRadar();
            });

            if (cheatGetAllKeysBtn) {
                cheatGetAllKeysBtn.addEventListener("click", () => {
                    if (!this.maze) return;
                    if (this.diffConfig.bonusKeyAfterThree && !this.bonusKeySpawned) {
                        this.spawnBonusKey(true);
                    }
                    const req = this.getRequiredKeysCount();
                    this.maze.keys.forEach((k) => { k.collected = true; });
                    this.keysCollected = req;
                    this.updateKeysUI();
                    audio.playKeyPickup();
                    this.drawPersonaRadar();
                    this.showToast(`🗝️ Cheat: Semua ${req} Kunci berhasil diambil!`);
                });
            }

            if (cheatTeleportExitBtn) {
                cheatTeleportExitBtn.addEventListener("click", () => {
                    if (!this.maze || !this.player) return;
                    const gate = this.maze.exitGate;
                    let targetR = gate.r;
                    let targetC = gate.c;
                    for (const [dr, dc] of DIR_DELTAS) {
                        const nr = gate.r + dr;
                        const nc = gate.c + dc;
                        if (this.maze.isWalkable(nr, nc)) {
                            targetR = nr;
                            targetC = nc;
                            break;
                        }
                    }

                    this.player.r = targetR;
                    this.player.c = targetC;
                    this.player.prevR = targetR;
                    this.player.prevC = targetC;
                    this.player.curX = targetC * this.maze.tileSize + this.maze.tileSize / 2;
                    this.player.curZ = targetR * this.maze.tileSize + this.maze.tileSize / 2;
                    this.player.isAnimating = false;
                    this.player.isMoving = false;
                    this.player.revealSurroundings();
                    playerCoordsEl.textContent = `Labirin [Baris: ${this.player.r}, Kolom: ${this.player.c}]`;

                    audio.playUiConfirm();
                    this.drawPersonaRadar();
                    this.closeCheatModals();
                    this.showToast("🚪 Cheat: Teleport ke dekat Pintu Kejutan!");
                });
            }

            if (cheatInstantWinBtn) {
                cheatInstantWinBtn.addEventListener("click", () => {
                    if (!this.maze) return;
                    if (this.diffConfig.bonusKeyAfterThree && !this.bonusKeySpawned) {
                        this.spawnBonusKey(true);
                    }
                    this.maze.keys.forEach((k) => { k.collected = true; });
                    this.keysCollected = this.getRequiredKeysCount();
                    this.updateKeysUI();
                    this.closeCheatModals();
                    this.hideAllModals();
                    this.triggerVictory();
                });
            }

            if (cheatResetBtn) {
                cheatResetBtn.addEventListener("click", () => {
                    audio.playButtonClick();
                    cheatState.godMode = false;
                    cheatState.invisible = false;
                    cheatState.freezeBear = false;
                    cheatState.speedBoost = false;
                    cheatState.fullMap = false;

                    if (cheatGodMode) cheatGodMode.checked = false;
                    if (cheatInvisible) cheatInvisible.checked = false;
                    if (cheatFreezeBear) cheatFreezeBear.checked = false;
                    if (cheatSpeedBoost) cheatSpeedBoost.checked = false;
                    if (cheatFullMap) cheatFullMap.checked = false;

                    this.drawPersonaRadar();
                    this.showToast("🔄 Semua efek cheat dimatikan.");
                });
            }
        }

        openCheatModal() {
            this.clearJumpscare();
            this.isCheatModalOpen = true;
            if (cheatUnlocked) {
                if (cheatAuthModal) cheatAuthModal.classList.add("hidden");
                if (cheatMenuModal) cheatMenuModal.classList.remove("hidden");
            } else {
                if (cheatMenuModal) cheatMenuModal.classList.add("hidden");
                if (cheatAuthError) cheatAuthError.classList.add("hidden");
                if (cheatPasswordInput) {
                    cheatPasswordInput.value = "";
                    cheatPasswordInput.type = "password";
                }
                if (toggleCheatPassBtn) toggleCheatPassBtn.textContent = "👁️";
                if (cheatAuthModal) cheatAuthModal.classList.remove("hidden");
                setTimeout(() => {
                    if (cheatPasswordInput) cheatPasswordInput.focus();
                }, 40);
            }
        }

        closeCheatModals() {
            this.isCheatModalOpen = false;
            if (cheatAuthModal) cheatAuthModal.classList.add("hidden");
            if (cheatMenuModal) cheatMenuModal.classList.add("hidden");
        }

        toggleFullscreen() {
            const isFull = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);

            if (!isFull) {
                const target = gameShell || document.documentElement;
                if (target.requestFullscreen) {
                    target.requestFullscreen().catch(() => {
                        if (gameShell) gameShell.classList.toggle("is-fullscreen");
                        this.updateFullscreenUI();
                    });
                } else if (target.webkitRequestFullscreen) {
                    target.webkitRequestFullscreen();
                } else if (target.mozRequestFullScreen) {
                    target.mozRequestFullScreen();
                } else if (target.msRequestFullscreen) {
                    target.msRequestFullscreen();
                } else {
                    if (gameShell) gameShell.classList.toggle("is-fullscreen");
                    this.updateFullscreenUI();
                }
            } else {
                if (document.exitFullscreen) {
                    document.exitFullscreen().catch(() => {});
                } else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                } else if (document.mozCancelFullScreen) {
                    document.mozCancelFullScreen();
                } else if (document.msExitFullscreen) {
                    document.msExitFullscreen();
                }
                if (gameShell) gameShell.classList.remove("is-fullscreen");
                this.updateFullscreenUI();
            }
        }

        updateFullscreenUI() {
            const isFull = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement || (gameShell && gameShell.classList.contains("is-fullscreen")));
            if (fullscreenBtn) {
                fullscreenBtn.textContent = isFull ? "🗗 Keluar Penuh" : "⛶ Layar Penuh";
                fullscreenBtn.setAttribute("aria-pressed", isFull ? "true" : "false");
                fullscreenBtn.title = isFull ? "Keluar Layar Penuh [F]" : "Layar Penuh [F]";
            }
            if (this.renderer) {
                setTimeout(() => this.renderer.resize(), 60);
                setTimeout(() => this.renderer.resize(), 200);
            }
        }

        hideAllModals() {
            startScreen.classList.add("hidden");
            gameOverScreen.classList.add("hidden");
            victoryScreen.classList.add("hidden");
        }

        formatTime(sec) {
            const m = Math.floor(sec / 60).toString().padStart(2, "0");
            const s = (sec % 60).toString().padStart(2, "0");
            return `${m}:${s}`;
        }

        showToast(msg) {
            if (this.toastTimer) clearTimeout(this.toastTimer);
            gameToast.textContent = msg;
            gameToast.classList.add("visible");
            this.toastTimer = setTimeout(() => {
                gameToast.classList.remove("visible");
            }, 3200);
        }

        updateKeysUI() {
            const req = this.getRequiredKeysCount();
            keySlot1.classList.toggle("collected", this.keysCollected >= 1);
            keySlot2.classList.toggle("collected", this.keysCollected >= 2);
            keySlot3.classList.toggle("hidden", req < 3);
            keySlot3.classList.toggle("collected", req >= 3 && this.keysCollected >= 3);
            if (keySlot4) {
                keySlot4.classList.toggle("hidden", !this.bonusKeySpawned);
                keySlot4.classList.toggle("collected", this.bonusKeySpawned && this.keysCollected >= 4);
            }
            keysCountLabel.textContent = this.bonusKeySpawned
                ? `KUNCI TERKUTUK (${this.keysCollected}/4)`
                : `KUNCI PELANGI (${this.keysCollected}/${req})`;
        }

        updateMonsterStatus(distTiles) {
            monsterTicker.className = "monster-ticker";
            const isHorror = this.diffConfig.horrorLevel > 0;
            let statusStr = isHorror
                ? "🕯️ PINKY TERDIAM DI BALIK KEGELAPAN LABIRIN..."
                : "🐻 PINKY SI BERUANG PINK SEDANG TIDUR SIANG... ZZZ...";
            let pillText = isHorror ? "WASPADA" : "CERIA";
            let pillDanger = false;
            let distText = "JAUH";

            if (distTiles < 3.0) distText = "DEKAT SEKALI!";
            else if (distTiles < 7.0) distText = "DEKAT";
            else if (distTiles < 13.0) distText = "SEDANG";

            if (cheatState.freezeBear) {
                statusStr = "🧊 PINKY SEDANG DIBEKUKAN (CHEAT AKTIF)";
            } else if (this.monster.hugCooldown > 0 && this.monster.state === "DORMANT") {
                statusStr = "💖 PINKY SENANG MEMELUKMU HANGAT! AYO LANJUT CARI KUNCI!";
                pillText = "DIPELUK!";
            } else {
                switch (this.monster.state) {
                    case "DORMANT":
                        statusStr = isHorror
                            ? "🩸 PINKY MULAI TERBANGUN DI LORONG BERDARAH..."
                            : "🐻 PINKY MASIH MENGUAP & BERSIAP MAIN PETAK UMPET...";
                        break;
                    case "PATROL":
                        if (distTiles < 7) {
                            monsterTicker.classList.add("approaching");
                            statusStr = isHorror
                                ? "👣 TERDENGAR LANGKAH BERAT PINKY MENDEKAT DI KEGELAPAN!"
                                : "🐾 TERDENGAR LANGKAH LUCU PINKY MENDEKAT! AYO SEMBUNYI!";
                            pillText = "HATI-HATI";
                            pillDanger = true;
                        } else {
                            statusStr = isHorror
                                ? "🩸 SUARA NAPAS PINKY TERDENGAR DARI LORONG JAUH..."
                                : "🎈 PINKY SEDANG JALAN-JALAN MENCARI TEMAN BERMAIN...";
                        }
                        break;
                    case "SUSPICIOUS":
                        monsterTicker.classList.add("searching");
                        statusStr = isHorror
                            ? "👁️ PINKY MENDENGAR LANGKAHMU DI BALIK DINDING BERDARAH!"
                            : "👂 PINKY MENDENGAR LANGKAHMU! \"EIT, SIAPA DI SANA YA?\"";
                        pillText = "TERDENGAR!";
                        pillDanger = true;
                        break;
                    case "CHASE":
                        monsterTicker.classList.add("chasing");
                        if (this.diffConfig.relentlessChase) {
                            statusStr = this.bonusKeySpawned
                                ? "💀 PINKY TERUS MEMBURUMU TANPA HENTI! CARI KUNCI TERKUTUK KE-4!!"
                                : "💀 PINKY TERUS MEMBURUMU WALAU DARI JAUH! JANGAN BERHENTI LARI!!";
                        } else if (!this.monster.hasLOS && this.monster.lostSightTimer > 0.1) {
                            const rem = Math.max(0, 3.0 - this.monster.lostSightTimer).toFixed(1);
                            statusStr = isHorror
                                ? `🫥 PINKY KEHILANGAN JEJAKMU... TETAP SEMBUNYI (${rem}d)!`
                                : `👀 PINKY TAK MELIHATMU! BERTAHAN SEMBUNYI (${rem}d)...`;
                        } else {
                            statusStr = isHorror
                                ? "😱 PINKY MELIHATMU! LARI SEKARANG!!"
                                : "🤗 PINKY MELIHATMU! \"SINIII MAU PELUK!\" · AYO LARI CEPAT!!";
                        }
                        pillText = "DIKEJAR PINKY!";
                        pillDanger = true;
                        break;
                    case "SEARCH":
                        monsterTicker.classList.add("searching");
                        statusStr = isHorror
                            ? "🕯️ PINKY MENGENDUS DI KEGELAPAN MENCARIMU..."
                            : "🦋 PINKY BINGUNG MENCARIMU... \"KAMU NGUMPET DI MANA YA?\"";
                        break;
                }
            }

            tickerText.textContent = statusStr;
            playerStatusEl.textContent = pillText;
            playerStatusEl.className = pillDanger ? "status-pill danger" : "status-pill";

            const facingName = DIR_NAMES[this.player.facing];
            playerFacingText.textContent = facingName;
            if (hudFacingText) hudFacingText.textContent = facingName;
            monsterDistanceText.textContent = distText;

            const normDist = Math.max(0, Math.min(1, distTiles / 16.0));
            if (this.diffConfig.alwaysFastHeartbeat) {
                this.currentBPM = this.monster.state === "CHASE"
                    ? Math.floor(168 + (1.0 - normDist) * 18)
                    : Math.floor(152 + (1.0 - normDist) * 24);
            } else if (this.monster.state === "CHASE") {
                this.currentBPM = isHorror ? 162 : 145;
            } else {
                this.currentBPM = Math.floor((isHorror ? 82 : 70) + (1.0 - normDist) * 60);
            }

            bpmValue.textContent = this.currentBPM;
            heartbeatCard.classList.toggle("danger", this.currentBPM > 110);

            vignetteOverlay.className = "vignette-overlay";
            if (this.difficulty === "hard") {
                vignetteOverlay.classList.add("mode-hard");
            } else if (this.difficulty === "veryhard") {
                vignetteOverlay.classList.add("mode-veryhard");
            }
            if (this.monster.state === "CHASE") {
                vignetteOverlay.classList.add("danger-chase");
            } else if (distTiles < 6.0) {
                vignetteOverlay.classList.add("danger-near");
            }
        }

        drawPersonaRadar() {
            if (!this.maze || !this.player) return;
            const ctx = minimapCtx;
            const w = minimapCanvas.width;
            const h = minimapCanvas.height;
            ctx.clearRect(0, 0, w, h);

            // Cozy dim rosewood background for minimap
            ctx.fillStyle = "rgba(38, 22, 26, 0.92)";
            ctx.fillRect(0, 0, w, h);

            const fullMode = cheatState.fullMap;
            const viewRadius = fullMode ? Math.floor(Math.max(this.maze.rows, this.maze.cols) / 2) : 3;
            const tileSize = w / (viewRadius * 2 + 1);

            const pr = this.player.r;
            const pc = this.player.c;
            const centerR = fullMode ? viewRadius : pr;
            const centerC = fullMode ? viewRadius : pc;

            ctx.lineWidth = fullMode ? 1.0 : 2.0;
            for (let dr = -viewRadius; dr <= viewRadius; dr++) {
                for (let dc = -viewRadius; dc <= viewRadius; dc++) {
                    const r = centerR + dr;
                    const c = centerC + dc;
                    const sx = (dc + viewRadius) * tileSize;
                    const sy = (dr + viewRadius) * tileSize;

                    if (r >= 0 && r < this.maze.rows && c >= 0 && c < this.maze.cols && (fullMode || this.maze.explored[r][c])) {
                        if (this.maze.grid[r][c] === 0) {
                            ctx.fillStyle = "rgba(92, 56, 62, 0.72)";
                            ctx.fillRect(sx, sy, tileSize, tileSize);

                            ctx.strokeStyle = "#d68a86";

                            if (r === 0 || this.maze.grid[r - 1][c] === 1) {
                                ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + tileSize, sy); ctx.stroke();
                            }
                            if (r === this.maze.rows - 1 || this.maze.grid[r + 1][c] === 1) {
                                ctx.beginPath(); ctx.moveTo(sx, sy + tileSize); ctx.lineTo(sx + tileSize, sy + tileSize); ctx.stroke();
                            }
                            if (c === 0 || this.maze.grid[r][c - 1] === 1) {
                                ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + tileSize); ctx.stroke();
                            }
                            if (c === this.maze.cols - 1 || this.maze.grid[r][c + 1] === 1) {
                                ctx.beginPath(); ctx.moveTo(sx + tileSize, sy); ctx.lineTo(sx + tileSize, sy + tileSize); ctx.stroke();
                            }
                        }
                    }
                }
            }

            // Draw keys on minimap
            this.maze.keys.forEach(k => {
                if (!k.collected && (fullMode || this.maze.explored[k.r][k.c])) {
                    const dr = k.r - centerR;
                    const dc = k.c - centerC;
                    if (Math.abs(dr) <= viewRadius && Math.abs(dc) <= viewRadius) {
                        const kx = (dc + viewRadius + 0.5) * tileSize;
                        const ky = (dr + viewRadius + 0.5) * tileSize;
                        ctx.fillStyle = k.id === 4 ? "#ef4444" : "#f59e0b";
                        ctx.beginPath();
                        ctx.arc(kx, ky, Math.max(2.5, tileSize * 0.34), 0, Math.PI * 2);
                        ctx.fill();
                        if (k.id === 4) {
                            ctx.strokeStyle = "#fde047";
                            ctx.lineWidth = 1.2;
                            ctx.stroke();
                        }
                    }
                }
            });

            // Draw Exit Gate on minimap
            const gateR = this.maze.exitGate.r;
            const gateC = this.maze.exitGate.c;
            if (fullMode || this.maze.explored[gateR][gateC]) {
                const dr = gateR - centerR;
                const dc = gateC - centerC;
                if (Math.abs(dr) <= viewRadius && Math.abs(dc) <= viewRadius) {
                    const gx = (dc + viewRadius) * tileSize;
                    const gy = (dr + viewRadius) * tileSize;
                    ctx.fillStyle = "#10b981";
                    ctx.fillRect(gx + 1, gy + 1, Math.max(3, tileSize - 2), Math.max(3, tileSize - 2));
                }
            }

            // Draw Pinky the Pink Bear on radar if within range
            if (this.monster) {
                const mdr = this.monster.r - centerR;
                const mdc = this.monster.c - centerC;
                if (Math.abs(mdr) <= viewRadius && Math.abs(mdc) <= viewRadius && (fullMode || this.maze.explored[this.monster.r][this.monster.c])) {
                    const mx = (mdc + viewRadius + 0.5) * tileSize;
                    const my = (mdr + viewRadius + 0.5) * tileSize;
                    ctx.fillStyle = "#ec4899";
                    ctx.beginPath();
                    ctx.arc(mx, my, Math.max(2.8, tileSize * 0.36), 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = "#ffffff";
                    ctx.lineWidth = fullMode ? 1.0 : 1.5;
                    ctx.stroke();
                }
            }

            // Player arrow
            const playerScreenX = (pc - centerC + viewRadius + 0.5) * tileSize;
            const playerScreenY = (pr - centerR + viewRadius + 0.5) * tileSize;

            ctx.save();
            ctx.translate(playerScreenX, playerScreenY);
            ctx.rotate(this.player.facing * (Math.PI / 2));

            const arrowSize = Math.max(3.5, tileSize * 0.45);
            ctx.fillStyle = "#0284c7";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;

            ctx.beginPath();
            ctx.moveTo(0, -arrowSize);
            ctx.lineTo(-arrowSize * 0.55, arrowSize * 0.6);
            ctx.lineTo(0, arrowSize * 0.25);
            ctx.lineTo(arrowSize * 0.55, arrowSize * 0.6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.restore();

            // Dark corner vignette frame on map in Hard / Very Hard modes
            if (this.diffConfig.mapCornerVignette > 0 && !fullMode) {
                const cx = w / 2;
                const cy = h / 2;
                const maxR = Math.hypot(cx, cy);
                const isVeryHard = this.difficulty === "veryhard";
                const innerR = w * (isVeryHard ? 0.14 : 0.29);
                const outerR = maxR * (isVeryHard ? 0.58 : 0.88);

                const vigGrad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
                vigGrad.addColorStop(0, "rgba(6, 1, 2, 0)");
                vigGrad.addColorStop(isVeryHard ? 0.42 : 0.55, `rgba(6, 1, 2, ${isVeryHard ? 0.84 : 0.48})`);
                vigGrad.addColorStop(1, `rgba(2, 0, 1, ${this.diffConfig.mapCornerVignette})`);
                ctx.fillStyle = vigGrad;
                ctx.fillRect(0, 0, w, h);

                ctx.strokeStyle = isVeryHard ? "rgba(0, 0, 0, 0.99)" : "rgba(12, 3, 6, 0.92)";
                ctx.lineWidth = isVeryHard ? 24 : 12;
                ctx.strokeRect(0, 0, w, h);
            }
        }

        clearJumpscare() {
            if (this.jumpscareHideTimeout) {
                clearTimeout(this.jumpscareHideTimeout);
                this.jumpscareHideTimeout = null;
            }
            if (jumpscareOverlay) {
                jumpscareOverlay.classList.add("hidden");
                jumpscareOverlay.classList.remove("jumpscare-invert");
                jumpscareOverlay.innerHTML = "";
            }
            if (canvasWrap) {
                canvasWrap.classList.remove("jumpscare-shake");
            }
        }

        triggerRandomJumpscare() {
            if (!jumpscareOverlay || this.state !== "PLAYING" || this.isCheatModalOpen) return;

            let variant = Math.floor(Math.random() * 4);
            if (variant === this.lastJumpscareVariant) {
                variant = (variant + 1) % 4;
            }
            this.lastJumpscareVariant = variant;

            const variants = [
                {
                    invert: false,
                    caption: "DIA MENEMUKANMU!",
                    svg: `<svg class="jumpscare-svg" viewBox="0 0 260 220" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="52" cy="52" r="34" fill="#4c0519" stroke="#ff1f4c" stroke-width="5"/>
                        <circle cx="208" cy="52" r="34" fill="#4c0519" stroke="#ff1f4c" stroke-width="5"/>
                        <ellipse cx="130" cy="118" rx="92" ry="82" fill="#2e030d" stroke="#ff1f4c" stroke-width="5"/>
                        <ellipse cx="90" cy="96" rx="22" ry="26" fill="#050002"/>
                        <ellipse cx="170" cy="96" rx="22" ry="26" fill="#050002"/>
                        <circle cx="90" cy="96" r="10" fill="#ff0826"/>
                        <circle cx="170" cy="96" r="10" fill="#ff0826"/>
                        <circle cx="90" cy="96" r="3.5" fill="#fff"/>
                        <circle cx="170" cy="96" r="3.5" fill="#fff"/>
                        <ellipse cx="130" cy="136" rx="28" ry="20" fill="#4a101d"/>
                        <polygon points="122,126 138,126 130,138" fill="#050002"/>
                        <path d="M84 156 Q130 198 176 156" stroke="#ff0826" stroke-width="6" fill="none"/>
                        <path d="M96 164 L96 178 M114 170 L114 185 M130 172 L130 188 M146 170 L146 185 M164 164 L164 178" stroke="#ffe4e6" stroke-width="4"/>
                        <path d="M74 114 L70 156 M186 112 L192 164 M130 165 L127 204" stroke="#b91c1c" stroke-width="6" stroke-linecap="round"/>
                    </svg>`
                },
                {
                    invert: false,
                    caption: "JANGAN MENOLEH...",
                    svg: `<svg class="jumpscare-svg" viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg">
                        <ellipse cx="82" cy="82" rx="34" ry="20" fill="#020001" stroke="#991b1b" stroke-width="3"/>
                        <ellipse cx="218" cy="82" rx="34" ry="20" fill="#020001" stroke="#991b1b" stroke-width="3"/>
                        <circle cx="84" cy="82" r="11" fill="#ff0022"/>
                        <circle cx="216" cy="82" r="11" fill="#ff0022"/>
                        <circle cx="84" cy="82" r="3" fill="#ffffff"/>
                        <circle cx="216" cy="82" r="3" fill="#ffffff"/>
                        <circle cx="145" cy="145" r="7" fill="#dc2626"/>
                        <circle cx="170" cy="145" r="7" fill="#dc2626"/>
                        <circle cx="48" cy="148" r="5" fill="#ef4444"/>
                        <circle cx="64" cy="148" r="5" fill="#ef4444"/>
                        <circle cx="240" cy="40" r="6" fill="#ef4444"/>
                        <circle cx="258" cy="40" r="6" fill="#ef4444"/>
                    </svg>`
                },
                {
                    invert: false,
                    caption: "LARI!! SEKARANG!!",
                    svg: `<svg class="jumpscare-svg" viewBox="0 0 280 220" xmlns="http://www.w3.org/2000/svg">
                        <path d="M30 20 L250 190 M70 14 L268 158 M16 58 L216 208" stroke="#dc2626" stroke-width="14" stroke-linecap="round"/>
                        <path d="M34 24 L246 186 M74 18 L264 154 M20 62 L212 204" stroke="#450a0a" stroke-width="6" stroke-linecap="round"/>
                        <circle cx="140" cy="110" r="44" fill="rgba(10,0,2,0.85)" stroke="#ef4444" stroke-width="4"/>
                        <circle cx="122" cy="102" r="8" fill="#ff0826"/>
                        <circle cx="158" cy="102" r="8" fill="#ff0826"/>
                        <path d="M116 128 L128 120 L140 130 L152 120 L164 128" stroke="#fecaca" stroke-width="4" fill="none"/>
                    </svg>`
                },
                {
                    invert: true,
                    caption: "MAU PELUK SELAMANYA...",
                    svg: `<svg class="jumpscare-svg" viewBox="0 0 260 220" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="58" cy="46" r="32" fill="#090104"/>
                        <circle cx="202" cy="46" r="32" fill="#090104"/>
                        <circle cx="130" cy="118" r="90" fill="#090104" stroke="#ff0033" stroke-width="6"/>
                        <polygon points="75,78 112,96 78,108" fill="#ff0033"/>
                        <polygon points="185,78 148,96 182,108" fill="#ff0033"/>
                        <circle cx="92" cy="95" r="5" fill="#fff"/>
                        <circle cx="168" cy="95" r="5" fill="#fff"/>
                        <path d="M68 140 Q130 206 192 140 Q130 165 68 140 Z" fill="#991b1b" stroke="#fff" stroke-width="3"/>
                        <path d="M84 146 L94 168 L104 148 L116 172 L130 150 L144 172 L156 148 L166 168 L176 146" stroke="#fff" stroke-width="4" fill="none"/>
                    </svg>`
                }
            ];

            const chosen = variants[variant];
            this.clearJumpscare();
            jumpscareOverlay.innerHTML = `${chosen.svg}<div class="jumpscare-caption">${chosen.caption}</div>`;
            if (chosen.invert) jumpscareOverlay.classList.add("jumpscare-invert");
            jumpscareOverlay.classList.remove("hidden");
            if (canvasWrap) canvasWrap.classList.add("jumpscare-shake");

            audio.playRandomJumpscare(variant);

            this.jumpscareHideTimeout = setTimeout(() => {
                this.clearJumpscare();
            }, 620);
        }

        triggerEasyHug() {
            if (this.monster.hugCooldown > 0) return;
            this.monster.hugCooldown = 4.5;
            this.monster.state = "DORMANT";
            this.monster.stateTimer = 3.2;
            this.monster.currentPath = [];
            this.monster.lostSightTimer = 0;
            this.monster.hasLOS = false;
            audio.playWarmHug();
            this.showToast("🤗 Pelukan Hangat Pinky! Di mode Easy kamu tidak mati — ayo lari lagi!");
        }

        triggerGameOver() {
            this.clearJumpscare();
            this.state = "GAMEOVER";
            audio.playJumpscare();
            if (gameOverDesc) {
                gameOverDesc.textContent = this.diffConfig.horrorLevel > 0
                    ? "Pinky menangkapmu di dalam kegelapan lorong berdarah! Jangan menyerah, coba lagi!"
                    : "Hihi! Pinky si Beruang Pink berhasil menemukanmu dan memberimu pelukan hangat yang super gemas! Yuk coba lagi!";
            }
            goKeysFound.textContent = `${this.keysCollected} / ${this.getRequiredKeysCount()}`;
            goSurvivalTime.textContent = this.formatTime(this.survivalSeconds);
            gameOverScreen.classList.remove("hidden");
        }

        triggerVictory() {
            this.clearJumpscare();
            this.state = "VICTORY";
            audio.playVictory();
            const req = this.getRequiredKeysCount();
            const timeStr = this.formatTime(this.survivalSeconds);
            vicTime.textContent = timeStr;
            if (vicTotalKeys) {
                vicTotalKeys.textContent = `${req} / ${req}`;
            }
            if (victoryDesc) {
                victoryDesc.textContent = req === 2
                    ? "Hebat sekali! Kedua Kunci Pelangi berhasil membuka Pintu Kejutan. Pinky bertepuk tangan gembira untukmu!"
                    : (req === 4
                        ? "Luar biasa! Kamu berhasil menaklukkan mode Very Hard dan kabur dengan 3 Kunci Pelangi + 1 Kunci Terkutuk!"
                        : "Hebat sekali! Ketiga Kunci Pelangi berhasil membuka Pintu Kejutan. Kamu berhasil selamat keluar dari labirin!");
            }

            if (!this.bestTime || this.survivalSeconds < parseInt(this.bestTime)) {
                this.bestTime = this.survivalSeconds.toString();
                localStorage.setItem(`${BEST_TIME_KEY}_${this.difficulty}`, this.bestTime);
            }
            vicBestTime.textContent = this.formatTime(parseInt(this.bestTime));

            victoryScreen.classList.remove("hidden");
        }

        run() {
            const loop = (now) => {
                try {
                    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.1);
                    this.lastFrameTime = now;
                    const timeSec = now / 1000;

                    if (this.state === "PLAYING" && !this.isCheatModalOpen) {
                        this.player.update(dt);
                        this.monster.update(dt, this.player, timeSec);

                        // Key collection check
                        this.maze.keys.forEach(k => {
                            if (!k.collected && k.r === this.player.r && k.c === this.player.c) {
                                k.collected = true;
                                this.keysCollected++;

                                if (this.diffConfig.bonusKeyAfterThree && !this.bonusKeySpawned && this.keysCollected >= 3) {
                                    this.spawnBonusKey();
                                } else {
                                    audio.playKeyPickup();
                                    this.updateKeysUI();
                                    this.showToast(`🗝️ Yey! ${k.name} Ditemukan! (${this.keysCollected}/${this.getRequiredKeysCount()})`);
                                }
                            }
                        });

                        const reqKeys = this.getRequiredKeysCount();

                        // Exit gate check
                        const gate = this.maze.exitGate;
                        const isAdjacentToGate = Math.abs(this.player.r - gate.r) + Math.abs(this.player.c - gate.c) <= 1;

                        if (isAdjacentToGate) {
                            if (this.keysCollected >= reqKeys) {
                                gate.openProgress = Math.min(1.0, gate.openProgress + dt * 1.5);
                                if (!gate.isUnlocked) {
                                    gate.isUnlocked = true;
                                    audio.playDoorUnlocked();
                                    this.showToast("🚪 Pintu Kejutan Terbuka! Horeee, Ayo Masuk!");
                                }
                                if (gate.openProgress >= 0.85) {
                                    this.triggerVictory();
                                }
                            } else {
                                interactionPrompt.textContent = this.bonusKeySpawned
                                    ? `Pintu Terkunci! Ambil Kunci Terkutuk ke-4 (${this.keysCollected}/4)`
                                    : `Pintu Kejutan Terkunci! Cari ${reqKeys} Kunci Pelangi (${this.keysCollected}/${reqKeys})`;
                                interactionPrompt.classList.add("visible");
                            }
                        } else {
                            interactionPrompt.classList.remove("visible");
                        }

                        // Bear hug check: only catch player when Pinky is actually facing them (never while turned backwards)
                        const distBearWorld = Math.hypot(this.monster.curX - this.player.curX, this.monster.curZ - this.player.curZ);
                        const sameTile = this.monster.r === this.player.r && this.monster.c === this.player.c;
                        const nearToCatch = (sameTile && distBearWorld < this.maze.tileSize * 0.78) || distBearWorld < this.maze.tileSize * 0.44;
                        if (!cheatState.godMode && nearToCatch && this.monster.hugCooldown <= 0) {
                            const bearFacingPlayer = !this.monster.isTurningToPlayer &&
                                !this.monster.isTurningInPlace &&
                                this.monster.isFacingPoint(this.player.curX, this.player.curZ, Math.PI * 0.42);
                            if (bearFacingPlayer) {
                                if (this.diffConfig.lethalHug) {
                                    this.triggerGameOver();
                                } else {
                                    this.triggerEasyHug();
                                }
                            } else if (!cheatState.invisible && !cheatState.freezeBear) {
                                this.monster.ensureTurnToPlayer(this.player);
                            }
                        }

                        // Random jumpscare events (Very Hard)
                        if (this.diffConfig.randomJumpscares && this.state === "PLAYING") {
                            this.randomJumpscareTimer -= dt;
                            if (this.randomJumpscareTimer <= 0) {
                                this.triggerRandomJumpscare();
                                this.randomJumpscareTimer = 12 + Math.random() * 15;
                            }
                        }

                        const distTiles = Math.hypot(this.player.r - this.monster.r, this.player.c - this.monster.c);

                        // Heartbeat / Excitement sound
                        this.heartbeatTimer -= dt;
                        if (this.heartbeatTimer <= 0) {
                            const beatInterval = 60.0 / this.currentBPM;
                            this.heartbeatTimer = beatInterval;
                            const vol = this.diffConfig.alwaysFastHeartbeat
                                ? Math.max(0.22, Math.min(0.36, (18.0 - distTiles) / 18.0 * 0.36))
                                : Math.max(0.08, Math.min(0.30, (16.0 - distTiles) / 16.0 * 0.30));
                            audio.playHeartbeatSound(vol);
                        }

                        this.updateMonsterStatus(distTiles);
                        audio.updateAmbience(this.monster.state, distTiles);
                        playerCoordsEl.textContent = `Labirin [Baris: ${this.player.r}, Kolom: ${this.player.c}]`;

                        this.drawPersonaRadar();
                    } else if (this.state === "START") {
                        this.drawPersonaRadar();
                    }

                    // Render 3D Scene
                    if (this.maze && this.player) {
                        const flicker = this.difficulty === "veryhard"
                            ? (Math.sin(timeSec * 14.0) * 0.12 + (Math.sin(timeSec * 37.0) > 0.88 ? -0.35 : 0))
                            : Math.sin(timeSec * 6.0) * 0.05;
                        this.renderer.beginFrame(
                            { x: this.player.curX, y: this.player.curY, z: this.player.curZ },
                            this.player.curYaw,
                            flicker,
                            this.diffConfig
                        );

                        const identityMat = Mat4.create();
                        Mat4.identity(identityMat);
                        const wallTex = this.difficulty === "veryhard"
                            ? this.renderer.textures.wallVeryHard
                            : (this.difficulty === "hard" ? this.renderer.textures.wallHard : this.renderer.textures.wall);
                        const floorTex = this.difficulty === "veryhard"
                            ? this.renderer.textures.floorVeryHard
                            : (this.difficulty === "hard" ? this.renderer.textures.floorHard : this.renderer.textures.floor);
                        const ceilTex = this.difficulty === "veryhard"
                            ? this.renderer.textures.ceilingVeryHard
                            : (this.difficulty === "hard" ? this.renderer.textures.ceilingHard : this.renderer.textures.ceiling);

                        this.renderer.drawMesh(this.renderer.wallMesh, wallTex, identityMat);
                        this.renderer.drawMesh(this.renderer.floorMesh, floorTex, identityMat);
                        this.renderer.drawMesh(this.renderer.ceilMesh, ceilTex, identityMat);

                        const collectedKeyIds = new Set();
                        this.maze.keys.forEach(k => {
                            if (k.collected) collectedKeyIds.add(k.id);
                            else this.renderer.drawKey(k, timeSec);
                        });

                        this.renderer.drawExitGate(this.maze.exitGate, timeSec, this.keysCollected, this.getRequiredKeysCount(), collectedKeyIds);

                        if (this.monster) {
                            this.renderer.drawMonster(this.monster, timeSec, this.diffConfig);
                        }
                    }
                } catch (err) {
                    console.error("Game loop error:", err);
                    const errDiv = $("debugError");
                    if (errDiv) {
                        errDiv.style.display = "block";
                        errDiv.textContent = "Loop Error: " + err.message;
                    }
                }

                requestAnimationFrame(loop);
            };

            requestAnimationFrame(loop);
        }
    }

    window.addEventListener("DOMContentLoaded", () => {
        const game = new DungeonGame();
        game.run();
    });
})();
