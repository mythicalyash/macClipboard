import './index.css';

let history = [];

const historyContainer = document.getElementById('history');


// -------------------------
// Render
// -------------------------

function renderHistory() {

    historyContainer.innerHTML = '';

    history.forEach((item) => {

        const element = document.createElement('div');
        element.classList.add('clipboard-item');

        if (item.type === 'image') {

            const img = document.createElement('img');
            img.src = item.image;
            img.classList.add('clipboard-image');
            img.alt = 'Clipboard image';
            element.appendChild(img);

        } else {

            // Default: treat as text
            element.textContent = item.text;

        }

        element.addEventListener('click', () => {
            // Pass the full typed item so main.js can branch on item.type
            window.clipboardAPI.write(item);
        });

        historyContainer.appendChild(element);

    });
}


// -------------------------
// Load existing history on startup
// -------------------------

async function loadHistory() {

    history = await window.clipboardAPI.getHistory();

    renderHistory();

}


// -------------------------
// Listen for new clipboard items pushed from main
// -------------------------

window.clipboardAPI.onNewItem((item) => {

    history.unshift(item);

    renderHistory();

});


loadHistory();