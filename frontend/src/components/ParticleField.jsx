import { useEffect, useRef } from 'react';
import './ParticleField.css';

export default function ParticleField({ isAttack }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: null, y: null });
  const attackRef = useRef(isAttack);

  useEffect(() => {
    attackRef.current = isAttack;
  }, [isAttack]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationId;
    let particles = [];

    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: null, y: null };
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.baseSize = Math.random() * 2 + 0.5;
        this.size = this.baseSize;
        
        // Flow left to right for Alice -> Bob
        this.speedX = Math.random() * 1.5 + 0.5;
        this.speedY = (Math.random() - 0.5) * 0.4;
        
        this.opacity = Math.random() * 0.5 + 0.1;
        this.hue = Math.random() > 0.5 ? 187 : 270; // cyan or purple
        this.angle = Math.random() * Math.PI * 2;
        this.spinSpeed = (Math.random() - 0.5) * 0.05;
      }

      update(isAttackNow) {
        // Chaos mode
        const multiplier = isAttackNow ? 3.5 : 1;
        
        this.x += this.speedX * multiplier;
        this.y += this.speedY * multiplier + (isAttackNow ? (Math.random() - 0.5) * 2 : 0);
        this.angle += this.spinSpeed * multiplier;

        // Wrap around left-to-right
        if (this.x > canvas.width) {
          this.x = 0;
          this.y = Math.random() * canvas.height;
        }
        if (this.x < 0) this.x = canvas.width;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;

        if (mouseRef.current.x != null && mouseRef.current.y != null) {
          const dx = mouseRef.current.x - this.x;
          const dy = mouseRef.current.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxInteractionDist = isAttackNow ? 300 : 200;

          if (dist < maxInteractionDist) {
            const force = (maxInteractionDist - dist) / maxInteractionDist;
            this.x -= (dx / dist) * force * (isAttackNow ? 4 : 1.5);
            this.y -= (dy / dist) * force * (isAttackNow ? 4 : 1.5);
            this.size = this.baseSize + (force * (isAttackNow ? 6 : 3));
          } else {
            this.size = this.baseSize;
          }
        } else {
            this.size = this.baseSize;
        }
      }

      draw(isAttackNow) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        const currentHue = isAttackNow ? 350 : this.hue;

        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${currentHue}, 100%, 70%, ${this.opacity})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, this.size * 4, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${currentHue}, 100%, 70%, ${this.opacity * 0.2})`;
        ctx.fill();

        if (this.size > this.baseSize * 1.5) {
            ctx.beginPath();
            ctx.arc(0, 0, this.size * 6, 0, Math.PI * 2);
            ctx.strokeStyle = `hsla(${currentHue}, 100%, 70%, ${this.opacity * 0.5})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        ctx.restore();
      }
    }

    const count = Math.min(Math.floor((canvas.width * canvas.height) / 10000), 120);
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }

    const animate = () => {
      const isAttackNow = attackRef.current;
      
      // Trail effect
      ctx.fillStyle = isAttackNow ? 'rgba(30, 0, 10, 0.4)' : 'rgba(6, 6, 14, 0.3)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.update(isAttackNow);
        p.draw(isAttackNow);
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = isAttackNow ? 180 : 120;

          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.15;
            const hue = isAttackNow ? 350 : particles[i].hue;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            
            // Jitter lines slightly on attack
            if (isAttackNow) {
              ctx.lineTo(particles[j].x + (Math.random() - 0.5)*5, particles[j].y + (Math.random() - 0.5)*5);
            } else {
              ctx.lineTo(particles[j].x, particles[j].y);
            }
            
            ctx.strokeStyle = `hsla(${hue}, 100%, 70%, ${opacity})`;
            ctx.lineWidth = isAttackNow ? 1.5 : 1;
            ctx.stroke();
          }
        }

        if (mouseRef.current.x != null && mouseRef.current.y != null) {
          const dx = particles[i].x - mouseRef.current.x;
          const dy = particles[i].y - mouseRef.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            const opacity = (1 - dist / 150) * 0.3;
            const hue = isAttackNow ? 350 : particles[i].hue;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouseRef.current.x, mouseRef.current.y);
            ctx.strokeStyle = `hsla(${hue}, 100%, 70%, ${opacity})`;
            ctx.lineWidth = isAttackNow ? 2.5 : 1.5;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-field" style={{ zIndex: 0 }} />;
}
