// Меню на телефоне. Без скрипта меню просто остаётся раскрытым.
const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('.nav');

function setMenuOpen(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menu.toggleAttribute('data-collapsed', !open);
}

menuToggle.hidden = false;
setMenuOpen(false);

menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});

menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
    }
});
