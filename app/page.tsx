"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Heart, Sparkles, Smartphone, Mail, X } from "lucide-react";

export default function ChoubysBirthdaySite() {
  const [appState, setAppState] = useState<'preroll' | 'counting' | 'unlocked'>('preroll');
  const appStateRef = useRef(appState);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLetterOpen, setIsLetterOpen] = useState(false); 
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    appStateRef.current = appState;
  }, [appState]);

  const handleStart = () => {
    setAppState('counting');
    setIsPlaying(true);
    if (audioRef.current) {
      audioRef.current.volume = 0.5; 
      audioRef.current.play();
    }
  };

  const toggleMusic = () => {
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const chars = "HAPPYBIRTHDAYTOYOU".split("");
    const rainFontSize = width < 768 ? 16 : 23; 
    const columns = Math.floor(width / rainFontSize);
    const drops = Array(columns).fill(1);

    const sequence = ["4", "3", "2", "1", "HAPPY", "BIRTHDAY", "TO", "YOU"];
    let stepIndex = 0;
    
    let currentParticles: { x: number; y: number; tx: number; ty: number }[] = [];
    let isWordMode = false; 
    
    const createParticles = (text: string) => {
      const offCanvas = document.createElement("canvas");
      offCanvas.width = width;
      offCanvas.height = height;
      const octx = offCanvas.getContext("2d");
      if (!octx) return { particles: [], isWord: false };

      const isWord = text.length > 1;
      const isSmallScreen = width < 768;

      let fontSize;
      if (isWord) {
        fontSize = isSmallScreen 
          ? Math.min(width / (text.length * 0.55), 160) 
          : Math.min(width / (text.length * 0.4), 320);
      } else {
        fontSize = isSmallScreen ? width * 0.6 : Math.min(width * 0.9, 550);
      }

      octx.fillStyle = "white";
      octx.font = `bold ${fontSize}px 'Space Mono', monospace`; 
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText(text, width / 2, height / 2);

      const imgData = octx.getImageData(0, 0, width, height).data;
      const newParticles = [];
      
      // High-Clarity Density
      const step = isWord ? (isSmallScreen ? 4 : 5) : (isSmallScreen ? 10 : 12); 

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const index = (y * width + x) * 4;
          if (imgData[index + 3] > 128) {
            newParticles.push({ x, y });
          }
        }
      }
      return { particles: newParticles, isWord };
    };

    const initData = createParticles(sequence[stepIndex]);
    isWordMode = initData.isWord;
    
    currentParticles = initData.particles.map(p => ({
      x: Math.random() * width,
      y: Math.random() * height,
      tx: p.x,
      ty: p.y
    }));

    let lastTime = Date.now();
    let animationFrameId: number;

    const draw = () => {
      if (appStateRef.current === 'unlocked') return;

      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `bold ${rainFontSize}px 'Space Mono', monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const isHead = Math.random() > 0.9;
        ctx.fillStyle = isHead ? "#ffffff" : "#ff4d8d"; 
        ctx.fillText(text, i * rainFontSize, drops[i] * rainFontSize);

        if (drops[i] * rainFontSize > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }

      if (appStateRef.current === 'counting') {
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = width < 768 ? 10 : 20;
        ctx.shadowColor = "#ff1493"; 
        
        const dotRadius = isWordMode ? (width < 768 ? 1.2 : 2) : (width < 768 ? 3 : 5);

        currentParticles.forEach((p) => {
          p.x += (p.tx - p.x) * 0.16; 
          p.y += (p.ty - p.y) * 0.16;
          ctx.beginPath();
          ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2); 
          ctx.fill();
        });

        ctx.shadowBlur = 0; 

        const now = Date.now();
        const delay = isWordMode ? 2200 : 1200; 

        if (now - lastTime > delay) { 
          lastTime = now;
          stepIndex++;
          
          if (stepIndex < sequence.length) {
            const nextData = createParticles(sequence[stepIndex]);
            isWordMode = nextData.isWord;
            const newPts = nextData.particles;
            const newCount = newPts.length;
            const oldCount = currentParticles.length;

            for (let i = 0; i < Math.max(newCount, oldCount); i++) {
                if (i < newCount && i < oldCount) {
                    currentParticles[i].tx = newPts[i].x;
                    currentParticles[i].ty = newPts[i].y;
                } else if (i < newCount) {
                    currentParticles.push({
                        x: Math.random() * width,
                        y: Math.random() * height,
                        tx: newPts[i].x,
                        ty: newPts[i].y
                    });
                } else {
                    currentParticles[i].tx = currentParticles[i].x + (Math.random() - 0.5) * 3000;
                    currentParticles[i].ty = currentParticles[i].y + (Math.random() - 0.5) * 3000;
                }
            }
          } else {
            setAppState('unlocked'); 
          }
        }
      }
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#030005] text-white font-sans overflow-x-hidden selection:bg-pink-500 selection:text-white relative">
      <audio ref={audioRef} loop src="/song.mp3" />

      <AnimatePresence>
        {appState !== 'unlocked' && (
          <motion.canvas 
            ref={canvasRef} 
            exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
            transition={{ duration: 1.5 }}
            className="fixed inset-0 z-0 block bg-black" 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {appState === 'preroll' && (
          <motion.div 
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-10 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md px-6 text-center"
          >
            <motion.div 
              animate={{ rotate: 90 }}
              transition={{ repeat: Infinity, repeatType: "reverse", duration: 1.5, ease: "easeInOut" }}
              className="mb-8 text-pink-500"
            >
              <Smartphone size={56} className="md:w-16 md:h-16" strokeWidth={1.5} />
            </motion.div>
            
            <h2 className="font-mono text-lg md:text-2xl text-pink-500 tracking-[0.2em] mb-4 drop-shadow-[0_0_15px_rgba(236,72,153,0.8)]">
              SYSTEM ENCRYPTED
            </h2>
            <p className="font-mono text-gray-400 max-w-xs md:max-w-sm mb-12 text-xs md:text-base leading-relaxed">
              For the best experience, please rotate your device to landscape mode before proceeding.
            </p>

            <button 
              onClick={handleStart}
              className="px-8 md:px-10 py-3 md:py-4 bg-black/50 border border-pink-500 text-pink-500 font-mono tracking-[0.3em] uppercase hover:bg-pink-500 hover:text-white transition-all duration-300 rounded-sm shadow-[0_0_20px_rgba(236,72,153,0.3)]"
            >
              [ INITIATE ]
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {appState === 'unlocked' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2, delay: 0.5 }} className="relative z-20">
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-[-1]">
             <h3 className="text-white/[0.04] text-[25vw] md:text-[18vw] font-serif italic font-bold tracking-tighter uppercase select-none">
                For You
             </h3>
          </div>

          <button 
            onClick={toggleMusic} 
            className="fixed top-4 right-4 md:top-6 md:right-6 z-50 p-2 md:p-3 bg-white/5 backdrop-blur-md rounded-full border border-white/10 text-gray-400 hover:text-pink-400 transition-all shadow-lg"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>

          <section className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
            <motion.h2 className="text-pink-400 font-mono tracking-[0.3em] text-[10px] md:text-sm uppercase mb-6 flex items-center gap-3">
              <Sparkles size={12} className="text-pink-500" /> Welcome <Sparkles size={12} className="text-pink-500" />
            </motion.h2>
            <motion.h1 className="text-4xl sm:text-6xl md:text-8xl font-serif text-gray-50 mb-4 drop-shadow-2xl">
              Happy Birthday, <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-white">My Chouby.</span>
            </motion.h1>
            <motion.p className="text-pink-200/60 font-serif italic text-base md:text-xl tracking-wide max-w-xs md:max-w-md mx-auto">
              "Every heartbeat of mine is a celebration of you."
            </motion.p>
          </section>

          <section className="py-20 md:py-32 px-6 max-w-6xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-12">
              {[
                { src: "/5909019012773907724_121.jpg", text: "My favorite smile", rotation: "md:-rotate-3" },
                { src: "/5909019012773907720_121.jpg", text: "Us", rotation: "md:rotate-2" },
                { src: "/5909019012773907725_121.jpg", text: "Forever", rotation: "md:-rotate-1" }
              ].map((photo, index) => (
                <motion.div 
                  key={index}
                  className={`bg-[#fafafa] p-4 pb-20 rounded-sm shadow-2xl border border-gray-200/50 ${photo.rotation} hover:rotate-0 hover:scale-105 transition-all duration-500`}
                >
                  <img src={photo.src} alt="Memory" className="w-full aspect-square object-cover grayscale hover:grayscale-0 transition-all duration-700 rounded-sm" />
                  <p className="absolute bottom-6 left-0 right-0 text-center font-serif text-xl md:text-2xl text-gray-800">{photo.text}</p>
                </motion.div>
              ))}
            </div>
          </section>

          <section className="py-16 flex flex-col items-center justify-center">
            <motion.p animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2 }} className="mb-4 text-pink-400 font-mono text-xs md:text-sm tracking-[0.3em] uppercase">
              Open Me
            </motion.p>
            <motion.button
              whileHover={{ scale: 1.1 }}
              onClick={() => setIsLetterOpen(true)}
              className="p-5 md:p-6 bg-pink-950/20 rounded-full border border-pink-500/30 shadow-lg"
            >
              <Mail size={32} className="text-pink-400 md:w-10 md:h-10" />
            </motion.button>
          </section>
        </motion.div>
      )}

      <AnimatePresence>
        {isLetterOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md px-4 py-8"
            onClick={() => setIsLetterOpen(false)}
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              className="relative max-w-2xl w-full max-h-[85vh] overflow-y-auto bg-[#fdfcf5] p-8 md:p-16 rounded-sm shadow-2xl border border-[#e5dfce] scrollbar-hide"
              style={{ backgroundImage: "linear-gradient(to right, #fdfcf5 0%, #f7f3e8 3%, #fdfcf5 6%, #fdfcf5 94%, #f7f3e8 97%, #fdfcf5 100%)" }}
              onClick={(e) => e.stopPropagation()} 
            >
              <button onClick={() => setIsLetterOpen(false)} className="absolute top-6 right-6 text-[#9a8d71]"><X size={24} /></button>
              
              {/* THE LOCKED LETTER SECTION */}
              <div className="text-[#3e2723] space-y-12 tracking-wide relative z-10 pb-12 italic font-serif text-lg md:text-xl leading-loose text-justify">
                <p className="font-script text-4xl md:text-5xl font-semibold mb-8 text-pink-800 not-italic">My dearest Chouby,</p>
                
                <p>A soul came into this world — you.</p>
                <p>And I wanted to write this for you, not just as a simple message, but as a piece of my heart… because no matter how much I try, words will never truly be enough to describe what you mean to me.</p>
                <p>From the moment you came into my life, everything changed in the most beautiful way. You didn’t just bring happiness… you brought a light into my world that I never even knew was missing. Being with you feels like a dream I never want to wake up from.</p>
                <p>Every smile of yours, every little moment we share, every memory we create… they all became a part of me. And with every heartbeat, my love for you grows deeper, stronger, and more real than ever before.</p>
                <p>Today, as you celebrate another year of your beautiful life, I don’t just celebrate your birthday… I celebrate you — your soul, your kindness, your laugh, your existence that makes my world brighter every single day.</p>
                <p>I wish for you a life filled with endless happiness, the kind that never fades… success in everything you do, and the courage to chase every dream your heart desires. And no matter where life takes us, I promise I will always be right here — your biggest supporter, your safe place, your person.</p>
                <p>But more than anything… I wish for us. For our story to keep growing, for our bond to become even more beautiful with time. I want to stand beside you through everything — through the loud victories and the quiet days, through the chaos and the peace… loving you in every moment.</p>
                <p>You are not just someone I love… You are my peace, my happiness, my favorite place, and the best thing that has ever happened to me.</p>
                <p>And on this special day… I don’t just celebrate your birthday, I celebrate the day my happiness was born.</p>
                
                <div className="pt-12 text-center not-italic">
                  <p className="font-script text-pink-600 font-bold text-4xl md:text-6xl mb-4">Happy Birthday, my love.</p>
                  <p className="font-serif text-[#8d8165] text-lg">If I had to choose again, in every life, every world, every universe… I would still choose you. Always you.</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}