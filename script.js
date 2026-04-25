
class CursorSystem4D {
    constructor() {
        // Detect touch device
        this.isTouchDevice = () => {
            return (('ontouchstart' in window) ||
                (navigator.maxTouchPoints > 0) ||
                (navigator.msMaxTouchPoints > 0));
        };

        // Hide cursor on mobile
        if (this.isTouchDevice()) {
            document.body.style.cursor = 'auto';
            return;
        }

        this.mouseX = 0;
        this.mouseY = 0;
        this.targetX = 0;
        this.targetY = 0;
        this.rotation = 0;
        this.scale = 1;
        this.depth = 0;
        this.time = 0;

        this.createCursorElements();
        this.initializeEventListeners();
        this.animate();
    }

    createCursorElements() {
        // Core cursor
        this.cursor = document.querySelector('.cursor') || document.createElement('div');
        this.cursor.className = 'cursor';

        // Trail element
        this.cursorTrail = document.querySelector('.cursor-trail') || document.createElement('div');
        this.cursorTrail.className = 'cursor-trail';

        // Additional 4D layers
        this.layer1 = document.createElement('div');
        this.layer1.style.cssText = `
            position: fixed;
            width: 50px;
            height: 50px;
            border: 2px solid rgba(255, 0, 110, 0.4);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9997;
            transform: translate(-50%, -50%);
            mix-blend-mode: screen;
        `;
        document.body.appendChild(this.layer1);

        this.layer2 = document.createElement('div');
        this.layer2.style.cssText = `
            position: fixed;
            width: 30px;
            height: 30px;
            border: 1px dashed rgba(131, 56, 236, 0.5);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9996;
            transform: translate(-50%, -50%);
            mix-blend-mode: screen;
        `;
        document.body.appendChild(this.layer2);

        this.layer3 = document.createElement('div');
        this.layer3.style.cssText = `
            position: fixed;
            width: 70px;
            height: 70px;
            border: 1px solid rgba(0, 212, 255, 0.2);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9995;
            transform: translate(-50%, -50%);
            mix-blend-mode: screen;
        `;
        document.body.appendChild(this.layer3);
    }

    initializeEventListeners() {
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        // Interactive elements
        const interactiveElements = document.querySelectorAll('a, button, .btn, .project-card, .achievement-card, .stat-card, .skill-category, .timeline-item, .contact-item, .nav-logo');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => this.onHover());
            el.addEventListener('mouseleave', () => this.onHoverEnd());
        });

        document.addEventListener('mousedown', () => {
            this.scale = 1.5;
            this.createParticles(this.mouseX, this.mouseY, 25);
        });

        document.addEventListener('mouseup', () => {
            this.scale = 1;
        });
    }

    animate() {
        this.time += 0.016;

        // Smooth cursor follow
        this.targetX += (this.mouseX - this.targetX) * 0.2;
        this.targetY += (this.mouseY - this.targetY) * 0.2;

        // 4D effects
        this.rotation += 3;
        this.depth = Math.sin(this.time * 2) * 5;

        // Update main cursor
        this.cursor.style.left = this.mouseX + 'px';
        this.cursor.style.top = this.mouseY + 'px';

        // Update trail with orbital motion
        this.cursorTrail.style.left = this.targetX + 'px';
        this.cursorTrail.style.top = this.targetY + 'px';

        // Layer 1 - orbits slower
        const orbitX = this.targetX + Math.cos(this.time * 0.5) * 25;
        const orbitY = this.targetY + Math.sin(this.time * 0.5) * 25;
        this.layer1.style.left = orbitX + 'px';
        this.layer1.style.top = orbitY + 'px';
        this.layer1.style.transform = `translate(-50%, -50%) rotate(${this.rotation}deg) scale(${0.8 + this.depth / 20})`;

        // Layer 2 - counter rotation
        const orbit2X = this.targetX + Math.cos(this.time * -0.7) * 15;
        const orbit2Y = this.targetY + Math.sin(this.time * -0.7) * 15;
        this.layer2.style.left = orbit2X + 'px';
        this.layer2.style.top = orbit2Y + 'px';
        this.layer2.style.transform = `translate(-50%, -50%) rotate(${-this.rotation * 1.5}deg)`;

        // Layer 3 - expansion/contraction
        this.layer3.style.left = this.targetX + 'px';
        this.layer3.style.top = this.targetY + 'px';
        this.layer3.style.transform = `translate(-50%, -50%) scale(${0.6 + Math.abs(this.depth) / 10}) rotate(${this.rotation * 0.3}deg)`;

        // Apply scale
        this.cursor.style.transform = `translate(-50%, -50%) scale(${this.scale})`;
        this.cursorTrail.style.transform = `translate(-50%, -50%) scale(${this.scale * 0.8})`;

        requestAnimationFrame(() => this.animate());
    }

    onHover() {
        this.scale = 1.3;
        this.cursor.classList.add('hover');
        this.cursorTrail.classList.add('hover');
        this.createParticles(this.mouseX, this.mouseY, 15);
    }

    onHoverEnd() {
        this.scale = 1;
        this.cursor.classList.remove('hover');
        this.cursorTrail.classList.remove('hover');
    }

    createParticles(x, y, count) {
        for (let i = 0; i < count; i++) {
            new Particle(x, y);
        }
    }
}

const MAX_PARTICLES = 200;
let particles = [];

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 3;
        this.speedY = (Math.random() - 0.5) * 3 - 1;
        this.opacity = 1;
        this.decay = Math.random() * 0.02 + 0.01;
        this.element = document.createElement('div');
        this.element.style.cssText = `
            position: fixed;
            width: ${this.size}px;
            height: ${this.size}px;
            background: radial-gradient(circle, rgba(0,212,255,0.9), rgba(131,56,236,0.4));
            border-radius: 50%;
            pointer-events: none;
            z-index: 9994;
            box-shadow: 0 0 ${this.size + 2}px rgba(0, 212, 255, 0.7);
            left: ${this.x}px;
            top: ${this.y}px;
        `;
        document.body.appendChild(this.element);
        particles.push(this);

        // Limit particles to prevent memory leaks
        if (particles.length > MAX_PARTICLES) {
            particles[0].remove();
            particles.shift();
        }
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += 0.08; // gravity
        this.opacity -= this.decay;
        this.element.style.opacity = this.opacity;
        this.element.style.left = this.x + 'px';
        this.element.style.top = this.y + 'px';
    }

    isAlive() {
        return this.opacity > 0;
    }

    remove() {
        this.element.remove();
    }
}

function updateParticles() {
    particles = particles.filter(p => {
        if (p.isAlive()) {
            p.update();
            return true;
        } else {
            p.remove();
            return false;
        }
    });
    requestAnimationFrame(updateParticles);
}

updateParticles();

// Initialize 4D cursor
if (!window.isTouchDevice || !window.isTouchDevice()) {
    new CursorSystem4D();
}

// ============================================================
// 2. SMOOTH SCROLLING & NAVIGATION - FIXED
// ============================================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const target = document.querySelector(targetId);

        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Mobile menu toggle with proper null checking
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

// ============================================================
// 3. ACTIVE NAVIGATION LINK ON SCROLL - FIXED
// ============================================================

const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-menu a');

window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - sectionHeight / 3) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if (href && href.slice(1) === current) {
            link.classList.add('active');
        }
    });
});

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate');
        }
    });
}, observerOptions);

document.querySelectorAll('section, .project-card, .achievement-card, .stat-card, .skill-category, .timeline-item, .contact-item').forEach(el => {
    observer.observe(el);
});


const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const progressBars = entry.target.querySelectorAll('.progress');
            progressBars.forEach(bar => {
                // Get width from data attribute or style attribute safely
                let width = bar.getAttribute('data-width');

                if (!width) {
                    const styleAttr = bar.getAttribute('style');
                    if (styleAttr && styleAttr.includes('width:')) {
                        const match = styleAttr.match(/width:\s*([^;]+)/);
                        width = match ? match[1] : '0%';
                    } else {
                        width = '0%';
                    }
                }

                bar.style.width = width;
            });
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.skill-category').forEach(category => {
    progressObserver.observe(category);
});


const heroSubtitle = document.querySelector('.hero-subtitle');
if (heroSubtitle) {
    const text = heroSubtitle.textContent;
    heroSubtitle.textContent = '';

    let i = 0;
    const typeWriter = () => {
        if (i < text.length) {
            heroSubtitle.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 50);
        }
    };

    window.addEventListener('load', () => {
        setTimeout(typeWriter, 500);
    });
}

const heroSection = document.querySelector('.hero');
if (heroSection) {
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        // Only apply if not on mobile
        if (window.innerWidth > 768) {
            heroSection.style.backgroundPosition = '0 ' + scrolled * 0.3 + 'px';
        }
    });
}

let tiltTimeout;

document.querySelectorAll('.project-card, .achievement-card, .skill-category').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        if (tiltTimeout) return; // Throttle

        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 12;
        const rotateY = (centerX - x) / 12;

        card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;

        tiltTimeout = setTimeout(() => {
            tiltTimeout = null;
        }, 16);
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1200px) rotateX(0) rotateY(0) scale(1)';
    });
});

window.addEventListener('scroll', () => {
    const scrollPercentage = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    document.documentElement.style.setProperty('--scroll-percentage', scrollPercentage + '%');
});


const projectModal = document.getElementById('projectModal');
if (projectModal) {
    const closeBtn = projectModal.querySelector('.close');

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            projectModal.style.display = 'none';
        });
    }

    window.addEventListener('click', (event) => {
        if (event.target === projectModal) {
            projectModal.style.display = 'none';
        }
    });
}


const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(contactForm);
        console.log('Form submitted:', Object.fromEntries(formData));

        // Reset form
        contactForm.reset();

        // Show success message
        alert('Thank you for your message! I will get back to you soon.');
    });
}

let lastParticleTime = 0;
document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastParticleTime > 30) {
        if (Math.random() > 0.7) {
            new Particle(
                e.clientX + Math.random() * 15 - 7.5,
                e.clientY + Math.random() * 15 - 7.5
            );
        }
        lastParticleTime = now;
    }
});

window.addEventListener('load', () => {
    document.body.classList.add('loaded');

    // Stagger animation for hero content
    const heroElements = document.querySelectorAll('.hero-content > *');
    heroElements.forEach((el, index) => {
        el.style.animation = `fadeInUp 0.8s ease-out ${index * 0.1}s both`;
    });
});

document.addEventListener('DOMContentLoaded', () => {
    // Ensure cursor trail particles don't accumulate
    setInterval(() => {
        if (particles.length > MAX_PARTICLES) {
            const toRemove = particles.length - MAX_PARTICLES;
            for (let i = 0; i < toRemove; i++) {
                if (particles[i]) {
                    particles[i].remove();
                }
            }
            particles = particles.slice(toRemove);
        }
    }, 1000);
});

window.isTouchDevice = function () {
    return (('ontouchstart' in window) ||
        (navigator.maxTouchPoints > 0) ||
        (navigator.msMaxTouchPoints > 0));
};

card.style.transform = `rotateY(${rotateY}deg) rotateX(${rotateX}deg) translateY(-10px)`;


card.addEventListener('mouseleave', () => {
    card.style.transform = '';
});


// Particle background effect
const createParticles = () => {
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles';
    document.body.appendChild(particlesContainer);

    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particlesContainer.appendChild(particle);
    }
};

// Add particle styles
const particleStyle = document.createElement('style');
particleStyle.textContent = `
    .particles {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
    }

    .particle {
        position: absolute;
        width: 4px;
        height: 4px;
        background: rgba(70, 130, 180, 0.3);
        border-radius: 50%;
        animation: float linear infinite;
    }

    @keyframes float {
        0% {
            transform: translateY(100vh) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        100% {
            transform: translateY(-100vh) rotate(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(particleStyle);

window.addEventListener('load', createParticles);

const modal = document.getElementById('projectModal');
const closeBtn = document.getElementsByClassName('close')[0];

document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => {
        const title = card.querySelector('h3').textContent;
        const description = card.querySelector('.project-description').textContent;
        const tech = card.querySelector('.tech-stack').textContent;
        const github = card.querySelector('.project-link[href*="github"]')?.href || '#';
        const demo = card.querySelector('.project-link[href*="demo"]')?.href || '#';

        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalDescription').textContent = description;
        document.getElementById('modalTech').textContent = tech;
        document.getElementById('modalGithub').href = github;
        document.getElementById('modalDemo').href = demo;

        modal.style.display = 'block';
    });
});

closeBtn.onclick = () => {
    modal.style.display = 'none';
};

window.onclick = (event) => {
    if (event.target == modal) {
        modal.style.display = 'none';
    }
};
document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;

    // Simple form validation
    if (name && email && message) {
        alert('Thank you for your message! I will get back to you soon.');
        document.getElementById('contactForm').reset();
    } else {
        alert('Please fill in all fields.');
    }
});