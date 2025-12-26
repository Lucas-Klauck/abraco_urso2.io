// Sistema de Partículas - Partículas orbitantes suaves (adaptado para cenas)
class ParticleSystem {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.particles = [];
        this.centerX = canvas.width / 2;
        this.centerY = canvas.height / 2;
        this.particleCount = 30;
        this.particleColor = 'rgba(255, 220, 240, ';
        
        this.initParticles();
    }
    
    updateScene(scene) {
        this.particleColor = scene.particleColor;
        this.particleCount = scene.particleCount;
        
        // Ajusta número de partículas se necessário
        if (this.particles.length !== this.particleCount) {
            this.particles = [];
            this.initParticles();
        }
    }
    
    initParticles() {
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                angle: (Math.PI * 2 / this.particleCount) * i,
                radius: 80 + Math.random() * 40,
                speed: 0.001 + Math.random() * 0.002,
                size: 1 + Math.random() * 2,
                opacity: 0.3 + Math.random() * 0.4,
                pulsePhase: Math.random() * Math.PI * 2
            });
        }
    }
    
    update(intensity = 1) {
        this.particles.forEach(particle => {
            particle.angle += particle.speed;
            particle.pulsePhase += 0.015; // Mais lento e suave
            
            // Pulsação suave do raio
            const pulseFactor = 1 + Math.sin(particle.pulsePhase) * 0.08; // Mais suave
            particle.currentRadius = particle.radius * pulseFactor * intensity;
        });
    }
    
    draw() {
        this.particles.forEach(particle => {
            const x = this.centerX + Math.cos(particle.angle) * particle.currentRadius;
            const y = this.centerY + Math.sin(particle.angle) * particle.currentRadius;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, particle.size, 0, Math.PI * 2);
            this.ctx.fillStyle = this.particleColor + particle.opacity + ')';
            this.ctx.fill();
            
            // Brilho suave
            this.ctx.beginPath();
            this.ctx.arc(x, y, particle.size * 2, 0, Math.PI * 2);
            this.ctx.fillStyle = this.particleColor + (particle.opacity * 0.3) + ')';
            this.ctx.fill();
        });
    }
}

// Gerenciador de Cenas - Controla as 4 cenas emocionais finais
class SceneController {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.currentScene = 0;
        this.transitionProgress = 0;
        this.isTransitioning = false;
        this.autoAdvanceTimer = 0;
        this.sceneDuration = 10000; // 10 segundos por cena (cena 3 tem 12s)
        
        // Definição das 4 cenas emocionais finais
        this.scenes = [
            {
                name: "Chegada",
                text: "Vem cá.",
                bgColors: ['rgba(30, 15, 40, 1)', 'rgba(60, 30, 70, 1)', 'rgba(90, 50, 100, 1)'],
                particleColor: 'rgba(240, 210, 230, ',
                coreColor: 'rgba(240, 210, 230, ',
                hugSpeed: 0.002,
                particleCount: 15,
                pulseIntensity: 0.05,
                brightness: 0.7
            },
            {
                name: "Aproximação",
                text: "Eu gosto quando você chega perto.",
                bgColors: ['rgba(50, 25, 65, 1)', 'rgba(80, 45, 90, 1)', 'rgba(110, 65, 120, 1)'],
                particleColor: 'rgba(245, 200, 225, ',
                coreColor: 'rgba(245, 200, 225, ',
                hugSpeed: 0.003,
                particleCount: 20,
                pulseIntensity: 0.07,
                brightness: 0.8
            },
            {
                name: "Abraço de Urso",
                text: "",
                bgColors: ['rgba(70, 35, 85, 1)', 'rgba(100, 55, 110, 1)', 'rgba(130, 75, 140, 1)'],
                particleColor: 'rgba(250, 190, 220, ',
                coreColor: 'rgba(250, 190, 220, ',
                hugSpeed: 0.004,
                particleCount: 25,
                pulseIntensity: 0.12,
                brightness: 0.9,
                allowClick: true
            },
            {
                name: "Permanecer",
                text: "Se eu pudesse, te abraçava agora.",
                bgColors: ['rgba(90, 50, 105, 1)', 'rgba(120, 70, 130, 1)', 'rgba(150, 90, 160, 1)'],
                particleColor: 'rgba(255, 180, 215, ',
                coreColor: 'rgba(255, 180, 215, ',
                hugSpeed: 0.005,
                particleCount: 30,
                pulseIntensity: 0.08,
                brightness: 1.0,
                infinite: true
            }
        ];
        
        this.currentText = "";
        this.targetText = "";
        this.textOpacity = 0;
        this.targetTextOpacity = 0;
    }
    
    update(deltaTime) {
        // Auto avanço (exceto na última cena)
        if (this.currentScene < this.scenes.length - 1) {
            this.autoAdvanceTimer += deltaTime;
            const sceneDuration = this.currentScene === 2 ? 12000 : 10000; // Cena 3 mais longa
            if (this.autoAdvanceTimer >= sceneDuration) {
                this.nextScene();
            }
        }
        
        // Transição suave entre cenas
        if (this.isTransitioning) {
            this.transitionProgress += 0.015; // Mais lento para mais suavidade
            if (this.transitionProgress >= 1) {
                this.transitionProgress = 1;
                this.isTransitioning = false;
                this.currentText = this.targetText;
                this.textOpacity = this.targetTextOpacity;
            }
        }
        
        // Fade suave do texto
        if (this.textOpacity < this.targetTextOpacity) {
            this.textOpacity += 0.015;
            if (this.textOpacity > this.targetTextOpacity) this.textOpacity = this.targetTextOpacity;
        } else if (this.textOpacity > this.targetTextOpacity) {
            this.textOpacity -= 0.015;
            if (this.textOpacity < this.targetTextOpacity) this.textOpacity = this.targetTextOpacity;
        }
    }
    
    nextScene() {
        if (this.currentScene < this.scenes.length - 1) {
            this.isTransitioning = true;
            this.transitionProgress = 0;
            this.currentScene++;
            this.targetText = this.scenes[this.currentScene].text;
            this.targetTextOpacity = 1;
            this.autoAdvanceTimer = 0;
            
            // Reset da animação do abraço
            return true; // Indica que precisa resetar
        }
        return false;
    }
    
    getCurrentScene() {
        return this.scenes[this.currentScene];
    }
    
    drawText() {
        if (this.textOpacity > 0.01) {
            this.ctx.save();
            this.ctx.font = '28px Georgia, serif';
            this.ctx.fillStyle = `rgba(255, 255, 255, ${this.textOpacity * 0.9})`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.shadowColor = 'rgba(255, 200, 220, 0.5)';
            this.ctx.shadowBlur = 15;
            
            this.ctx.fillText(this.currentText, this.canvas.width / 2, this.canvas.height / 2 + 150);
            this.ctx.restore();
        }
    }
    
    drawTransition() {
        if (this.isTransitioning) {
            const opacity = this.transitionProgress * 0.6; // Mais suave
            this.ctx.fillStyle = `rgba(20, 10, 30, ${opacity})`;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
    
    // Sistema de frases para a cena 3 (Abraço de Urso)
    showRandomPhrase() {
        const currentScene = this.getCurrentScene();
        if (!currentScene.allowClick) return;
        
        const phrases = [
            "Aqui eu fico.",
            "Esse abraço é o meu lugar.",
            "Com você, eu me encaixo.",
            "Eu te apertaria agora."
        ];
        
        const randomIndex = Math.floor(Math.random() * phrases.length);
        this.targetText = phrases[randomIndex];
        this.targetTextOpacity = 1;
        
        // Auto fade após 4 segundos
        setTimeout(() => {
            this.targetTextOpacity = 0;
        }, 4000);
    }
}

// Gerenciador de Texto - Frases românticas (mantido para compatibilidade)
class TextManager {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.phrases = [
            "Aqui eu fico.",
            "Com você, eu me sinto em casa.",
            "Esse abraço é o meu lugar.",
            "Se encaixa direitinho.",
            "Eu te apertaria agora."
        ];
        this.currentText = "";
        this.targetText = "";
        this.opacity = 0;
        this.targetOpacity = 0;
        this.fadeSpeed = 0.02;
        this.interactionCount = 0;
        this.finalText = "Se eu pudesse, te abraçava agora.";
        this.showingFinal = false;
        this.enabled = false; // Desabilitado em modo cenas
    }
    
    showRandomPhrase() {
        if (!this.enabled || this.showingFinal) return;
        
        this.interactionCount++;
        
        if (this.interactionCount >= 5) {
            this.targetText = this.finalText;
            this.targetOpacity = 1;
            this.showingFinal = true;
        } else {
            const randomIndex = Math.floor(Math.random() * this.phrases.length);
            this.targetText = this.phrases[randomIndex];
            this.targetOpacity = 1;
        }
    }
    
    update() {
        if (!this.enabled) return;
        
        // Fade in/out suave
        if (this.opacity < this.targetOpacity) {
            this.opacity += this.fadeSpeed;
            if (this.opacity > this.targetOpacity) this.opacity = this.targetOpacity;
        } else if (this.opacity > this.targetOpacity) {
            this.opacity -= this.fadeSpeed;
            if (this.opacity < this.targetOpacity) this.opacity = this.targetOpacity;
        }
        
        // Atualiza texto atual
        if (this.targetOpacity === 0 && this.opacity < 0.1) {
            this.currentText = "";
        } else if (this.targetText !== this.currentText && this.opacity < 0.1) {
            this.currentText = this.targetText;
        }
        
        // Auto fade out após 3 segundos
        if (this.opacity > 0.9 && this.targetOpacity === 1) {
            setTimeout(() => {
                this.targetOpacity = 0;
            }, 3000);
        }
    }
    
    draw() {
        if (!this.enabled) return;
        
        if (this.opacity > 0.01) {
            this.ctx.save();
            this.ctx.font = '24px Georgia, serif';
            this.ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity * 0.9})`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.shadowColor = 'rgba(255, 200, 220, 0.5)';
            this.ctx.shadowBlur = 10;
            
            this.ctx.fillText(this.currentText, this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.restore();
        }
    }
}

// Animação Principal - Abraço de Urso (adaptado para múltiplas cenas)
class BearHugAnimation {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.centerX = canvas.width / 2;
        this.centerY = canvas.height / 2;
        
        // Núcleos de luz
        this.resetCores();
        
        // Animação
        this.time = 0;
        this.hugProgress = 0;
        this.isHugging = false;
        this.pulsePhase = 0;
        this.mouseIntensity = 1;
        
        // Gradiente de fundo
        this.createBackgroundGradient();
    }
    
    resetCores() {
        this.core1 = {
            x: this.centerX - 100,
            y: this.centerY,
            targetX: this.centerX,
            size: 40,
            glow: 0
        };
        
        this.core2 = {
            x: this.centerX + 100,
            y: this.centerY,
            targetX: this.centerX,
            size: 40,
            glow: 0
        };
        
        this.hugProgress = 0;
        this.isHugging = false;
    }
    
    updateScene(scene) {
        // Atualiza cores da cena
        this.createBackgroundGradient(scene.bgColors);
        return scene.hugSpeed;
    }
    
    createBackgroundGradient(colors = null) {
        if (!colors) {
            colors = ['rgba(80, 40, 80, 1)', 'rgba(100, 60, 100, 1)', 'rgba(120, 80, 120, 1)', 'rgba(40, 20, 60, 1)'];
        }
        
        this.bgGradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, Math.max(this.canvas.width, this.canvas.height)
        );
        
        colors.forEach((color, index) => {
            this.bgGradient.addColorStop(index / (colors.length - 1), color);
        });
    }
    
    update(mouseX, mouseY, hugSpeed = 0.005, pulseIntensity = 0.1, brightness = 1.0) {
        this.time += 0.01;
        this.pulsePhase += 0.015; // Mais lento
        
        // Distância do mouse para intensidade (mais sutil)
        const mouseDistance = Math.sqrt(
            Math.pow(mouseX - this.centerX, 2) + 
            Math.pow(mouseY - this.centerY, 2)
        );
        this.mouseIntensity = 1 + (1 - Math.min(mouseDistance / 250, 1)) * 0.3 * brightness;
        
        // Progresso do abraço
        if (!this.isHugging && this.hugProgress < 1) {
            this.hugProgress += hugSpeed;
            if (this.hugProgress >= 1) {
                this.hugProgress = 1;
                this.isHugging = true;
            }
        }
        
        // Movimento suave dos núcleos
        this.core1.x = this.core1.x + (this.core1.targetX - this.core1.x) * 0.015;
        this.core2.x = this.core2.x + (this.core2.targetX - this.core2.x) * 0.015;
        
        // Pulsação quando abraçando (respiração)
        if (this.isHugging) {
            const pulseFactor = 1 + Math.sin(this.pulsePhase) * pulseIntensity;
            this.core1.size = 40 * pulseFactor * this.mouseIntensity;
            this.core2.size = 40 * pulseFactor * this.mouseIntensity;
        }
    }
    
    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    
    draw(coreColor = 'rgba(255, 220, 240, ') {
        // Fundo
        this.ctx.fillStyle = this.bgGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Núcleos de luz
        this.drawGlowingCore(this.core1.x, this.core1.y, this.core1.size, coreColor);
        this.drawGlowingCore(this.core2.x, this.core2.y, this.core2.size, coreColor);
        
        // Quando abraçando, cria um único núcleo unificado
        if (this.isHugging) {
            const unifiedSize = (this.core1.size + this.core2.size) * 0.7;
            this.drawGlowingCore(this.centerX, this.centerY, unifiedSize, coreColor, 0.8);
        }
    }
    
    drawGlowingCore(x, y, size, colorBase = 'rgba(255, 220, 240, ', opacity = 1) {
        // Núcleo principal
        const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, size * 2);
        gradient.addColorStop(0, colorBase + opacity + ')');
        gradient.addColorStop(0.3, colorBase + (opacity * 0.8) + ')');
        gradient.addColorStop(0.6, colorBase + (opacity * 0.5) + ')');
        gradient.addColorStop(1, 'rgba(150, 100, 150, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x - size * 2, y - size * 2, size * 4, size * 4);
        
        // Centro brilhante
        this.ctx.beginPath();
        this.ctx.arc(x, y, size * 0.3, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 0.9})`;
        this.ctx.fill();
    }
}

// Controlador Principal - Experiência com Múltiplas Cenas
class BearHugExperience {
    constructor() {
        this.canvas = document.getElementById('bearHugCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.setupCanvas();
        this.setupComponents();
        this.setupEventListeners();
        
        this.mouseX = this.canvas.width / 2;
        this.mouseY = this.canvas.height / 2;
        this.lastTime = performance.now();
        
        // Inicia primeira cena
        this.sceneController.targetText = this.sceneController.getCurrentScene().text;
        this.sceneController.targetTextOpacity = 1;
        
        this.animate();
    }
    
    setupCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    setupComponents() {
        this.sceneController = new SceneController(this.canvas, this.ctx);
        this.bearHug = new BearHugAnimation(this.canvas, this.ctx);
        this.particles = new ParticleSystem(this.canvas, this.ctx);
        this.textManager = new TextManager(this.canvas, this.ctx);
    }
    
    setupEventListeners() {
        // Mouse move
        this.canvas.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
        
        // Click - apenas para frases na cena 3
        this.canvas.addEventListener('click', () => {
            this.sceneController.showRandomPhrase();
        });
        
        // Resize
        window.addEventListener('resize', () => {
            this.setupCanvas();
            this.setupComponents();
        });
    }
    
    animate() {
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Update
        this.sceneController.update(deltaTime);
        const currentScene = this.sceneController.getCurrentScene();
        
        // Atualiza componentes da cena
        this.particles.updateScene(currentScene);
        const hugSpeed = this.bearHug.updateScene(currentScene);
        
        this.bearHug.update(
            this.mouseX, 
            this.mouseY, 
            hugSpeed,
            currentScene.pulseIntensity,
            currentScene.brightness
        );
        this.particles.update(this.bearHug.mouseIntensity);
        this.textManager.update();
        
        // Draw
        this.bearHug.draw(currentScene.coreColor);
        this.particles.draw();
        this.sceneController.drawText();
        this.sceneController.drawTransition();
        this.textManager.draw();
        
        requestAnimationFrame(() => this.animate());
    }
}

// Inicia a experiência quando a página carregar
window.addEventListener('DOMContentLoaded', () => {
    new BearHugExperience();
});