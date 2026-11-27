const systemInfo = {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language
};

localStorage.setItem('systemInfo', JSON.stringify(systemInfo));

const savedData = JSON.parse(localStorage.getItem('systemInfo'));
const footerContent = document.querySelector('.footer-content');

if (footerContent && savedData) {
    const infoParagraph = document.createElement('p');
    infoParagraph.className = 'system-info';
    infoParagraph.style.fontSize = '0.8rem';
    infoParagraph.style.marginTop = '0.5rem';
    infoParagraph.style.opacity = '0.75';
    infoParagraph.textContent = `ОС: ${savedData.platform} | Браузер: ${savedData.userAgent}`;
    footerContent.appendChild(infoParagraph);
}

async function loadEmployerReviews() {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts/15/comments');
        const comments = await response.json();

        const mainContent = document.querySelector('.main-content');
        const contactSection = document.getElementById('contact');

        const reviewsSection = document.createElement('section');
        reviewsSection.id = 'reviews';

        const title = document.createElement('h2');
        title.className = 'title-projects';
        title.textContent = 'Employer Reviews';
        reviewsSection.appendChild(title);

        const gridContainer = document.createElement('div');
        gridContainer.className = 'grid-container';

        comments.forEach(comment => {
            const card = document.createElement('article');
            card.className = 'card';
            card.innerHTML = `
                <span class="card-badge">${comment.email}</span>
                <h3>${comment.name}</h3>
                <p>${comment.body}</p>
            `;
            gridContainer.appendChild(card);
        });

        reviewsSection.appendChild(gridContainer);

        if (mainContent && contactSection) {
            mainContent.insertBefore(reviewsSection, contactSection);
        } else if (mainContent) {
            mainContent.appendChild(reviewsSection);
        }
    } catch (error) {
        console.error('Помилка завантаження коментарів:', error);
    }
}

loadEmployerReviews();

function initModalForm() {
    const modalOverlay = document.createElement('div');
    modalOverlay.id = 'feedback-modal';
    modalOverlay.style.cssText = `
        position: fixed;
        inset: 0;
        background-color: rgba(0, 0, 0, 0.7);
        display: none;
        justify-content: center;
        align-items: center;
        padding: 1rem;
        overflow-y: auto;
        z-index: 1000;
        backdrop-filter: blur(4px);
    `;

    const modalContainer = document.createElement('div');
    modalContainer.style.cssText = `
        background-color: var(--modal-bg);
        color: var(--text-color);
        padding: 1.5rem;
        border-radius: 12px;
        max-width: 440px;
        width: 100%;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
        box-shadow: 0 8px 20px var(--shadow-color);
        border: 1px solid var(--border-color);
    `;

    const inputStyle = `
        width: 100%;
        padding: 0.6rem 0.85rem;
        border-radius: 8px;
        border: 1px solid var(--border-color, #ccc);
        background-color: var(--bg-color, #fff);
        color: var(--text-color, #000);
        font-family: inherit;
        font-size: 0.9rem;
        box-sizing: border-box;
    `;

    modalContainer.innerHTML = `
        <button id="close-modal-btn" type="button" style="
            position: absolute;
            top: 10px;
            right: 14px;
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: var(--text-color, #000);
        ">&times;</button>
        <h3 style="margin-bottom: 0.85rem; font-size: 1.15rem;">Зворотний зв'язок</h3>
        <form id="modal-form" style="display: flex; flex-direction: column; gap: 0.65rem;">
            <div>
                <label style="display:block; font-size: 0.82rem; margin-bottom: 0.25rem;">Ім'я</label>
                <input type="text" name="name" required style="${inputStyle}">
            </div>
            <div>
                <label style="display:block; font-size: 0.82rem; margin-bottom: 0.25rem;">Email</label>
                <input type="email" name="email" required style="${inputStyle}">
            </div>
            <div>
                <label style="display:block; font-size: 0.82rem; margin-bottom: 0.25rem;">Тема</label>
                <input type="text" name="subject" required style="${inputStyle}">
            </div>
            <div>
                <label style="display:block; font-size: 0.82rem; margin-bottom: 0.25rem;">Оцінка (1–5)</label>
                <input type="number" name="rating" min="1" max="5" step="1" value="5" required style="${inputStyle}">
            </div>
            <div>
                <label style="display:block; font-size: 0.82rem; margin-bottom: 0.25rem;">Повідомлення</label>
                <textarea name="message" rows="2" required style="${inputStyle} resize: vertical;"></textarea>
            </div>
            <button type="submit" id="submit-btn" style="
                margin-top: 0.35rem;
                padding: 0.7rem;
                background-color: var(--accent-color, #eb96cd);
                color: #fff;
                border: none;
                border-radius: 8px;
                font-weight: bold;
                font-size: 0.95rem;
                cursor: pointer;
            ">Надіслати</button>
        </form>
        <div id="form-status" style="display:none; margin-top: 0.85rem; text-align: center; font-weight: 600;"></div>
    `;

    modalOverlay.appendChild(modalContainer);
    document.body.appendChild(modalOverlay);

    const form = modalContainer.querySelector('#modal-form');
    const status = modalContainer.querySelector('#form-status');
    const submitBtn = modalContainer.querySelector('#submit-btn');

    function openModal(e) {
        if (e) e.preventDefault();
        status.style.display = 'none';
        form.style.display = 'flex';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Надіслати';
        modalOverlay.style.display = 'flex';
    }

    function closeModal() {
        modalOverlay.style.display = 'none';
    }

    const contactNavAnchor = document.querySelector('.nav-links a[href="#contact"]');
    if (contactNavAnchor) {
        contactNavAnchor.addEventListener('click', openModal);
    }

    const openContactBtn = document.getElementById('open-contact-modal-btn');
    if (openContactBtn) {
        openContactBtn.addEventListener('click', openModal);
    }

    const isClosed = sessionStorage.getItem('modalClosed');
    if (!isClosed) {
        setTimeout(() => {
            openModal();
        }, 60000);
    }

    const closeBtn = modalContainer.querySelector('#close-modal-btn');
    closeBtn.addEventListener('click', () => {
        closeModal();
        sessionStorage.setItem('modalClosed', 'true');
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = 'Надсилання...';
        status.style.display = 'none';

        const formData = new FormData(form);
        const payload = {
            name: String(formData.get('name') || ''),
            email: String(formData.get('email') || ''),
            subject: String(formData.get('subject') || ''),
            message: String(formData.get('message') || ''),
            rating: Number(formData.get('rating'))
        };

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (response.ok && result.ok) {
                form.reset();
                status.style.display = 'block';
                status.style.color = 'var(--accent-color)';
                status.textContent = result.message || 'Feedback saved locally.';
                setTimeout(() => {
                    closeModal();
                    sessionStorage.setItem('modalClosed', 'true');
                }, 1500);
            } else {
                status.style.display = 'block';
                status.style.color = 'var(--red-accent, #ef4444)';
                status.textContent = result.error || 'Помилка валідації даних.';
                submitBtn.disabled = false;
                submitBtn.textContent = 'Надіслати';
            }
        } catch (error) {
            status.style.display = 'block';
            status.style.color = 'var(--red-accent, #ef4444)';
            status.textContent = 'Помилка з’єднання із сервером.';
            submitBtn.disabled = false;
            submitBtn.textContent = 'Надіслати';
        }
    });
}

initModalForm();

initModalForm();

function initThemeSwitcher() {
    const now = new Date();
    const hours = now.getHours();
    const isDayTime = hours >= 7 && hours < 21;
    let currentTheme = isDayTime ? 'light' : 'dark';

    const navLinks = document.querySelector('.nav-links');
    let themeBtn = null;

    if (navLinks) {
        const li = document.createElement('li');
        themeBtn = document.createElement('button');
        themeBtn.type = 'button';
        themeBtn.title = 'Переключити тему';
        themeBtn.style.cssText = `
            background: transparent;
            border: 1px solid var(--border-color);
            color: var(--text-color);
            padding: 0.4rem 0.7rem;
            border-radius: 50%;
            cursor: pointer;
            font-size: 0.95rem;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: border-color 0.2s ease;
        `;

        themeBtn.addEventListener('click', () => {
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme);
        });

        li.appendChild(themeBtn);
        navLinks.appendChild(li);
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        currentTheme = theme;
        if (themeBtn) {
            themeBtn.innerHTML = theme === 'dark' 
                ? '<i class="fa-solid fa-sun" style="color: #f59e0b;"></i>' 
                : '<i class="fa-solid fa-moon" style="color: #eb96cd;"></i>';
        }
    }

    applyTheme(currentTheme);
}

initThemeSwitcher();