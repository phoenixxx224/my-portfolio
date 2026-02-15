const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const matrix = "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789@#$%^&*()*&^%+-/~{[|`]}";
const matrixArray = matrix.split("");
const fontSize = 14;
const columns = canvas.width / fontSize;
const drops = [];

for(let x = 0; x < columns; x++) { drops[x] = 1; }

function drawMatrix() {
    ctx.fillStyle = 'rgba(10, 12, 15, 0.04)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00ffc3';
    ctx.font = fontSize + 'px monospace';

    for(let i = 0; i < drops.length; i++) {
        const text = matrixArray[Math.floor(Math.random() * matrixArray.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if(drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
        }
        drops[i]++;
    }
}

setInterval(drawMatrix, 35);

const API_BASE = '/api';

async function loadContent() {
    try {
        const response = await fetch(`${API_BASE}/entries`);
        const entries = await response.json();
        
        const statsResponse = await fetch(`${API_BASE}/stats`);
        const stats = await statsResponse.json();
        
        document.getElementById('live-stats').innerHTML = `
            <div class="stat-item">
                <span class="stat-value">${stats.total}</span>
                <span class="stat-label">total_entries</span>
            </div>
            ${stats.byType.map(s => `
                <div class="stat-item">
                    <span class="stat-value">${s.count}</span>
                    <span class="stat-label">${s._id}</span>
                </div>
            `).join('')}
        `;
        
        const categorized = {
            timeline: entries.filter(e => ['certification', 'achievement'].includes(e.type)),
            projects: entries.filter(e => e.type === 'project'),
            ctfs: entries.filter(e => e.type === 'ctf'),
            certifications: entries.filter(e => e.type === 'certification')
        };
        
        renderTimeline(categorized.timeline);
        renderProjects(categorized.projects);
        renderCTFs(categorized.ctfs);
        renderCertifications(categorized.certifications);
        
    } catch (error) {
        console.error('Error loading content:', error);
    }
}

function renderTimeline(entries) {
    const template = document.getElementById('timeline-template');
    const content = document.getElementById('content');
    const clone = template.content.cloneNode(true);
    const container = clone.getElementById('timeline-container');
    
    entries.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    entries.forEach(entry => {
        const date = new Date(entry.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.innerHTML = `
            <div class="timeline-content">
                <div class="timeline-date">[${date}]</div>
                <h3 style="color: var(--accent-cyan);">${entry.title}</h3>
                <p style="color: var(--text-secondary);">${entry.description}</p>
                ${entry.tags ? `<div class="entry-tags">${entry.tags.map(t => `<span class="entry-tag">${t}</span>`).join('')}</div>` : ''}
            </div>
        `;
        container.appendChild(item);
    });
    
    content.appendChild(clone);
}

function renderProjects(entries) {
    const template = document.getElementById('projects-template');
    const content = document.getElementById('content');
    const clone = template.content.cloneNode(true);
    const container = clone.getElementById('projects-container');
    
    entries.forEach(entry => {
        const card = document.createElement('div');
        card.className = 'entry-card';
        card.innerHTML = `
            <div class="card-header">
                <span class="entry-type">${entry.type}</span>
                <span class="entry-date">${new Date(entry.date).toLocaleDateString()}</span>
            </div>
            <h3 class="entry-title">${entry.title}</h3>
            <p class="entry-description">${entry.description}</p>
            ${entry.tags ? `<div class="entry-tags">${entry.tags.map(t => `<span class="entry-tag">${t}</span>`).join('')}</div>` : ''}
            <div class="entry-links">
                ${entry.githubUrl ? `<a href="${entry.githubUrl}" class="entry-link" target="_blank">github</a>` : ''}
                ${entry.demoUrl ? `<a href="${entry.demoUrl}" class="entry-link" target="_blank">demo</a>` : ''}
                ${entry.writeupUrl ? `<a href="${entry.writeupUrl}" class="entry-link" target="_blank">writeup</a>` : ''}
            </div>
        `;
        container.appendChild(card);
    });
    
    content.appendChild(clone);
}

function renderCTFs(entries) {
    const template = document.getElementById('ctfs-template');
    const content = document.getElementById('content');
    const clone = template.content.cloneNode(true);
    const container = clone.getElementById('ctfs-container');
    
    entries.forEach(entry => {
        const card = document.createElement('div');
        card.className = 'entry-card';
        card.innerHTML = `
            <div class="card-header">
                <span class="entry-type">CTF</span>
                <span class="entry-date">${new Date(entry.date).toLocaleDateString()}</span>
            </div>
            <h3 class="entry-title">${entry.title}</h3>
            <p class="entry-description">${entry.description}</p>
            ${entry.difficulty ? `<div class="entry-tag" style="margin: 0 1rem 1rem;">difficulty: ${entry.difficulty}</div>` : ''}
            ${entry.tags ? `<div class="entry-tags">${entry.tags.map(t => `<span class="entry-tag">${t}</span>`).join('')}</div>` : ''}
            ${entry.writeupUrl ? `<div class="entry-links"><a href="${entry.writeupUrl}" class="entry-link" target="_blank">view writeup</a></div>` : ''}
        `;
        container.appendChild(card);
    });
    
    content.appendChild(clone);
}

function renderCertifications(entries) {
    const template = document.getElementById('certifications-template');
    const content = document.getElementById('content');
    const clone = template.content.cloneNode(true);
    const container = clone.getElementById('certifications-container');
    
    entries.forEach(entry => {
        const card = document.createElement('div');
        card.className = 'entry-card';
        card.innerHTML = `
            <div class="card-header">
                <span class="entry-type">certification</span>
                <span class="entry-date">${new Date(entry.date).toLocaleDateString()}</span>
            </div>
            <h3 class="entry-title">${entry.title}</h3>
            <p class="entry-description">${entry.description}</p>
        `;
        container.appendChild(card);
    });
    
    content.appendChild(clone);
}

window.addEventListener('load', loadContent);
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});
