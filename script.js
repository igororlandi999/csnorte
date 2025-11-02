// Aguarda o DOM carregar
document.addEventListener('DOMContentLoaded', function() {
    
    // Inicializar todas as funcionalidades
    initAirParticles();
    initSmoothScroll();
    initMobileMenu();
    initQuiz();
    initScrollAnimations();
    initHeaderScroll();
    
});

// Sistema de partículas de ar
function initAirParticles() {
    const canvas = document.getElementById('air-particles');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Ajustar tamanho do canvas
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Classe para partículas
    class Particle {
        constructor() {
            this.reset();
        }
        
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = Math.random() * 0.5 + 0.1;
            this.opacity = Math.random() * 0.3 + 0.1;
            this.fadeSpeed = Math.random() * 0.005 + 0.002;
        }
        
        update() {
            this.x += this.speedX;
            this.y -= this.speedY;
            
            // Efeito de ondulação
            this.x += Math.sin(this.y * 0.01) * 0.3;
            
            // Fade in/out
            this.opacity += this.fadeSpeed;
            if (this.opacity > 0.4 || this.opacity < 0.1) {
                this.fadeSpeed = -this.fadeSpeed;
            }
            
            // Resetar quando sair da tela
            if (this.y < -10 || this.x < -10 || this.x > canvas.width + 10) {
                this.reset();
                this.y = canvas.height + 10;
            }
        }
        
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = '#52B5E8';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    
    // Criar partículas
    const particles = [];
    const particleCount = window.innerWidth < 768 ? 30 : 50;
    
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    // Loop de animação
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// Scroll suave para links internos
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetSection.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Menu mobile
function initMobileMenu() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (!toggle || !navLinks) return;
    
    // Criar overlay
    const overlay = document.createElement('div');
    overlay.className = 'mobile-menu-overlay';
    document.body.appendChild(overlay);
    
    toggle.addEventListener('click', function() {
        const isOpen = navLinks.classList.contains('active');
        
        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });
    
    overlay.addEventListener('click', closeMenu);
    
    // Fechar menu ao clicar em um link
    const links = navLinks.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('click', closeMenu);
    });
    
    function openMenu() {
        navLinks.classList.add('active');
        overlay.classList.add('active');
        toggle.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Animar hamburger para X
        const spans = toggle.querySelectorAll('span');
        spans[0].style.transform = 'rotate(45deg) translateY(8px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translateY(-8px)';
    }
    
    function closeMenu() {
        navLinks.classList.remove('active');
        overlay.classList.remove('active');
        toggle.classList.remove('active');
        document.body.style.overflow = '';
        
        // Animar X para hamburger
        const spans = toggle.querySelectorAll('span');
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
    }
    
    // Adicionar estilos para menu mobile
    const style = document.createElement('style');
    style.textContent = `
        .mobile-menu-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            z-index: 998;
            opacity: 0;
            visibility: hidden;
            transition: all 0.3s ease;
        }
        
        .mobile-menu-overlay.active {
            opacity: 1;
            visibility: visible;
        }
        
        @media (max-width: 768px) {
            .nav-links {
                position: fixed;
                top: 70px;
                right: -100%;
                width: 80%;
                max-width: 300px;
                height: calc(100% - 70px);
                background: white;
                flex-direction: column;
                padding: 2rem;
                gap: 1.5rem;
                transition: right 0.3s ease;
                z-index: 999;
                box-shadow: -5px 0 20px rgba(0, 0, 0, 0.1);
                align-items: flex-start;
            }
            
            .nav-links.active {
                right: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Sistema de Quiz Interativo
function initQuiz() {
    const questions = document.querySelectorAll('.question');
    const progressFill = document.querySelector('.progress-fill');
    const currentQuestionSpan = document.querySelector('#current-question');
    const quizResult = document.querySelector('.quiz-result');
    const resultTitle = document.querySelector('#result-title');
    const resultMessage = document.querySelector('#result-message');
    
    if (!questions.length) return;
    
    let currentQuestion = 0;
    let totalPoints = 0;
    
    // Adicionar listeners aos botões
    questions.forEach(question => {
        const options = question.querySelectorAll('.quiz-option');
        
        options.forEach(option => {
            option.addEventListener('click', function() {
                // Adicionar pontos
                totalPoints += parseInt(this.dataset.points);
                
                // Animar botão selecionado
                this.style.background = 'linear-gradient(135deg, #52B5E8, #1B4F72)';
                this.style.color = 'white';
                this.style.transform = 'scale(0.95)';
                
                setTimeout(() => {
                    // Próxima pergunta
                    if (currentQuestion < questions.length - 1) {
                        showNextQuestion();
                    } else {
                        showResult();
                    }
                }, 300);
            });
        });
    });
    
    function showNextQuestion() {
        // Esconder pergunta atual
        questions[currentQuestion].classList.remove('active');
        
        // Mostrar próxima pergunta
        currentQuestion++;
        questions[currentQuestion].classList.add('active');
        
        // Atualizar progresso
        const progress = ((currentQuestion + 1) / questions.length) * 100;
        progressFill.style.width = progress + '%';
        currentQuestionSpan.textContent = currentQuestion + 1;
    }
    
    function showResult() {
        // Esconder pergunta atual
        questions[currentQuestion].classList.remove('active');
        
        // Esconder container de perguntas
        document.querySelector('.quiz-content').style.display = 'none';
        
        // Preparar resultado
        if (totalPoints >= 2) {
            resultTitle.textContent = 'Atenção! Seu ar precisa de cuidados';
            resultMessage.textContent = 'Baseado em suas respostas, identificamos que seu ar-condicionado está precisando de uma limpeza profissional urgente. A CS Norte pode ajudar você a respirar melhor e economizar energia.';
            
            // Adicionar ícone de alerta
            quizResult.querySelector('.result-icon').innerHTML = `
                <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
                    <path d="M12 2L2 22h20L12 2zm0 6l6.53 11H5.47L12 8zm-1 8v2h2v-2h-2zm0-6v4h2v-4h-2z"/>
                </svg>
            `;
        } else if (totalPoints === 1) {
            resultTitle.textContent = 'Seu ar pode estar precisando de manutenção';
            resultMessage.textContent = 'É importante fazer uma verificação preventiva para garantir o melhor desempenho do seu equipamento. A CS Norte oferece diagnóstico gratuito!';
            
            // Adicionar ícone de info
            quizResult.querySelector('.result-icon').innerHTML = `
                <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                </svg>
            `;
        } else {
            resultTitle.textContent = 'Parabéns! Seu ar está em dia';
            resultMessage.textContent = 'Seu ar-condicionado parece estar funcionando bem! Continue com a manutenção preventiva para garantir sempre o melhor desempenho.';
            
            // Adicionar ícone de check
            quizResult.querySelector('.result-icon').innerHTML = `
                <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                </svg>
            `;
        }
        
        // Mostrar resultado com animação
        quizResult.classList.add('show');
        
        // Atualizar barra de progresso para 100%
        progressFill.style.width = '100%';
        
        // Adicionar botão de reiniciar
        setTimeout(() => {
            const restartBtn = document.createElement('button');
            restartBtn.textContent = 'Fazer o teste novamente';
            restartBtn.className = 'quiz-option';
            restartBtn.style.marginTop = '1rem';
            restartBtn.onclick = () => location.reload();
            quizResult.appendChild(restartBtn);
        }, 500);
    }
}

// Animações ao scroll
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Animar números estatísticos
                if (entry.target.classList.contains('stat-number')) {
                    animateNumber(entry.target);
                }
            }
        });
    }, observerOptions);
    
    // Observar elementos
    const animatedElements = document.querySelectorAll(
        '.service-card, .feature-item, .testimonial-card, .stat'
    );
    
    animatedElements.forEach(element => {
        element.classList.add('scroll-animate');
        observer.observe(element);
    });
    
    // Adicionar estilos de animação
    const style = document.createElement('style');
    style.textContent = `
        .scroll-animate {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }
        
        .scroll-animate.visible {
            opacity: 1;
            transform: translateY(0);
        }
        
        .service-card.visible {
            animation: fadeInUp 0.6s ease forwards;
        }
        
        .feature-item.visible {
            animation: slideInLeft 0.6s ease forwards;
        }
        
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @keyframes slideInLeft {
            from {
                opacity: 0;
                transform: translateX(-30px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
    `;
    document.head.appendChild(style);
}

// Animar números
function animateNumber(element) {
    const text = element.textContent;
    const number = parseInt(text.replace(/\D/g, ''));
    
    if (isNaN(number)) return;
    
    const duration = 2000;
    const start = 0;
    const increment = number / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= number) {
            current = number;
            clearInterval(timer);
        }
        
        if (text.includes('%')) {
            element.textContent = Math.floor(current) + '%';
        } else if (text.includes('h')) {
            element.textContent = Math.floor(current) + 'h';
        } else if (text.includes('★')) {
            element.textContent = '5★';
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// Header ao scroll
function initHeaderScroll() {
    const header = document.querySelector('.header');
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = '0 1px 0 rgba(0, 0, 0, 0.05)';
        }
        
        // Esconder/mostrar header ao scroll
        if (currentScroll > lastScroll && currentScroll > 500) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }
        
        lastScroll = currentScroll;
    });
}

// Mensagem de sucesso customizada
function showSuccessMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
        </svg>
        <span>${message}</span>
    `;
    
    // Estilos
    const style = document.createElement('style');
    style.textContent = `
        .success-message {
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #52B5E8, #1B4F72);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            animation: slideInRight 0.5s ease;
        }
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(messageDiv);
    
    // Remover após 5 segundos
    setTimeout(() => {
        messageDiv.style.animation = 'slideOutRight 0.5s ease';
        setTimeout(() => {
            messageDiv.remove();
        }, 500);
    }, 5000);
}

// Adicionar efeito de hover nos cards
document.addEventListener('mousemove', (e) => {
    const cards = document.querySelectorAll('.service-card, .testimonial-card');
    
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
        }
    });
});

// Reset do efeito quando o mouse sair
document.addEventListener('mouseleave', (e) => {
    if (!e.target.matches('.service-card, .testimonial-card')) return;
    e.target.style.transform = '';
});

// Verificar desempenho e desativar animações pesadas em dispositivos móveis
function checkPerformance() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
        // Reduzir número de partículas
        const canvas = document.getElementById('air-particles');
        if (canvas) {
            canvas.style.opacity = '0.3';
        }
    }
    
    // Verificar preferência de movimento reduzido
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
        document.body.classList.add('reduced-motion');
        
        const style = document.createElement('style');
        style.textContent = `
            .reduced-motion * {
                animation: none !important;
                transition: none !important;
            }
        `;
        document.head.appendChild(style);
    }
}

// Inicializar verificação de desempenho
checkPerformance();

// Log de inicialização
console.log('%c CS Norte Ar Condicionado ', 
    'background: linear-gradient(135deg, #52B5E8, #1B4F72); color: white; padding: 10px 20px; font-size: 16px; font-weight: bold; border-radius: 5px;');
console.log('Site desenvolvido com carinho para cuidar do ar que você respira 💨');