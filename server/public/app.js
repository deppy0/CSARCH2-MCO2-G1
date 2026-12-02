/* ===== Tab switching ===== */
const tabButtons = document.querySelectorAll('nav button');
const sections = document.querySelectorAll('main section');

// Show the section with the given id, and hide the others
function openTab(id) {
    tabButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === id));
    sections.forEach(sec => sec.classList.toggle('active', sec.id === id));
}

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => openTab(btn.dataset.tab));
});

// Open the first tab when the page loads
openTab('dectobi');
