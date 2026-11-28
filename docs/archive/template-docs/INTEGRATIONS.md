# 🔧 Примеры интеграций и API

Готовые примеры кода для подключения популярных сервисов к вашему лендингу.

---

## 📧 1. Отправка данных форм через Telegram

**Шаг 1: Создайте Telegram бота**
- Напишите @BotFather в Telegram
- Следуйте инструкциям, получите TOKEN

**Шаг 2: Получите ID группы/чата**
- Добавьте бота в группу
- Напишите любое сообщение
- Откройте: `https://api.telegram.org/botYOUR_TOKEN/getUpdates`
- Найдите `chat.id`

**Шаг 3: Добавьте код в script.js**

```javascript
// Замените в секции FORM SUBMISSION
const TELEGRAM_BOT_TOKEN = 'YOUR_BOT_TOKEN';
const TELEGRAM_CHAT_ID = 'YOUR_CHAT_ID';

if (form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = form.querySelector('input[placeholder="Ваше имя"]').value;
        const phone = form.querySelector('input[placeholder="Номер телефона"]').value;
        const email = form.querySelector('input[placeholder="Email"]').value;
        const clinic = form.querySelector('textarea').value;
        
        const message = `
📋 Новая заявка с сайта ФинМедПро!

👤 Имя: ${name}
📞 Телефон: ${phone}
📧 Email: ${email}
🏥 Клиника: ${clinic}
        `;
        
        fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        })
        .then(response => {
            if (response.ok) {
                showSuccessMessage('Спасибо! Скоро свяжемся');
                form.reset();
            }
        })
        .catch(error => console.error('Error:', error));
    });
}
```

---

## 📬 2. Интеграция с Formspree.io (самый простой вариант)

**Шаг 1: Зарегистрируйтесь**
- Откройте https://formspree.io
- Зарегистрируйтесь с почтой

**Шаг 2: Создайте форму**
- Нажмите "New Project"
- Получите ID формы (например: f/mjqovdmv)

**Шаг 3: Обновите HTML**

```html
<!-- Замените в index.html -->
<form class="cta-form" action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
    <div class="form-group">
        <input type="text" name="name" placeholder="Ваше имя" required>
    </div>
    <div class="form-group">
        <input type="tel" name="phone" placeholder="Номер телефона" required>
    </div>
    <div class="form-group">
        <input type="email" name="email" placeholder="Email" required>
    </div>
    <div class="form-group">
        <textarea name="clinic" placeholder="Название клиники и кратко о вашей ситуации" rows="3"></textarea>
    </div>
    <button type="submit" class="btn btn-primary btn-large">Получить консультацию</button>
    <p class="form-note">Ответим в течение 24 часов</p>
</form>
```

---

## 🔗 3. Интеграция с Google Analytics

```html
<!-- Добавьте в <head> index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

Замените `GA_MEASUREMENT_ID` на ваш ID из Google Analytics.

**Отслеживание события отправки формы:**

```javascript
// В script.js добавьте в обработчик отправки формы
gtag('event', 'form_submit', {
    'event_category': 'engagement',
    'event_label': 'consultation_form'
});
```

---

## 📊 4. Интеграция с Яндекс.Метрика

```html
<!-- Добавьте в <head> index.html перед закрывающим </head> -->
<script type="text/javascript">
(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

ym(YOUR_METRIC_ID, "init", {
    clickmap:true,
    trackLinks:true,
    accurateTrackBounce:true
});
</script>
```

---

## 💬 5. Добавить Telegram Web App (чат)

```html
<!-- Добавьте перед закрывающим </body> в index.html -->
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<script>
    document.addEventListener('DOMContentLoaded', function() {
        // Кнопка для открытия чата в Telegram
        const telegramBtn = document.createElement('button');
        telegramBtn.className = 'telegram-btn';
        telegramBtn.innerHTML = '💬 Написать в Telegram';
        telegramBtn.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 12px 20px;
            background: #0088cc;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            z-index: 999;
        `;
        
        telegramBtn.addEventListener('click', function() {
            window.open('https://t.me/YOUR_BOT_USERNAME', '_blank');
        });
        
        document.body.appendChild(telegramBtn);
    });
</script>
```

---

## 📞 6. Интеграция с Bitrix24 CRM

```javascript
// Добавьте в script.js
const BITRIX24_WEBHOOK = 'https://your-domain.bitrix24.ru/rest/1/WEBHOOK_ID/';

async function sendToBitrix24(formData) {
    const data = {
        fields: {
            NAME: formData.name,
            PHONE: [{ VALUE: formData.phone, VALUE_TYPE: 'MOBILE' }],
            EMAIL: [{ VALUE: formData.email, VALUE_TYPE: 'WORK' }],
            COMMENTS: formData.clinic
        }
    };
    
    try {
        const response = await fetch(`${BITRIX24_WEBHOOK}crm.contact.add.json`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Bitrix24 Error:', error);
    }
}

// Вызовите в обработчике отправки формы
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    await sendToBitrix24(data);
});
```

---

## 📧 7. Отправка email через EmailJS

**Шаг 1: Зарегистрируйтесь на https://www.emailjs.com**

**Шаг 2: Получите SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY**

**Шаг 3: Добавьте в index.html перед </body>**

```html
<script type="text/javascript"
    src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/index.min.js">
</script>
<script type="text/javascript">
    emailjs.init("YOUR_PUBLIC_KEY");
</script>
```

**Шаг 4: Обновите script.js**

```javascript
const SERVICE_ID = 'YOUR_SERVICE_ID';
const TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

if (form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const templateParams = {
            name: form.querySelector('input[placeholder="Ваше имя"]').value,
            phone: form.querySelector('input[placeholder="Номер телефона"]').value,
            email: form.querySelector('input[placeholder="Email"]').value,
            clinic: form.querySelector('textarea').value
        };
        
        emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams)
            .then(response => {
                console.log('Email sent successfully!', response.status);
                showSuccessMessage('Спасибо! Вам отправлено письмо');
                form.reset();
            })
            .catch(error => {
                console.error('Email failed:', error);
            });
    });
}
```

---

## 🎥 8. Интеграция с видео (YouTube)

```html
<!-- Добавьте перед FAQ секцией, если хотите видеоотзывы -->
<section class="video-section">
    <div class="container">
        <h2>Как это работает в действии</h2>
        <div class="video-wrapper">
            <iframe width="560" height="315" src="https://www.youtube.com/embed/YOUR_VIDEO_ID" 
                    title="YouTube video player" frameborder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen>
            </iframe>
        </div>
    </div>
</section>
```

**CSS для видео:**
```css
.video-wrapper {
    position: relative;
    padding-bottom: 56.25%;
    height: 0;
    overflow: hidden;
    max-width: 600px;
    margin: 0 auto;
}

.video-wrapper iframe {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
}
```

---

## 📋 9. Интеграция с Google Sheets (для сбора данных)

```javascript
// Создайте Google Apps Script
// Файл → Новый → Apps Script

// Код в Apps Script:
function doPost(e) {
    const sheet = SpreadsheetApp.getActiveSheet();
    const data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
        new Date(),
        data.name,
        data.phone,
        data.email,
        data.clinic
    ]);
    
    return ContentService.createTextOutput('Success');
}

// В script.js отправляйте данные:
fetch('https://script.google.com/macros/d/YOUR_SCRIPT_ID/usercopy', {
    method: 'POST',
    body: JSON.stringify(formData)
});
```

---

## ✅ Рекомендуемая комбинация для небольшой клиники:

1. **Formspree.io** - получение писем
2. **Google Analytics** - аналитика
3. **Telegram бот** - уведомления в Telegram

Эта комбинация бесплатна и не требует бэкенда!

---

## 🚀 Быстрый старт (выберите один вариант):

### Вариант 1: Совсем просто (Formspree + Email)
- Используется Formspree для получения данных
- Вы получаете письма с заявками
- Минимум настроек

### Вариант 2: С уведомлениями (Formspree + Telegram)
- Formspree для хранения
- Telegram бот для мгновенных уведомлений
- Удобно для срочных ответов

### Вариант 3: Профессиональный (CRM + Analytics)
- Bitrix24 или AmoCRM для управления лидами
- Google Analytics для аналитики
- Telegram для уведомлений
- Требует средние затраты, максимум автоматизации

---

**Выбирайте подходящий вариант и начните собирать заявки! 🚀**
