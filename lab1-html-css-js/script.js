// script.js
// Кнопка по черзі перемикає кольорові теми: кожна тема має фон, колір тексту,
// колір кнопки і власний текст. Після останньої теми знову береться перша.
const THEMES = [
    {
        name: "Теплий пісок",
        bg: "#fff3e0",
        text: "#bf360c",
        accent: "#ff7043",
        card: "#fffaf3",
        message: "Теплі кольори пустелі, як пісок після сонця. Пустеля — тема «Дюни».",
    },
    {
        name: "Океан",
        bg: "#e0f7fa",
        text: "#006064",
        accent: "#00838f",
        card: "#f0fbfd",
        message: "Синій — колір океану, протилежність пустелі з «Дюни».",
    },
    {
        name: "Фіолетова ніч",
        bg: "#ede7f6",
        text: "#311b92",
        accent: "#7e57c2",
        card: "#f7f3fc",
        message: "Фіолетовий — колір безсонних ночей, як у фільмах Крістофера Нолана.",
    },
    {
        name: "Чорнило",
        bg: "#1b1b1b",
        text: "#ffd54f",
        accent: "#ffb300",
        card: "#2b2b2b",
        message: "Чорний фон і золото, як чорнило на шкірі. Це остання тема, далі знову перша.",
    },
];

document.addEventListener("DOMContentLoaded", function () {
    const button = document.getElementById("changeColorButton");
    const message = document.getElementById("message");
    const themeName = document.getElementById("themeName");
    const root = document.documentElement;

    let current = -1; // ще жодної теми не вибрано

    // Застосовує тему: міняє CSS-змінні, текст повідомлення і назву теми
    function applyTheme(index) {
        const theme = THEMES[index];
        root.style.setProperty("--bg", theme.bg);
        root.style.setProperty("--text", theme.text);
        root.style.setProperty("--accent", theme.accent);
        root.style.setProperty("--card", theme.card);
        message.textContent = theme.message;
        themeName.textContent = theme.name;
    }

    button.addEventListener("click", function () {
        // Переходимо до наступної теми; після останньої — знову перша
        current = (current + 1) % THEMES.length;
        applyTheme(current);
    });
});
