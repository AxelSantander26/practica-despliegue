(() => {
    const canvas = document.getElementById('home-atmosphere');

    if (!canvas) {
        return;
    }

    const context = canvas.getContext('2d', { alpha: true });
    const hero = canvas.closest('.home-intro');

    if (!context) {
        return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const maxConnectionDistance = 155;
    let width = 0;
    let height = 0;
    let particles = [];
    let animationFrame = 0;
    let lastFrameTime = 0;
    let isInView = true;

    function createParticles() {
        const count = Math.min(42, Math.max(18, Math.round(width / 40)));

        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: .8 + Math.random() * 1.4,
            speedX: (Math.random() - .5) * .42,
            speedY: (Math.random() - .5) * .42
        }));
    }

    function resizeCanvas() {
        const bounds = canvas.getBoundingClientRect();
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);

        width = bounds.width;
        height = bounds.height;
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        createParticles();
        drawFrame(0);
    }

    function drawFrame(step) {
        context.clearRect(0, 0, width, height);

        for (let index = 0; index < particles.length; index += 1) {
            const particle = particles[index];

            particle.x += particle.speedX * step;
            particle.y += particle.speedY * step;

            if (particle.x < -8) particle.x = width + 8;
            if (particle.x > width + 8) particle.x = -8;
            if (particle.y < -8) particle.y = height + 8;
            if (particle.y > height + 8) particle.y = -8;

            for (let otherIndex = index + 1; otherIndex < particles.length; otherIndex += 1) {
                const other = particles[otherIndex];
                const deltaX = particle.x - other.x;
                const deltaY = particle.y - other.y;
                const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

                if (distance < maxConnectionDistance) {
                    const opacity = (1 - distance / maxConnectionDistance) * .24;
                    context.beginPath();
                    context.moveTo(particle.x, particle.y);
                    context.lineTo(other.x, other.y);
                    context.strokeStyle = `rgba(58, 128, 244, ${opacity})`;
                    context.lineWidth = .8;
                    context.stroke();
                }
            }

            context.beginPath();
            context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            context.fillStyle = 'rgba(92, 157, 255, .7)';
            context.fill();
        }
    }

    function animate(timestamp) {
        if (timestamp - lastFrameTime >= 40) {
            const step = Math.min((timestamp - lastFrameTime) / 16.67, 3);
            lastFrameTime = timestamp;
            drawFrame(step);
        }

        animationFrame = window.requestAnimationFrame(animate);
    }

    function stopAnimation() {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
    }

    function syncAnimation() {
        if (reducedMotion || document.hidden || !isInView) {
            stopAnimation();
            return;
        }

        if (!animationFrame) {
            lastFrameTime = 0;
            animationFrame = window.requestAnimationFrame(animate);
        }
    }

    resizeCanvas();
    syncAnimation();

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(resizeCanvas, 120);
    }, { passive: true });

    document.addEventListener('visibilitychange', syncAnimation);

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            isInView = entry.isIntersecting;
            syncAnimation();
        }, { threshold: 0 });

        observer.observe(canvas);
    }

    if (hero && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        let pointerX = 0;
        let pointerY = 0;
        let pointerFrame = 0;

        hero.addEventListener('pointermove', (event) => {
            const bounds = hero.getBoundingClientRect();
            pointerX = event.clientX - bounds.left;
            pointerY = event.clientY - bounds.top;

            if (!pointerFrame) {
                pointerFrame = window.requestAnimationFrame(() => {
                    hero.style.setProperty('--pointer-x', `${pointerX}px`);
                    hero.style.setProperty('--pointer-y', `${pointerY}px`);
                    hero.classList.add('has-pointer');
                    pointerFrame = 0;
                });
            }
        }, { passive: true });

        hero.addEventListener('pointerleave', () => {
            hero.classList.remove('has-pointer');
        });
    }
})();
