// Simple and fast admin.js
const API_BASE = '/api';
let currentEntries = [];

// Check login status
async function checkAuth() {
    const res = await fetch(`${API_BASE}/check-auth`);
    const data = await res.json();
    if (!data.authenticated) window.location.href = '/login.html';
    else loadData();
}

// Load everything
async function loadData() {
    await Promise.all([loadStats(), loadEntries()]);
}

// Load stats
async function loadStats() {
    const res = await fetch(`${API_BASE}/stats`);
    const stats = await res.json();
    
    let html = '';
    stats.byType.forEach(s => {
        html += `
            <div class="stat-card">
                <h3>${s.count}</h3>
                <p>${s._id}</p>
            </div>
        `;
    });
    
    document.getElementById('statsContainer').innerHTML = html;
}

// Load entries
async function loadEntries() {
    const res = await fetch(`${API_BASE}/entries?published=all`);
    const entries = await res.json();
    currentEntries = entries;
    
    let html = '';
    entries.forEach(entry => {
        html += `
            <div class="entry-item">
                <div>
                    <h3>${entry.title}</h3>
                    <p>${entry.type} - ${new Date(entry.date).toLocaleDateString()}</p>
                </div>
                <div>
                    <button onclick="editEntry('${entry._id}')">Edit</button>
                    <button onclick="deleteEntry('${entry._id}')">Delete</button>
                </div>
            </div>
        `;
    });
    
    document.getElementById('entriesList').innerHTML = html;
}

// Save entry
async function saveEntry() {
    const data = {
        title: document.getElementById('title').value,
        type: document.getElementById('type').value,
        description: document.getElementById('description').value,
        tags: document.getElementById('tags').value.split(','),
        published: true
    };
    
    await fetch(`${API_BASE}/entries`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({data: JSON.stringify(data)})
    });
    
    location.reload();
}

// Delete entry
async function deleteEntry(id) {
    if (confirm('Delete this entry?')) {
        await fetch(`${API_BASE}/entries/${id}`, {method: 'DELETE'});
        loadEntries();
    }
}

// Edit entry
function editEntry(id) {
    const entry = currentEntries.find(e => e._id === id);
    if (entry) {
        document.getElementById('title').value = entry.title;
        document.getElementById('type').value = entry.type;
        document.getElementById('description').value = entry.description;
        document.getElementById('tags').value = entry.tags?.join(', ') || '';
    }
}

// Logout
async function logout() {
    await fetch(`${API_BASE}/logout`, {method: 'POST'});
    window.location.href = '/login.html';
}

checkAuth();
