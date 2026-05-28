class ParticleSystem {
    constructor(container, config) {
        this.container = container;
        this.config = config;
        this.particles = [];
    }

    init() {
        for (let i = 0; i < this.config.count; i++) {
            this.createParticle();
        }
        this.animate();
    }

    createParticle() {
        const particle = document.createElement('div');
        const size = Math.random() * 6 + 2;
        const color = this.config.colors[Math.floor(Math.random() * this.config.colors.length)];

        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: 50%;
            opacity: ${Math.random() * 0.3 + 0.1};
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            pointer-events: none;
            transition: transform 10s linear, opacity 5s ease;
        `;

        this.container.appendChild(particle);
        this.particles.push({
            element: particle,
            xSpeed: (Math.random() - 0.5) * 0.5,
            ySpeed: -Math.random() * 0.3 - 0.1,
            x: Math.random() * 100,
            y: Math.random() * 100
        });
    }

    animate() {
        this.particles.forEach(p => {
            p.x += p.xSpeed;
            p.y += p.ySpeed;

            if (p.y < -10) {
                p.y = 110;
                p.x = Math.random() * 100;
            }
            if (p.x < -5) p.x = 105;
            if (p.x > 105) p.x = -5;

            p.element.style.left = p.x + '%';
            p.element.style.top = p.y + '%';
        });

        requestAnimationFrame(() => this.animate());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('particles');
    if (container) {
        const system = new ParticleSystem(container, MArConfig.particles);
        system.init();
    }
});
