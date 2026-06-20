// ============ FAQ TOGGLE ============
document.addEventListener('DOMContentLoaded', function() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', function() {
            // Закрываем все остальные
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Переключаем текущий
            item.classList.toggle('active');
        });
    });

    // ============ FORM SUBMISSION ============
    const form = document.querySelector('.cta-form');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Получаем данные формы
            const inputs = form.querySelectorAll('input, textarea');
            const formData = new FormData();
            
            inputs.forEach(input => {
                formData.append(input.name || input.placeholder, input.value);
            });
            
            // Здесь можно отправить данные на сервер
            console.log('Form submitted');
            console.log(Object.fromEntries(formData));
            
            // Показываем сообщение об успехе
            const button = form.querySelector('button[type="submit"]');
            const originalText = button.textContent;
            button.textContent = '✓ Спасибо! Скоро свяжемся';
            button.disabled = true;
            
            setTimeout(() => {
                button.textContent = originalText;
                button.disabled = false;
                form.reset();
            }, 3000);
        });
    }

    // ============ SMOOTH SCROLL ============
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ============ SCROLL ANIMATIONS ============
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            }
        });
    }, observerOptions);

    // Наблюдаем за всеми карточками
    document.querySelectorAll('.problem-card, .service-card, .benefit-item, .testimonial-card').forEach(card => {
        card.style.opacity = '0';
        observer.observe(card);
    });

    // ============ COUNTER ANIMATION ============
    const benefitNumbers = document.querySelectorAll('.benefit-number');
    let hasAnimated = false;

    const counterObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasAnimated) {
                hasAnimated = true;
                
                benefitNumbers.forEach(element => {
                    const finalValue = element.textContent;
                    const numericValue = parseInt(finalValue.replace(/\D/g, ''));
                    const suffix = finalValue.replace(/\d/g, '').trim();
                    
                    animateCounter(element, 0, numericValue, suffix, 2000);
                });
            }
        });
    }, { threshold: 0.5 });

    benefitNumbers.forEach(number => counterObserver.observe(number));

    function animateCounter(element, start, end, suffix, duration) {
        const range = end - start;
        const increment = range / (duration / 16);
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            if (current >= end) {
                element.textContent = end + suffix;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current) + suffix;
            }
        }, 16);
    }

    // ============ FORM VALIDATION ============
    const inputs = form ? form.querySelectorAll('input, textarea') : [];
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateInput(this);
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateInput(this);
            }
        });
    });

    function validateInput(input) {
        let isValid = true;
        
        if (input.type === 'email') {
            isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
        } else if (input.type === 'tel') {
            isValid = /^\+?[\d\s\-()]{10,}$/.test(input.value);
        } else if (input.value.trim() === '') {
            isValid = false;
        }
        
        if (!isValid) {
            input.classList.add('error');
            input.style.borderColor = '#d32f2f';
        } else {
            input.classList.remove('error');
            input.style.borderColor = '';
        }
    }
});

// ============ SALES CALCULATOR ============
document.addEventListener('DOMContentLoaded', function() {
    const calcType = document.getElementById('calc-type');
    const fixedInput = document.getElementById('fixed');
    const percentInput = document.getElementById('percent');
    const saleInput = document.getElementById('sale');
    const expertInput = document.getElementById('expert');
    const calcBtn = document.getElementById('calc-btn');
    const results = document.getElementById('calc-results');

    function formatAmount(n){
        return Number(n).toLocaleString('ru-RU', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    }

    function calculatePayment(){
        const type = calcType ? calcType.value : 'sales';
        const fixed = parseFloat(fixedInput?.value) || 0;
        const percent = parseFloat(percentInput?.value) || 0;
        const sale = parseFloat(saleInput?.value) || 0;
        const expert = parseFloat(expertInput?.value) || 0;

        let base = 0;
        if (type === 'sales') {
            base = sale;
        } else {
            base = Math.max(0, sale - expert);
        }

        const percentAmount = base * percent / 100;
        const total = fixed + percentAmount;

        if (results) {
            results.innerHTML = `
                <div class="result-row"><strong>База для %:</strong> ${formatAmount(base)} ₽</div>
                <div class="result-row"><strong>Процент (${percent}%):</strong> ${formatAmount(percentAmount)} ₽</div>
                <div class="result-row"><strong>Фикс:</strong> ${formatAmount(fixed)} ₽</div>
                <div class="result-row total"><strong>Итого к выплате:</strong> ${formatAmount(total)} ₽</div>
            `;
        }
    }

    if (calcBtn) {
        calcBtn.addEventListener('click', function(e){
            e.preventDefault();
            calculatePayment();
        });
    }

    [calcType, fixedInput, percentInput, saleInput, expertInput].forEach(el => {
        if (el) el.addEventListener('input', calculatePayment);
    });

    // Показываем пример сразу
    calculatePayment();
});

// ============ ANIMATION KEYFRAMES ============
const style = document.createElement('style');
style.textContent = `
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
`;
document.head.appendChild(style);
