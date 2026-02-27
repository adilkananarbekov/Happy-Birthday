import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useScroll, useTransform } from 'framer-motion';
import { FlaskConical, Atom, Sparkles, Heart, Beaker, TestTubeDiagonal, Volume2, VolumeX, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

/* ═══════════════════════════════════════════════
   0. CURSOR PARTICLE TRAIL
   ═══════════════════════════════════════════════ */

function CursorTrail() {
    const canvasRef = useRef(null);
    const trails = useRef([]);
    const mouse = useRef({ x: -100, y: -100 });

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animId;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const formulas = ['H₂O', 'Fe', 'O₂', 'CO₂', 'Na', 'Cl', 'He', 'Ar', 'C', 'N₂'];
        const colors = ['#00d4ff', '#7b2dff', '#ff2d75', '#00ff88', '#FFD700'];
        let lastSpawn = 0;

        const handleMouse = (e) => {
            mouse.current = { x: e.clientX, y: e.clientY };
            const now = Date.now();
            if (now - lastSpawn > 60) {
                lastSpawn = now;
                const isFormula = Math.random() > 0.6;
                trails.current.push({
                    x: e.clientX + (Math.random() - 0.5) * 20,
                    y: e.clientY + (Math.random() - 0.5) * 20,
                    vx: (Math.random() - 0.5) * 1.5,
                    vy: -Math.random() * 2 - 0.5,
                    life: 1,
                    decay: 0.015 + Math.random() * 0.01,
                    size: isFormula ? 0 : Math.random() * 4 + 2,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    formula: isFormula ? formulas[Math.floor(Math.random() * formulas.length)] : null,
                    rotation: Math.random() * 360,
                    rotSpeed: (Math.random() - 0.5) * 3,
                });
            }
        };
        window.addEventListener('mousemove', handleMouse);

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            trails.current = trails.current.filter((p) => p.life > 0);

            trails.current.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                p.life -= p.decay;
                p.rotation += p.rotSpeed;

                const alpha = Math.max(0, p.life);

                if (p.formula) {
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate((p.rotation * Math.PI) / 180);
                    ctx.font = `bold ${10 + p.life * 4}px "JetBrains Mono", monospace`;
                    ctx.fillStyle = p.color;
                    ctx.globalAlpha = alpha * 0.8;
                    ctx.shadowColor = p.color;
                    ctx.shadowBlur = 8;
                    ctx.fillText(p.formula, 0, 0);
                    ctx.restore();
                } else {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                    ctx.fillStyle = p.color;
                    ctx.globalAlpha = alpha * 0.6;
                    ctx.shadowColor = p.color;
                    ctx.shadowBlur = 10;
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
                ctx.shadowBlur = 0;
            });

            animId = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouse);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 z-[5] pointer-events-none"
            style={{ background: 'transparent' }}
        />
    );
}

/* ═══════════════════════════════════════════════
   1. ATOMIC BACKGROUND — floating atoms + bonds
   ═══════════════════════════════════════════════ */

function AtomicBackground() {
    const canvasRef = useRef(null);
    const mouse = useRef({ x: -1000, y: -1000 });
    const particlesRef = useRef([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animId;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const handleMouse = (e) => {
            mouse.current = { x: e.clientX, y: e.clientY };
        };
        window.addEventListener('mousemove', handleMouse);

        // Create particles
        const COUNT = 60;
        if (particlesRef.current.length === 0) {
            for (let i = 0; i < COUNT; i++) {
                particlesRef.current.push({
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    vx: (Math.random() - 0.5) * 0.6,
                    vy: (Math.random() - 0.5) * 0.6,
                    r: Math.random() * 3 + 1.5,
                    color: ['#00d4ff', '#7b2dff', '#ff2d75', '#00ff88'][Math.floor(Math.random() * 4)],
                    nucleus: Math.random() > 0.7,
                });
            }
        }

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const particles = particlesRef.current;

            particles.forEach((p) => {
                // Mouse repulsion
                const dx = p.x - mouse.current.x;
                const dy = p.y - mouse.current.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    const force = (150 - dist) / 150;
                    p.vx += (dx / dist) * force * 0.3;
                    p.vy += (dy / dist) * force * 0.3;
                }

                // Damping
                p.vx *= 0.99;
                p.vy *= 0.99;

                p.x += p.vx;
                p.y += p.vy;

                // Wrap around
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                // Draw atom
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = p.nucleus ? 15 : 8;
                ctx.fill();
                ctx.shadowBlur = 0;

                // Electron orbit ring for nucleus atoms
                if (p.nucleus) {
                    ctx.beginPath();
                    ctx.ellipse(p.x, p.y, p.r * 4, p.r * 2, Date.now() * 0.001, 0, Math.PI * 2);
                    ctx.strokeStyle = p.color + '40';
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            });

            // Bonds
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        const alpha = (1 - dist / 120) * 0.25;
                        ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
                        ctx.lineWidth = 0.6;
                        ctx.stroke();
                    }
                }
            }

            animId = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouse);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 z-0 pointer-events-none"
            style={{ background: 'transparent' }}
        />
    );
}

/* ═══════════════════════════════════════════════
   2. BUBBLES inside the flask
   ═══════════════════════════════════════════════ */

function Bubble({ delay, duration, left, size }) {
    return (
        <motion.div
            className="absolute rounded-full"
            style={{
                width: size,
                height: size,
                left: `${left}%`,
                bottom: '-10%',
                background:
                    'radial-gradient(circle at 30% 30%, rgba(0,212,255,0.4), rgba(123,45,255,0.15))',
                border: '1px solid rgba(0,212,255,0.2)',
            }}
            animate={{
                y: [0, -600],
                x: [0, Math.random() * 40 - 20, Math.random() * 20 - 10, 0],
                opacity: [0, 0.7, 0.5, 0],
                scale: [0.3, 1, 0.8, 0.3],
            }}
            transition={{
                duration,
                delay,
                repeat: Infinity,
                ease: 'easeOut',
            }}
        />
    );
}

function BubbleField() {
    const bubbles = useMemo(
        () =>
            Array.from({ length: 18 }, (_, i) => ({
                id: i,
                delay: Math.random() * 5,
                duration: 3 + Math.random() * 4,
                left: 10 + Math.random() * 80,
                size: 6 + Math.random() * 16,
            })),
        []
    );

    return (
        <>
            {bubbles.map((b) => (
                <Bubble key={b.id} {...b} />
            ))}
        </>
    );
}

/* ═══════════════════════════════════════════════
   3. CRYSTALLIZATION TEXT EFFECT
   ═══════════════════════════════════════════════ */

function CrystallizingText({ text, isVisible, className = '' }) {
    const letters = text.split('');

    return (
        <span className={className}>
            {letters.map((char, i) => (
                <motion.span
                    key={i}
                    className="inline-block"
                    initial={{ opacity: 0, y: 20, filter: 'blur(10px)', rotateZ: Math.random() * 60 - 30 }}
                    animate={
                        isVisible
                            ? {
                                opacity: 1,
                                y: 0,
                                filter: 'blur(0px)',
                                rotateZ: 0,
                            }
                            : {}
                    }
                    transition={{
                        duration: 0.6,
                        delay: i * 0.03 + Math.random() * 0.05,
                        ease: [0.215, 0.61, 0.355, 1],
                    }}
                >
                    {char === ' ' ? '\u00A0' : char}
                </motion.span>
            ))}
        </span>
    );
}

/* ═══════════════════════════════════════════════
   4. ELEMENT CARD with acid hover
   ═══════════════════════════════════════════════ */

function ElementCard({ number, symbol, name, subtitle, delay = 0 }) {
    const [hovered, setHovered] = useState(false);

    return (
        <motion.div
            className="relative cursor-pointer group"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay }}
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
        >
            <motion.div
                className="relative overflow-hidden rounded-2xl p-[1px]"
                animate={{
                    background: hovered
                        ? 'linear-gradient(135deg, #ff2d75, #ff2d75, #7b2dff)'
                        : 'linear-gradient(135deg, rgba(0,212,255,0.3), rgba(123,45,255,0.3))',
                }}
                transition={{ duration: 0.5 }}
            >
                <motion.div
                    className="relative rounded-2xl p-6 backdrop-blur-xl"
                    animate={{
                        backgroundColor: hovered
                            ? 'rgba(255, 45, 117, 0.1)'
                            : 'rgba(26, 26, 46, 0.8)',
                    }}
                    transition={{ duration: 0.5 }}
                >
                    {/* Glow */}
                    <motion.div
                        className="absolute inset-0 rounded-2xl"
                        animate={{
                            boxShadow: hovered
                                ? '0 0 40px rgba(255,45,117,0.4), inset 0 0 40px rgba(255,45,117,0.05)'
                                : '0 0 20px rgba(0,212,255,0.15), inset 0 0 20px rgba(0,212,255,0.02)',
                        }}
                        transition={{ duration: 0.5 }}
                    />

                    <div className="relative z-10">
                        <span className="text-xs font-mono text-gray-500">{number}</span>
                        <motion.h3
                            className="text-5xl font-black font-mono mt-1"
                            animate={{
                                color: hovered ? '#ff2d75' : '#00d4ff',
                            }}
                            transition={{ duration: 0.4 }}
                        >
                            {symbol}
                        </motion.h3>
                        <p className="text-sm font-semibold text-white mt-2">{name}</p>
                        <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
                    </div>
                </motion.div>
            </motion.div>
        </motion.div>
    );
}

/* ═══════════════════════════════════════════════
   5. CONFETTI with chemistry SVGs
   ═══════════════════════════════════════════════ */

function fireChemistryConfetti() {
    const scalar = 2;
    const colors = ['#00d4ff', '#7b2dff', '#ff2d75', '#00ff88', '#FFD700'];

    // Standard confetti bursts
    const defaults = {
        spread: 360,
        ticks: 120,
        gravity: 0.4,
        decay: 0.94,
        startVelocity: 25,
        colors,
        scalar,
    };

    // Left cannon
    confetti({
        ...defaults,
        particleCount: 80,
        origin: { x: 0.2, y: 0.5 },
        angle: 60,
        spread: 80,
        startVelocity: 40,
    });

    // Right cannon
    confetti({
        ...defaults,
        particleCount: 80,
        origin: { x: 0.8, y: 0.5 },
        angle: 120,
        spread: 80,
        startVelocity: 40,
    });

    // Center explosion
    setTimeout(() => {
        confetti({
            ...defaults,
            particleCount: 120,
            origin: { x: 0.5, y: 0.4 },
            spread: 360,
            startVelocity: 35,
            shapes: ['circle', 'square'],
        });
    }, 200);

    // Delayed sparkle rain
    setTimeout(() => {
        confetti({
            particleCount: 60,
            angle: 90,
            spread: 160,
            origin: { x: 0.5, y: 0 },
            colors,
            gravity: 1.2,
            scalar: 1.2,
            drift: 0,
            ticks: 200,
        });
    }, 600);

    // Extra side bursts
    setTimeout(() => {
        confetti({
            particleCount: 40,
            angle: 45,
            spread: 55,
            origin: { x: 0, y: 0.6 },
            colors,
            startVelocity: 50,
        });
        confetti({
            particleCount: 40,
            angle: 135,
            spread: 55,
            origin: { x: 1, y: 0.6 },
            colors,
            startVelocity: 50,
        });
    }, 900);
}

/* ═══════════════════════════════════════════════
   6. FORMULA PARTICLES floating after reaction
   ═══════════════════════════════════════════════ */

function FormulaParticle({ formula, index }) {
    const positions = useMemo(() => ({
        startX: Math.random() * 100,
        startY: 50 + Math.random() * 50,
        endX: Math.random() * 100,
        endY: -20,
    }), []);

    return (
        <motion.div
            className="fixed pointer-events-none z-50 font-mono font-bold"
            style={{
                left: `${positions.startX}%`,
                top: `${positions.startY}%`,
                color: ['#00d4ff', '#7b2dff', '#ff2d75', '#00ff88', '#FFD700'][index % 5],
                fontSize: `${14 + Math.random() * 18}px`,
                textShadow: '0 0 10px currentColor',
            }}
            initial={{ opacity: 0, scale: 0, rotate: Math.random() * 180 - 90 }}
            animate={{
                opacity: [0, 1, 1, 0],
                scale: [0, 1.2, 1, 0.5],
                y: [0, -300 - Math.random() * 400],
                x: [0, (Math.random() - 0.5) * 200],
                rotate: [Math.random() * 180 - 90, 0],
            }}
            transition={{
                duration: 3 + Math.random() * 2,
                delay: index * 0.15,
                ease: 'easeOut',
            }}
        >
            {formula}
        </motion.div>
    );
}

/* ═══════════════════════════════════════════════
   7. PERIODIC TABLE BADGE
   ═══════════════════════════════════════════════ */

function PeriodicBadge() {
    return (
        <motion.div
            className="inline-flex flex-col items-center justify-center w-28 h-32 rounded-xl border-2 border-acid-blue/40 backdrop-blur-md bg-iron-950/60"
            animate={{
                boxShadow: [
                    '0 0 20px rgba(0,212,255,0.2)',
                    '0 0 40px rgba(0,212,255,0.4)',
                    '0 0 20px rgba(0,212,255,0.2)',
                ],
            }}
            transition={{ duration: 3, repeat: Infinity }}
        >
            <span className="text-[10px] font-mono text-gray-400">26</span>
            <span className="text-5xl font-black font-mono text-acid-blue leading-none">Fe</span>
            <span className="text-xs font-semibold text-gray-300">Железо</span>
            <span className="text-[10px] text-gray-500">55.845</span>
        </motion.div>
    );
}

/* ═══════════════════════════════════════════════
   8. HEXAGONAL GRID DECORATION
   ═══════════════════════════════════════════════ */

function HexGrid() {
    return (
        <svg
            className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <pattern id="hex" width="56" height="100" patternUnits="userSpaceOnUse" patternTransform="scale(1)">
                    <path
                        d="M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 100"
                        fill="none"
                        stroke="#00d4ff"
                        strokeWidth="0.5"
                    />
                    <path
                        d="M28 0L28 34L0 50L0 84L28 100L56 84L56 50L28 34"
                        fill="none"
                        stroke="#00d4ff"
                        strokeWidth="0.5"
                    />
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hex)" />
        </svg>
    );
}

/* ═══════════════════════════════════════════════
   9. ANIMATED COUNTER (counts up to 26)
   ═══════════════════════════════════════════════ */

function AnimatedCounter({ target = 26 }) {
    const [count, setCount] = useState(0);
    const [started, setStarted] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setStarted(true); },
            { threshold: 0.5 }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!started) return;
        let current = 0;
        const step = () => {
            current++;
            setCount(current);
            if (current < target) {
                setTimeout(step, 40 + (current / target) * 80);
            }
        };
        step();
    }, [started, target]);

    return (
        <div ref={ref} className="flex flex-col items-center">
            <motion.div
                className="relative"
                animate={count === target ? { scale: [1, 1.15, 1] } : {}}
                transition={{ duration: 0.4 }}
            >
                <span className="text-8xl sm:text-9xl lg:text-[10rem] font-black font-mono bg-gradient-to-r from-acid-blue via-acid-purple to-acid-pink bg-clip-text text-transparent leading-none tabular-nums">
                    {count}
                </span>
                {count === target && (
                    <motion.div
                        className="absolute inset-0 flex items-center justify-center"
                        initial={{ scale: 0, opacity: 1 }}
                        animate={{ scale: 3, opacity: 0 }}
                        transition={{ duration: 1.2 }}
                    >
                        <div className="w-20 h-20 rounded-full border-2 border-acid-blue" />
                    </motion.div>
                )}
            </motion.div>
            <motion.p
                className="mt-2 text-sm font-mono text-gray-500 tracking-widest"
                initial={{ opacity: 0 }}
                animate={started ? { opacity: 1 } : {}}
                transition={{ delay: 2 }}
            >
                ATOMIC NUMBER • IRON • Fe
            </motion.p>
        </div>
    );
}

/* ═══════════════════════════════════════════════
   10. BACKGROUND MUSIC TOGGLE
   ═══════════════════════════════════════════════ */

function MusicToggle() {
    const [playing, setPlaying] = useState(false);
    const audioCtxRef = useRef(null);
    const sourceRef = useRef(null);
    const gainRef = useRef(null);

    const toggleMusic = useCallback(() => {
        if (!audioCtxRef.current) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioContext();
            audioCtxRef.current = ctx;

            const gain = ctx.createGain();
            gain.gain.value = 0.08;
            gain.connect(ctx.destination);
            gainRef.current = gain;

            // Generate an ambient drone using oscillators
            const createOsc = (freq, type, detune = 0) => {
                const osc = ctx.createOscillator();
                osc.type = type;
                osc.frequency.value = freq;
                osc.detune.value = detune;

                const oscGain = ctx.createGain();
                oscGain.gain.value = 0.3;
                osc.connect(oscGain);
                oscGain.connect(gain);
                osc.start();
                return { osc, gain: oscGain };
            };

            const oscs = [
                createOsc(55, 'sine'),
                createOsc(82.41, 'sine', 5),
                createOsc(110, 'triangle', -3),
                createOsc(164.81, 'sine', 7),
            ];
            sourceRef.current = oscs;

            // Subtle LFO modulation
            const lfo = ctx.createOscillator();
            lfo.frequency.value = 0.15;
            const lfoGain = ctx.createGain();
            lfoGain.gain.value = 8;
            lfo.connect(lfoGain);
            oscs.forEach((o) => lfoGain.connect(o.osc.frequency));
            lfo.start();

            setPlaying(true);
        } else if (playing) {
            gainRef.current.gain.linearRampToValueAtTime(0, audioCtxRef.current.currentTime + 0.5);
            setTimeout(() => {
                audioCtxRef.current.suspend();
            }, 600);
            setPlaying(false);
        } else {
            audioCtxRef.current.resume();
            gainRef.current.gain.linearRampToValueAtTime(0.08, audioCtxRef.current.currentTime + 0.5);
            setPlaying(true);
        }
    }, [playing]);

    return (
        <motion.button
            className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full backdrop-blur-xl border border-white/10 bg-iron-950/80 flex items-center justify-center group"
            onClick={toggleMusic}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            animate={{
                boxShadow: playing
                    ? [
                        '0 0 15px rgba(0,212,255,0.3)',
                        '0 0 30px rgba(123,45,255,0.4)',
                        '0 0 15px rgba(0,212,255,0.3)',
                    ]
                    : '0 0 10px rgba(0,212,255,0.1)',
            }}
            transition={playing ? { duration: 2, repeat: Infinity } : {}}
            title={playing ? 'Выключить звук' : 'Включить звук'}
        >
            {playing ? (
                <Volume2 size={18} className="text-acid-blue" />
            ) : (
                <VolumeX size={18} className="text-gray-500" />
            )}
            {playing && (
                <motion.div
                    className="absolute inset-0 rounded-full border border-acid-blue/30"
                    animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                />
            )}
        </motion.button>
    );
}

/* ═══════════════════════════════════════════════
   11. SCROLL-DRIVEN 3D MOLECULE
   ═══════════════════════════════════════════════ */

function ScrollMolecule() {
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start end', 'end start'],
    });

    const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);
    const rotate = useTransform(scrollYProgress, [0, 1], [0, 360]);
    const scale = useTransform(scrollYProgress, [0, 0.3, 0.5, 1], [0.5, 1, 1, 0.8]);

    // Fe molecule structure — central atom + 6 bonds
    const bonds = [
        { angle: 0, length: 70 },
        { angle: 60, length: 65 },
        { angle: 120, length: 70 },
        { angle: 180, length: 65 },
        { angle: 240, length: 70 },
        { angle: 300, length: 65 },
    ];

    const labels = ['O', 'H', 'C', 'N', 'O', 'H'];

    return (
        <section ref={containerRef} className="relative z-10 py-32 px-4">
            <motion.div className="text-center mb-8">
                <motion.h2
                    className="text-2xl sm:text-3xl font-bold"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <span className="text-acid-purple">Молекула</span>{' '}
                    <span className="text-gray-400 font-light">Вашего влияния</span>
                </motion.h2>
                <motion.p
                    className="text-xs font-mono text-gray-500 mt-2 tracking-wider"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                >
                    SCROLL TO ASSEMBLE • ПРОКРУТИТЕ ВНИЗ
                </motion.p>
            </motion.div>

            <motion.div
                className="flex justify-center items-center h-[300px] sm:h-[400px]"
                style={{ scale, rotate }}
            >
                <svg viewBox="-120 -120 240 240" className="w-64 h-64 sm:w-80 sm:h-80">
                    {/* Bonds */}
                    {bonds.map((bond, i) => {
                        const x2 = Math.cos((bond.angle * Math.PI) / 180) * bond.length;
                        const y2 = Math.sin((bond.angle * Math.PI) / 180) * bond.length;
                        return (
                            <motion.line
                                key={`bond-${i}`}
                                x1={0}
                                y1={0}
                                x2={x2}
                                y2={y2}
                                stroke="#00d4ff"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                initial={{ pathLength: 0, opacity: 0 }}
                                whileInView={{ pathLength: 1, opacity: 0.6 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8, delay: i * 0.2 }}
                            />
                        );
                    })}

                    {/* Outer atoms */}
                    {bonds.map((bond, i) => {
                        const cx = Math.cos((bond.angle * Math.PI) / 180) * bond.length;
                        const cy = Math.sin((bond.angle * Math.PI) / 180) * bond.length;
                        const colors = ['#ff2d75', '#00ff88', '#7b2dff', '#FFD700', '#00d4ff', '#ff2d75'];
                        return (
                            <motion.g
                                key={`atom-${i}`}
                                initial={{ scale: 0, opacity: 0 }}
                                whileInView={{ scale: 1, opacity: 1 }}
                                viewport={{ once: true }}
                                transition={{ type: 'spring', delay: 0.5 + i * 0.15, bounce: 0.4 }}
                            >
                                <circle cx={cx} cy={cy} r="16" fill={colors[i]} fillOpacity="0.15" stroke={colors[i]} strokeWidth="1.5" />
                                <circle cx={cx} cy={cy} r="8" fill={colors[i]} fillOpacity="0.4" />
                                <text x={cx} y={cy + 4} textAnchor="middle" fill="white" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="bold">
                                    {labels[i]}
                                </text>
                            </motion.g>
                        );
                    })}

                    {/* Central Fe atom */}
                    <motion.g
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ type: 'spring', delay: 0.1, bounce: 0.5 }}
                    >
                        <circle cx={0} cy={0} r="28" fill="#00d4ff" fillOpacity="0.1" stroke="#00d4ff" strokeWidth="2" />
                        <circle cx={0} cy={0} r="18" fill="#00d4ff" fillOpacity="0.25" />
                        <text x={0} y={6} textAnchor="middle" fill="#00d4ff" fontSize="16" fontFamily="JetBrains Mono, monospace" fontWeight="900">
                            Fe
                        </text>
                    </motion.g>

                    {/* Electron orbits */}
                    <motion.ellipse
                        cx={0} cy={0} rx={100} ry={35}
                        fill="none" stroke="#00d4ff" strokeWidth="0.5" opacity="0.2"
                        initial={{ rotate: 0 }}
                        animate={{ rotate: 360 }}
                        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                    />
                    <motion.ellipse
                        cx={0} cy={0} rx={100} ry={35}
                        fill="none" stroke="#7b2dff" strokeWidth="0.5" opacity="0.15"
                        style={{ transform: 'rotate(60deg)', transformOrigin: 'center' }}
                        initial={{ rotate: 0 }}
                        animate={{ rotate: -360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    />
                </svg>
            </motion.div>
        </section>
    );
}

/* ═══════════════════════════════════════════════
   12. QUOTES CAROUSEL
   ═══════════════════════════════════════════════ */

const chemistryQuotes = [
    { text: 'Ничто не возникает из ничего.', author: 'Дмитрий Менделеев', formula: 'ΔE = 0' },
    { text: 'Жизнь — это химическая реакция, её нужно прожить до конца.', author: 'Мария Кюри', formula: 'Ra → ∞' },
    { text: 'Химия — это наука о превращениях, как и педагогика.', author: 'Антуан Лавуазье', formula: 'C + O₂ → CO₂' },
    { text: 'Лучший учитель — тот, кто зажигает огонь, а не наполняет сосуд.', author: 'Уильям Батлер Йейтс', formula: '🔥 → 💡' },
    { text: 'В науке нет широкой столбовой дороги, и только тот достигнет её сияющих вершин, кто не страшась усталости, карабкается по её каменистым тропам.', author: 'Карл Маркс', formula: 'E = mc²' },
];

function QuotesCarousel() {
    const [current, setCurrent] = useState(0);
    const [direction, setDirection] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setDirection(1);
            setCurrent((c) => (c + 1) % chemistryQuotes.length);
        }, 6000);
        return () => clearInterval(interval);
    }, []);

    const next = () => {
        setDirection(1);
        setCurrent((c) => (c + 1) % chemistryQuotes.length);
    };
    const prev = () => {
        setDirection(-1);
        setCurrent((c) => (c - 1 + chemistryQuotes.length) % chemistryQuotes.length);
    };

    const variants = {
        enter: (dir) => ({ x: dir > 0 ? 200 : -200, opacity: 0, scale: 0.95 }),
        center: { x: 0, opacity: 1, scale: 1 },
        exit: (dir) => ({ x: dir > 0 ? -200 : 200, opacity: 0, scale: 0.95 }),
    };

    const quote = chemistryQuotes[current];

    return (
        <section className="relative z-10 py-20 px-4">
            <motion.div
                className="text-center mb-10"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                <h2 className="text-2xl sm:text-3xl font-bold">
                    <span className="text-acid-green">Мудрость</span>{' '}
                    <span className="text-gray-400 font-light">великих химиков</span>
                </h2>
                <p className="text-xs font-mono text-gray-500 mt-2 tracking-wider">
                    CATALYSTS OF THOUGHT
                </p>
            </motion.div>

            <div className="max-w-2xl mx-auto relative">
                <div className="rounded-3xl border border-white/5 backdrop-blur-xl bg-white/[0.02] p-8 sm:p-12 min-h-[220px] flex items-center justify-center relative overflow-hidden">
                    {/* Decorative background */}
                    <div className="absolute top-4 right-6 text-acid-blue/5">
                        <Quote size={120} />
                    </div>

                    <AnimatePresence mode="wait" custom={direction}>
                        <motion.div
                            key={current}
                            custom={direction}
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                            className="text-center relative z-10"
                        >
                            <p className="font-mono text-acid-blue/30 text-xs mb-4 tracking-widest">
                                {quote.formula}
                            </p>
                            <blockquote className="text-lg sm:text-xl font-light text-gray-200 leading-relaxed italic">
                                «{quote.text}»
                            </blockquote>
                            <p className="mt-4 text-sm font-mono text-acid-purple/70">
                                — {quote.author}
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-center gap-4 mt-6">
                    <motion.button
                        className="w-10 h-10 rounded-full border border-white/10 bg-iron-950/80 flex items-center justify-center text-gray-400 hover:text-acid-blue hover:border-acid-blue/30 transition-colors"
                        onClick={prev}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <ChevronLeft size={18} />
                    </motion.button>

                    <div className="flex gap-2">
                        {chemistryQuotes.map((_, i) => (
                            <motion.div
                                key={i}
                                className="w-2 h-2 rounded-full cursor-pointer"
                                animate={{
                                    backgroundColor: i === current ? '#00d4ff' : 'rgba(255,255,255,0.15)',
                                    scale: i === current ? 1.3 : 1,
                                }}
                                onClick={() => {
                                    setDirection(i > current ? 1 : -1);
                                    setCurrent(i);
                                }}
                            />
                        ))}
                    </div>

                    <motion.button
                        className="w-10 h-10 rounded-full border border-white/10 bg-iron-950/80 flex items-center justify-center text-gray-400 hover:text-acid-blue hover:border-acid-blue/30 transition-colors"
                        onClick={next}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <ChevronRight size={18} />
                    </motion.button>
                </div>
            </div>
        </section>
    );
}

/* ═══════════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════════ */

export default function App() {
    const [reacted, setReacted] = useState(false);
    const [formulas, setFormulas] = useState([]);

    const formulaTexts = [
        'H₂O', 'Fe', 'C₆H₆', 'NaCl', 'H₂SO₄', 'CO₂', 'O₂', 'C₂H₅OH',
        'HCl', 'NH₃', 'CaCO₃', 'Fe₂O₃', 'CH₄', 'KMnO₄', 'AgNO₃',
    ];

    const handleReaction = useCallback(() => {
        setReacted(true);
        fireChemistryConfetti();

        // Spawn floating formula particles
        setFormulas(
            formulaTexts.map((f, i) => ({ id: i, text: f }))
        );

        // Another confetti wave
        setTimeout(() => fireChemistryConfetti(), 1500);

        // Clean up formulas
        setTimeout(() => setFormulas([]), 6000);
    }, []);

    const elements = [
        { number: '26', symbol: 'Fe', name: 'Железо', subtitle: 'Сила и стойкость' },
        { number: '79', symbol: 'Au', name: 'Золото', subtitle: 'Ценность знаний' },
        { number: '6', symbol: 'C', name: 'Углерод', subtitle: 'Основа жизни' },
        { number: '8', symbol: 'O', name: 'Кислород', subtitle: 'Дыхание вдохновения' },
    ];

    const greetingText =
        'В химии 26 — это Железо (Fe). В жизни — это возраст, когда накопленная энергия активации превращается в мощную цепную реакцию успеха.';

    return (
        <div className="min-h-screen bg-iron-950 text-white overflow-x-hidden relative">
            {/* Background layers */}
            <div className="fixed inset-0 bg-gradient-to-br from-iron-950 via-[#0d0d2b] to-iron-950 z-0" />
            <HexGrid />
            <AtomicBackground />
            <CursorTrail />
            <MusicToggle />

            {/* ═════ HERO: Reaction Chamber ═════ */}
            <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-20">
                {/* Floating side atoms decoration */}
                <motion.div
                    className="absolute top-20 left-10 text-acid-blue/20"
                    animate={{ y: [0, -15, 0], rotate: [0, 360] }}
                    transition={{ duration: 8, repeat: Infinity }}
                >
                    <Atom size={48} />
                </motion.div>
                <motion.div
                    className="absolute bottom-32 right-10 text-acid-purple/20"
                    animate={{ y: [0, 20, 0], rotate: [360, 0] }}
                    transition={{ duration: 10, repeat: Infinity }}
                >
                    <Atom size={36} />
                </motion.div>
                <motion.div
                    className="absolute top-40 right-20 text-acid-pink/20"
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 6, repeat: Infinity }}
                >
                    <FlaskConical size={32} />
                </motion.div>

                {/* PERIODIC BADGE */}
                <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', duration: 1.2, bounce: 0.4 }}
                >
                    <PeriodicBadge />
                </motion.div>

                {/* Title */}
                <motion.h1
                    className="mt-8 text-center text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                >
                    <span className="bg-gradient-to-r from-acid-blue via-acid-purple to-acid-pink bg-clip-text text-transparent">
                        Chyngyz Tilebaldiev
                    </span>
                    <br />
                    <motion.span
                        className="text-2xl sm:text-3xl lg:text-4xl font-mono text-gray-400"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                    >
            // Element 26
                    </motion.span>
                </motion.h1>

                <motion.p
                    className="mt-3 text-sm sm:text-base text-acid-blue/60 font-mono tracking-widest uppercase"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                >
                    С днём рождения!
                </motion.p>

                {/* ═════ THE FLASK (Glassmorphism) ═════ */}
                <motion.div
                    className="relative mt-12 w-full max-w-2xl mx-auto"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                >
                    {/* Flask container */}
                    <div className="relative overflow-hidden rounded-3xl border border-white/10 backdrop-blur-2xl bg-white/[0.03] p-8 sm:p-12 shadow-[0_0_80px_rgba(0,212,255,0.08)]">
                        {/* Inner glow */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-acid-blue/50 to-transparent" />
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-acid-purple/30 to-transparent" />

                        {/* Bubbles */}
                        <BubbleField />

                        {/* Content */}
                        <div className="relative z-10 text-center">
                            {!reacted ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 1.2 }}
                                >
                                    <div className="flex items-center justify-center gap-2 text-acid-blue/50 mb-6">
                                        <Beaker size={18} />
                                        <span className="text-xs font-mono uppercase tracking-wider">
                                            Reaction Chamber Ready
                                        </span>
                                        <TestTubeDiagonal size={18} />
                                    </div>

                                    <p className="text-gray-300/80 text-sm sm:text-base leading-relaxed max-w-md mx-auto mb-8 font-light">
                                        Реагенты загружены. Катализатор на месте.
                                        <br />
                                        Нажмите кнопку, чтобы запустить реакцию поздравления.
                                    </p>

                                    {/* REACTION BUTTON */}
                                    <motion.button
                                        className="group relative px-8 py-4 rounded-2xl font-semibold text-sm sm:text-base overflow-hidden"
                                        onClick={handleReaction}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        {/* Button glow bg */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-acid-blue via-acid-purple to-acid-pink opacity-80 group-hover:opacity-100 transition-opacity" />
                                        <div className="absolute inset-[1px] bg-iron-950/80 rounded-2xl group-hover:bg-iron-950/60 transition-colors" />

                                        <span className="relative z-10 flex items-center gap-2 bg-gradient-to-r from-acid-blue to-acid-pink bg-clip-text text-transparent">
                                            <Sparkles size={18} className="text-acid-blue" />
                                            Начать реакцию поздравления
                                            <FlaskConical size={18} className="text-acid-pink" />
                                        </span>
                                    </motion.button>
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.5 }}
                                >
                                    {/* SUCCESS STATE */}
                                    <motion.div
                                        className="flex items-center justify-center gap-2 text-acid-green mb-4"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
                                    >
                                        <Sparkles size={20} />
                                        <span className="text-xs font-mono uppercase tracking-wider">
                                            Реакция завершена — экзотермическая!
                                        </span>
                                        <Sparkles size={20} />
                                    </motion.div>

                                    <div className="mt-6 text-lg sm:text-xl lg:text-2xl font-light leading-relaxed text-gray-200">
                                        <CrystallizingText text={greetingText} isVisible={reacted} />
                                    </div>

                                    <motion.div
                                        className="mt-10 flex flex-col items-center gap-2"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 2.5 }}
                                    >
                                        <Heart className="text-acid-pink" size={24} fill="currentColor" />
                                        <p className="text-sm font-mono text-gray-400">
                                            С уважением, Ваш ученик <span className="text-acid-blue font-semibold">Адилкан</span>
                                        </p>
                                    </motion.div>
                                </motion.div>
                            )}
                        </div>
                    </div>

                    {/* Flask bottom glow */}
                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-2/3 h-12 bg-acid-blue/10 blur-2xl rounded-full" />
                </motion.div>
            </section>

            {/* ═════ COUNTER SECTION ═════ */}
            <section className="relative z-10 py-20 px-4">
                <motion.div
                    className="max-w-2xl mx-auto"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="rounded-3xl border border-white/5 backdrop-blur-xl bg-white/[0.02] p-12 sm:p-16 text-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-acid-blue/5 via-transparent to-acid-purple/5" />
                        <div className="relative z-10">
                            <p className="text-xs font-mono text-gray-500 tracking-widest mb-6">ATOMIC NUMBER</p>
                            <AnimatedCounter target={26} />
                            <p className="mt-6 text-sm text-gray-400 font-light leading-relaxed max-w-md mx-auto">
                                Как и железо — самый стабильный элемент во Вселенной — Вы являетесь опорой для своих учеников.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* ═════ ELEMENTS SECTION ═════ */}
            <section className="relative z-10 py-20 px-4">
                <motion.div
                    className="text-center mb-12"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <h2 className="text-2xl sm:text-3xl font-bold">
                        <span className="text-acid-blue">Элементы</span>{' '}
                        <span className="text-gray-400 font-light">Вашего характера</span>
                    </h2>
                    <p className="text-xs font-mono text-gray-500 mt-2 tracking-wider">
                        PERIODIC TABLE OF PERSONALITY
                    </p>
                </motion.div>

                <div className="max-w-4xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {elements.map((el, i) => (
                        <ElementCard key={el.symbol} {...el} delay={i * 0.15} />
                    ))}
                </div>
            </section>

            {/* ═════ SCROLL MOLECULE ═════ */}
            <ScrollMolecule />

            {/* ═════ QUOTES CAROUSEL ═════ */}
            <QuotesCarousel />

            {/* ═════ FORMULA BANNER ═════ */}
            <section className="relative z-10 py-16 px-4">
                <motion.div
                    className="max-w-3xl mx-auto text-center"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="rounded-3xl border border-white/5 backdrop-blur-xl bg-white/[0.02] p-8 sm:p-12 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-acid-purple/5 rounded-full blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-acid-blue/5 rounded-full blur-3xl" />

                        <div className="relative z-10">
                            <p className="font-mono text-acid-blue/40 text-xs tracking-widest mb-6">
                                {'{ CHEMICAL_EQUATION }'}
                            </p>

                            <div className="flex items-center justify-center gap-2 sm:gap-4 flex-wrap text-lg sm:text-2xl font-mono font-bold">
                                <span className="text-acid-blue">Знания</span>
                                <span className="text-gray-600">+</span>
                                <span className="text-acid-purple">Труд</span>
                                <span className="text-gray-600">+</span>
                                <span className="text-acid-pink">Вдохновение</span>
                            </div>

                            <motion.div
                                className="my-4 flex items-center justify-center gap-2"
                                animate={{ x: [0, 5, 0] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                <span className="text-2xl text-acid-green font-mono">→</span>
                            </motion.div>

                            <div className="text-xl sm:text-3xl font-bold bg-gradient-to-r from-acid-green to-acid-blue bg-clip-text text-transparent">
                                Великий Учитель
                            </div>

                            <p className="mt-6 text-sm text-gray-500 font-mono">
                                ΔG {'<'} 0 — реакция протекает самопроизвольно ✓
                            </p>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* ═════ FOOTER ═════ */}
            <footer className="relative z-10 py-12 text-center border-t border-white/5">
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                >
                    <p className="text-xs font-mono text-gray-600 tracking-wider">
                        {'</'} SYNTHESIZED WITH{' '}
                        <Heart className="inline text-acid-pink" size={12} fill="currentColor" /> BY ADILKAN{' '}
                        {'/>'}
                    </p>
                    <p className="text-[10px] text-gray-700 mt-2 font-mono">
                        © {new Date().getFullYear()} • Element 26 Project
                    </p>
                </motion.div>
            </footer>

            {/* ═════ FLOATING FORMULAS after reaction ═════ */}
            <AnimatePresence>
                {formulas.map((f) => (
                    <FormulaParticle key={f.id} formula={f.text} index={f.id} />
                ))}
            </AnimatePresence>
        </div>
    );
}
