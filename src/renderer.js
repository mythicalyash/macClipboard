import './index.css';

let history = [];

const historyEl = document.getElementById('history');
const clearBtn  = document.getElementById('del');
const closeBtn  = document.getElementById('close-btn');




closeBtn.addEventListener('click', () => {
    window.clipboardAPI.hideWindow();
});




function renderHistory() {

    historyEl.innerHTML = '';

    if (history.length === 0) {
        historyEl.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <div class="empty-title">No clipboard history</div>
                <div class="empty-sub">Copy something to get started</div>
            </div>`;
        return;
    }

    // Pinned items float to top
    const sorted = [...history].sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return  1;
        return 0;
    });

    sorted.forEach((item) => {

        const card = document.createElement('div');
        card.classList.add('clipboard-item');
        if (item.pinned) card.classList.add('pinned');

        if (item.type === 'image') {

            // ── Image card: thumbnail left + body right ──
            const thumb = document.createElement('div');
            thumb.classList.add('item-thumb');
            const img = document.createElement('img');
            img.src = item.image;
            img.alt = 'Clipboard image';
            thumb.appendChild(img);

            const body = document.createElement('div');
            body.classList.add('item-body');

            card.appendChild(thumb);
            card.appendChild(body);

        } else {

            // ── Text card: full-width body ──
            const body = document.createElement('div');
            body.classList.add('item-body');

            const text = document.createElement('div');
            text.classList.add('item-text');
            text.textContent = item.text;
            body.appendChild(text);

            card.appendChild(body);
        }

        // ── Action buttons ──────────────────────────────
        const actions = document.createElement('div');
        actions.classList.add('item-actions');

        // Pin button (top)
        const pinBtn = document.createElement('button');
        pinBtn.classList.add('item-btn', 'pin-btn');
        if (item.pinned) pinBtn.classList.add('active');
        pinBtn.title = item.pinned ? 'Unpin' : 'Pin to top';
        pinBtn.textContent = '⌖';
        pinBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const nowPinned = await window.clipboardAPI.togglePin(item.id);
            item.pinned = nowPinned;
            renderHistory();
        });

        // Delete button (bottom)
        const delBtn = document.createElement('button');
        delBtn.classList.add('item-btn', 'del-btn');
        delBtn.title = 'Remove';
        delBtn.textContent = '✕';
        delBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            await window.clipboardAPI.remove(item.id);
            history = history.filter(h => h.id !== item.id);
            renderHistory();
        });

        actions.appendChild(pinBtn);
        actions.appendChild(delBtn);
        card.appendChild(actions);

 
        card.addEventListener('click', () => {
            window.clipboardAPI.write(item);
            card.classList.add('copied');
            setTimeout(() => card.classList.remove('copied'), 380);
        });

        historyEl.appendChild(card);
    });
}




clearBtn.addEventListener('click', () => {
    window.clipboardAPI.clear();
});

window.clipboardAPI.onCleared(() => {
    history = [];
    renderHistory();
});




async function init() {
    history = await window.clipboardAPI.getHistory();
    renderHistory();
}

window.clipboardAPI.onNewItem((item) => {
    history.unshift(item);
    renderHistory();
});

init();