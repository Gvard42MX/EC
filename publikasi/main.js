// Main JavaScript for EC Consulting Publications

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle (if needed)
    initMobileMenu();
    
    // Load data based on current page
    loadPageData();
});

// Initialize mobile menu
function initMobileMenu() {
    // Add mobile menu toggle functionality here
    console.log('Mobile menu initialized');
}

// Load data based on current page
function loadPageData() {
    const path = window.location.pathname;
    
    if (path.includes('accounting.html')) {
        loadAccountingData();
    } else if (path.includes('tax.html')) {
        loadTaxData();
    } else if (path.includes('court-decisions.html')) {
        loadCourtDecisions();
    } else if (path.includes('supreme-court.html')) {
        loadSupremeCourtDecisions();
    } else if (path.includes('judicial-review.html')) {
        loadJudicialReview();
    } else if (path.includes('article.html')) {
        loadArticleContent();
    }
}

// Load accounting data
async function loadAccountingData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        // Filter accounting articles
        const accountingArticles = data.articles.filter(article => 
            article.mainCategory === 'Akuntansi'
        );
        
        // Group by subcategory
        const groups = {
            'Akuntansi Umum': [],
            'Akuntansi Pajak': [],
            'Akuntansi Keuangan': []
        };
        
        accountingArticles.forEach(article => {
            if (groups[article.subcategory]) {
                groups[article.subcategory].push(article);
            }
        });
        
        // Render each group
        Object.keys(groups).forEach(subcategory => {
            const containerId = subcategory.toLowerCase().replace(/ /g, '');
            const container = document.getElementById(containerId);
            if (container) {
                renderArticleList(container, groups[subcategory]);
            }
        });
        
    } catch (error) {
        console.error('Error loading accounting data:', error);
    }
}

// Load tax data
async function loadTaxData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        // Filter tax articles
        const taxArticles = data.articles.filter(article => 
            article.mainCategory === 'Pajak'
        );
        
        // Group by tax type (you'll need to extend this based on your taxonomy)
        const taxGroups = {
            'KUP': taxArticles.filter(a => a.subcategory === 'KUP'),
            'PPh 21': taxArticles.filter(a => a.subcategory === 'PPh 21'),
            'PPh 23': taxArticles.filter(a => a.subcategory === 'PPh 23'),
            'PPN': taxArticles.filter(a => a.subcategory === 'PPN')
        };
        
        // Render tax groups
        Object.keys(taxGroups).forEach(taxType => {
            const containerId = `tax${taxType.replace(/[^a-zA-Z0-9]/g, '')}`;
            const container = document.getElementById(containerId);
            if (container) {
                renderArticleList(container, taxGroups[taxType]);
            }
        });
        
    } catch (error) {
        console.error('Error loading tax data:', error);
    }
}

// Render article list
function renderArticleList(container, articles) {
    if (!container) return;
    
    if (articles.length === 0) {
        container.innerHTML = '<p class="no-articles">Belum ada artikel dalam kategori ini.</p>';
        return;
    }
    
    container.innerHTML = articles.map(article => `
        <div class="article-item">
            <h3>${article.title}</h3>
            <p class="article-excerpt">${article.excerpt}</p>
            <div class="article-meta">
                <span><i class="far fa-calendar"></i> ${formatDate(article.date)}</span>
                <span><i class="fas fa-user"></i> ${article.author}</span>
                <button onclick="viewArticle('${article.id}')" class="btn-read">
                    <i class="fas fa-book-open"></i> Baca
                </button>
            </div>
        </div>
    `).join('');
}

// View article
function viewArticle(articleId) {
    // Save article ID to localStorage
    localStorage.setItem('selectedArticle', articleId);
    
    // Redirect to article page
    window.location.href = 'article.html?id=' + articleId;
}

// Load article content
async function loadArticleContent() {
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id') || localStorage.getItem('selectedArticle');
    
    if (!articleId) {
        document.getElementById('articleContent').innerHTML = 
            '<p>Artikel tidak ditemukan.</p>';
        return;
    }
    
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        const article = data.articles.find(a => a.id === articleId);
        
        if (!article) {
            document.getElementById('articleContent').innerHTML = 
                '<p>Artikel tidak ditemukan.</p>';
            return;
        }
        
        // Render article
        document.getElementById('articleTitle').textContent = article.title;
        document.getElementById('articleAuthor').textContent = article.author;
        document.getElementById('articleDate').textContent = formatDate(article.date);
        document.getElementById('articleCategory').textContent = article.category;
        
        document.getElementById('articleBody').innerHTML = article.content || 
            `<p>${article.excerpt}</p><p>Konten lengkap artikel ini tersedia untuk klien EC Consulting.</p>`;
        
    } catch (error) {
        console.error('Error loading article:', error);
    }
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

// Load court decisions
async function loadCourtDecisions() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        const decisions = data.court_decisions || [];
        
        // Group by category
        const categories = {};
        decisions.forEach(decision => {
            if (!categories[decision.category]) {
                categories[decision.category] = [];
            }
            categories[decision.category].push(decision);
        });
        
        // Render by category
        Object.keys(categories).forEach(category => {
            const containerId = `court${category.replace(/[^a-zA-Z0-9]/g, '')}`;
            const container = document.getElementById(containerId);
            if (container) {
                container.innerHTML = categories[category].map(decision => `
                    <div class="court-item">
                        <h3>${decision.title}</h3>
                        <div class="court-meta">
                            <span><i class="fas fa-hashtag"></i> ${decision.case_number}</span>
                            <span><i class="far fa-calendar"></i> ${formatDate(decision.date)}</span>
                        </div>
                        <p>${decision.summary}</p>
                        <button class="btn-read" onclick="viewCourtDecision('${decision.id}')">
                            <i class="fas fa-file-contract"></i> Lihat Resume
                        </button>
                    </div>
                `).join('');
            }
        });
        
    } catch (error) {
        console.error('Error loading court decisions:', error);
    }
}

// View court decision
function viewCourtDecision(decisionId) {
    // Implement view court decision functionality
    alert('Melihat putusan: ' + decisionId);
    // In real implementation, you would load and display the decision
}

// Load Supreme Court decisions
async function loadSupremeCourtDecisions() {
    // Similar to loadCourtDecisions but for Supreme Court
    console.log('Loading Supreme Court decisions...');
}

// Load judicial review
async function loadJudicialReview() {
    // Similar to loadCourtDecisions but for judicial review
    console.log('Loading judicial review...');
}