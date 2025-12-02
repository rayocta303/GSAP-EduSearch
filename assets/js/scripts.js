/**
 * EduSearch Portal - Main JavaScript
 * 
 * Features:
 * - Search with JSON data source
 * - Autocomplete suggestions with keyboard navigation
 * - Dark/Light mode toggle with localStorage persistence
 * - Voice search, Image search, AI mode
 * - Functional pagination
 * - GSAP animations for smooth UI/UX
 */

// ============================================
// GLOBAL VARIABLES
// ============================================

let searchData = null;
let currentSuggestionIndex = -1;
let filteredSuggestions = [];
let currentPage = 1;
let totalPages = 1;
let currentResults = [];
let aiModeEnabled = false;

// ============================================
// DATA LOADING
// ============================================

/**
 * Load search data from JSON file
 */
async function loadSearchData() {
    try {
        const response = await fetch('assets/data/search-data.json');
        searchData = await response.json();
        return searchData;
    } catch (error) {
        console.error('Error loading search data:', error);
        return null;
    }
}

// ============================================
// THEME TOGGLE FUNCTIONALITY
// ============================================

/**
 * Initialize theme based on localStorage or system preference
 */
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}

/**
 * Toggle between dark and light mode with GSAP animation
 */
function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.classList.contains('dark');
    
    if (typeof gsap !== 'undefined') {
        gsap.to('body', {
            opacity: 0.95,
            duration: 0.15,
            onComplete: () => {
                if (isDark) {
                    html.classList.remove('dark');
                    localStorage.setItem('theme', 'light');
                } else {
                    html.classList.add('dark');
                    localStorage.setItem('theme', 'dark');
                }
                
                gsap.to('body', {
                    opacity: 1,
                    duration: 0.15
                });
            }
        });
        
        const toggleBtn = document.getElementById('themeToggle');
        if (toggleBtn) {
            gsap.to(toggleBtn, {
                rotate: 360,
                duration: 0.5,
                ease: 'power2.out',
                onComplete: () => {
                    gsap.set(toggleBtn, { rotate: 0 });
                }
            });
        }
    } else {
        if (isDark) {
            html.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            html.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
    }
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

/**
 * Handle search form submission
 */
function handleSearchSubmit(e) {
    e.preventDefault();
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value.trim();
    
    if (query) {
        if (typeof gsap !== 'undefined') {
            gsap.to('main', {
                opacity: 0,
                y: -20,
                duration: 0.3,
                ease: 'power2.in',
                onComplete: () => {
                    const aiParam = aiModeEnabled ? '&ai=true' : '';
                    window.location.href = `results.html?q=${encodeURIComponent(query)}${aiParam}`;
                }
            });
        } else {
            const aiParam = aiModeEnabled ? '&ai=true' : '';
            window.location.href = `results.html?q=${encodeURIComponent(query)}${aiParam}`;
        }
    }
}

/**
 * Search through data and return matching results
 */
function searchInData(query) {
    if (!searchData || !query) return [];
    
    const lowerQuery = query.toLowerCase();
    const words = lowerQuery.split(/\s+/);
    
    return searchData.results.filter(item => {
        const searchText = `${item.title} ${item.snippet} ${item.tags.join(' ')}`.toLowerCase();
        return words.some(word => searchText.includes(word));
    }).sort((a, b) => {
        const aTitle = a.title.toLowerCase();
        const bTitle = b.title.toLowerCase();
        const aInTitle = words.some(word => aTitle.includes(word));
        const bInTitle = words.some(word => bTitle.includes(word));
        if (aInTitle && !bInTitle) return -1;
        if (!aInTitle && bInTitle) return 1;
        return 0;
    });
}

/**
 * Filter and display suggestions based on input
 */
function showSuggestions(query) {
    const suggestionsContainer = document.getElementById('suggestions');
    
    if (!query || query.length < 1 || !searchData) {
        hideSuggestions();
        return;
    }
    
    const lowerQuery = query.toLowerCase();
    filteredSuggestions = searchData.suggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(lowerQuery)
    ).slice(0, 5);
    
    if (filteredSuggestions.length === 0) {
        hideSuggestions();
        return;
    }
    
    suggestionsContainer.innerHTML = filteredSuggestions.map((suggestion, index) => `
        <div 
            class="suggestion-item px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white transition-colors duration-200 flex items-center gap-3"
            data-index="${index}"
            role="option"
        >
            <i class="fas fa-search text-gray-400 text-sm"></i>
            <span>${highlightMatch(suggestion, query)}</span>
        </div>
    `).join('');
    
    suggestionsContainer.classList.remove('hidden');
    
    if (typeof gsap !== 'undefined') {
        gsap.fromTo(suggestionsContainer,
            { opacity: 0, y: -10 },
            { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' }
        );
        
        gsap.fromTo('.suggestion-item',
            { opacity: 0, x: -10 },
            { opacity: 1, x: 0, duration: 0.2, stagger: 0.05, ease: 'power2.out' }
        );
    }
    
    document.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            selectSuggestion(index);
        });
    });
    
    currentSuggestionIndex = -1;
}

/**
 * Highlight matching text in suggestion
 */
function highlightMatch(text, query) {
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    return text.replace(regex, '<strong class="text-blue-500 dark:text-blue-400">$1</strong>');
}

/**
 * Hide suggestions dropdown
 */
function hideSuggestions() {
    const suggestionsContainer = document.getElementById('suggestions');
    if (!suggestionsContainer) return;
    
    if (typeof gsap !== 'undefined') {
        gsap.to(suggestionsContainer, {
            opacity: 0,
            y: -10,
            duration: 0.15,
            ease: 'power2.in',
            onComplete: () => {
                suggestionsContainer.classList.add('hidden');
            }
        });
    } else {
        suggestionsContainer.classList.add('hidden');
    }
    
    currentSuggestionIndex = -1;
}

/**
 * Handle keyboard navigation in suggestions
 */
function handleKeyboardNavigation(e) {
    const suggestionsContainer = document.getElementById('suggestions');
    if (!suggestionsContainer) return;
    
    const items = document.querySelectorAll('.suggestion-item');
    
    if (suggestionsContainer.classList.contains('hidden') || items.length === 0) {
        return;
    }
    
    switch (e.key) {
        case 'ArrowDown':
            e.preventDefault();
            currentSuggestionIndex = Math.min(currentSuggestionIndex + 1, items.length - 1);
            updateActiveSuggestion(items);
            break;
            
        case 'ArrowUp':
            e.preventDefault();
            currentSuggestionIndex = Math.max(currentSuggestionIndex - 1, -1);
            updateActiveSuggestion(items);
            break;
            
        case 'Enter':
            if (currentSuggestionIndex >= 0) {
                e.preventDefault();
                selectSuggestion(currentSuggestionIndex);
            }
            break;
            
        case 'Escape':
            hideSuggestions();
            break;
    }
}

/**
 * Update visual state of active suggestion
 */
function updateActiveSuggestion(items) {
    items.forEach((item, index) => {
        if (index === currentSuggestionIndex) {
            item.classList.add('active');
            if (typeof gsap !== 'undefined') {
                gsap.to(item, { scale: 1.02, duration: 0.1, ease: 'power2.out' });
            }
        } else {
            item.classList.remove('active');
            if (typeof gsap !== 'undefined') {
                gsap.to(item, { scale: 1, duration: 0.1, ease: 'power2.out' });
            }
        }
    });
}

/**
 * Select a suggestion and perform search
 */
function selectSuggestion(index) {
    const searchInput = document.getElementById('searchInput');
    searchInput.value = filteredSuggestions[index];
    hideSuggestions();
    document.getElementById('searchForm').dispatchEvent(new Event('submit'));
}

// ============================================
// VOICE SEARCH
// ============================================

/**
 * Open voice search modal
 */
function openVoiceSearch() {
    const modal = document.getElementById('voiceModal');
    if (!modal) return;
    
    modal.classList.add('active');
    
    if (typeof gsap !== 'undefined') {
        gsap.fromTo('.voice-modal-content',
            { scale: 0.8, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.7)' }
        );
    }
    
    startVoiceRecognition();
}

/**
 * Close voice search modal
 */
function closeVoiceSearch() {
    const modal = document.getElementById('voiceModal');
    if (!modal) return;
    
    if (typeof gsap !== 'undefined') {
        gsap.to('.voice-modal-content', {
            scale: 0.8,
            opacity: 0,
            duration: 0.2,
            ease: 'power2.in',
            onComplete: () => {
                modal.classList.remove('active');
            }
        });
    } else {
        modal.classList.remove('active');
    }
    
    stopVoiceRecognition();
}

let recognition = null;

/**
 * Start voice recognition
 */
function startVoiceRecognition() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        const statusText = document.getElementById('voiceStatus');
        if (statusText) {
            statusText.textContent = 'Voice search is not supported in your browser';
        }
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'id-ID';
    
    const statusText = document.getElementById('voiceStatus');
    const voiceText = document.getElementById('voiceText');
    
    recognition.onstart = () => {
        if (statusText) statusText.textContent = 'Listening...';
    };
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (voiceText) voiceText.textContent = transcript;
        
        if (event.results[0].isFinal) {
            setTimeout(() => {
                closeVoiceSearch();
                const searchInput = document.getElementById('searchInput');
                if (searchInput) {
                    searchInput.value = transcript;
                    document.getElementById('searchForm').dispatchEvent(new Event('submit'));
                }
            }, 500);
        }
    };
    
    recognition.onerror = (event) => {
        if (statusText) statusText.textContent = 'Error: ' + event.error;
    };
    
    recognition.onend = () => {
        if (statusText && statusText.textContent === 'Listening...') {
            statusText.textContent = 'Click to try again';
        }
    };
    
    recognition.start();
}

/**
 * Stop voice recognition
 */
function stopVoiceRecognition() {
    if (recognition) {
        recognition.stop();
        recognition = null;
    }
}

// ============================================
// IMAGE SEARCH
// ============================================

/**
 * Open image search modal
 */
function openImageSearch() {
    const modal = document.getElementById('imageModal');
    if (!modal) return;
    
    modal.classList.add('active');
    
    if (typeof gsap !== 'undefined') {
        gsap.fromTo('.image-modal-content',
            { scale: 0.8, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.7)' }
        );
    }
}

/**
 * Close image search modal
 */
function closeImageSearch() {
    const modal = document.getElementById('imageModal');
    if (!modal) return;
    
    if (typeof gsap !== 'undefined') {
        gsap.to('.image-modal-content', {
            scale: 0.8,
            opacity: 0,
            duration: 0.2,
            ease: 'power2.in',
            onComplete: () => {
                modal.classList.remove('active');
            }
        });
    } else {
        modal.classList.remove('active');
    }
}

/**
 * Handle image file selection
 */
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        closeImageSearch();
        alert('Image search feature coming soon! Selected: ' + file.name);
    }
}

// ============================================
// AI MODE
// ============================================

/**
 * Toggle AI mode
 */
function toggleAiMode() {
    aiModeEnabled = !aiModeEnabled;
    const aiBtn = document.getElementById('aiModeBtn');
    
    if (aiBtn) {
        if (aiModeEnabled) {
            aiBtn.classList.add('active');
        } else {
            aiBtn.classList.remove('active');
        }
        
        if (typeof gsap !== 'undefined') {
            gsap.to(aiBtn, {
                scale: 1.1,
                duration: 0.1,
                yoyo: true,
                repeat: 1,
                ease: 'power2.out'
            });
        }
    }
}

// ============================================
// PAGINATION
// ============================================

/**
 * Render pagination controls
 */
function renderPagination(total, current, container) {
    if (!container) return;
    
    const itemsPerPage = searchData?.pagination?.itemsPerPage || 6;
    totalPages = Math.ceil(total / itemsPerPage);
    currentPage = current;
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '';
    
    html += `
        <button 
            class="pagination-btn px-4 py-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300 ${currentPage === 1 ? 'disabled opacity-50' : ''}"
            onclick="goToPage(${currentPage - 1})"
            ${currentPage === 1 ? 'disabled' : ''}
        >
            <i class="fas fa-chevron-left mr-1"></i> Prev
        </button>
    `;
    
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    if (startPage > 1) {
        html += `
            <button class="pagination-btn px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg" onclick="goToPage(1)">1</button>
        `;
        if (startPage > 2) {
            html += `<span class="px-2 text-gray-400">...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        html += `
            <button 
                class="pagination-btn px-4 py-2 rounded-lg transition-all duration-300 ${i === currentPage ? 'active bg-blue-500 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}"
                onclick="goToPage(${i})"
            >
                ${i}
            </button>
        `;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            html += `<span class="px-2 text-gray-400">...</span>`;
        }
        html += `
            <button class="pagination-btn px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg" onclick="goToPage(${totalPages})">${totalPages}</button>
        `;
    }
    
    html += `
        <button 
            class="pagination-btn px-4 py-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-300 ${currentPage === totalPages ? 'disabled opacity-50' : ''}"
            onclick="goToPage(${currentPage + 1})"
            ${currentPage === totalPages ? 'disabled' : ''}
        >
            Next <i class="fas fa-chevron-right ml-1"></i>
        </button>
    `;
    
    container.innerHTML = html;
}

/**
 * Navigate to a specific page
 */
function goToPage(page) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    
    const query = getQueryParam('q');
    const aiParam = getQueryParam('ai') === 'true' ? '&ai=true' : '';
    
    window.location.href = `results.html?q=${encodeURIComponent(query)}&page=${page}${aiParam}`;
}

/**
 * Get paginated results
 */
function getPaginatedResults(results, page) {
    const itemsPerPage = searchData?.pagination?.itemsPerPage || 6;
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    
    return results.slice(startIndex, endIndex);
}

// ============================================
// RESULTS PAGE FUNCTIONS
// ============================================

/**
 * Render search results
 */
function renderResults() {
    const query = getQueryParam('q');
    const page = parseInt(getQueryParam('page')) || 1;
    const container = document.getElementById('resultsContainer');
    const resultsInfo = document.getElementById('resultsInfo');
    const searchInput = document.getElementById('searchInput');
    const paginationContainer = document.getElementById('pagination');
    
    if (!container || !searchData) return;
    
    if (query) {
        if (searchInput) searchInput.value = query;
        
        currentResults = searchInData(query);
        const paginatedResults = getPaginatedResults(currentResults, page);
        
        const aiMode = getQueryParam('ai') === 'true';
        const aiText = aiMode ? ' (AI Mode)' : '';
        
        if (resultsInfo) {
            resultsInfo.innerHTML = `
                Showing <strong>${paginatedResults.length}</strong> of <strong>${currentResults.length}</strong> results 
                for "<strong class="text-blue-500 dark:text-blue-400">${escapeHtml(query)}</strong>"${aiText}
                <span class="text-gray-400">(0.42 seconds)</span>
            `;
        }
        
        if (paginatedResults.length > 0) {
            container.innerHTML = paginatedResults.map((result, index) => `
                <article class="result-item bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300 opacity-0" data-index="${index}">
                    <div class="mb-1 flex items-center gap-2">
                        <i class="fas fa-globe text-green-500 text-xs"></i>
                        <span class="text-xs text-green-600 dark:text-green-400 font-mono">${result.url}</span>
                    </div>
                    <h2 class="mb-2">
                        <a href="#" class="text-lg md:text-xl text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline font-medium transition-colors">
                            ${escapeHtml(result.title)}
                        </a>
                    </h2>
                    <p class="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                        ${highlightKeyword(result.snippet, query)}
                    </p>
                </article>
            `).join('');
            
            if (typeof gsap !== 'undefined') {
                gsap.set('.result-item', { y: 20 });
                gsap.to('.result-item', {
                    opacity: 1,
                    y: 0,
                    duration: 0.5,
                    stagger: 0.1,
                    ease: 'power3.out',
                    delay: 0.2
                });
            }
        } else {
            container.innerHTML = `
                <div class="text-center py-12">
                    <i class="fas fa-search text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
                    <h2 class="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No Results Found</h2>
                    <p class="text-gray-500 dark:text-gray-400">Try different keywords or check your spelling.</p>
                </div>
            `;
        }
        
        renderPagination(currentResults.length, page, paginationContainer);
        
    } else {
        if (resultsInfo) resultsInfo.innerHTML = 'Please enter a search query to see results.';
        container.innerHTML = `
            <div class="text-center py-12">
                <i class="fas fa-search text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
                <h2 class="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No Search Query</h2>
                <p class="text-gray-500 dark:text-gray-400">Enter a keyword in the search bar above to find results.</p>
                <a href="index.html" class="inline-flex items-center gap-2 mt-4 px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors">
                    <i class="fas fa-home"></i> Go to Home
                </a>
            </div>
        `;
        if (paginationContainer) paginationContainer.innerHTML = '';
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get URL parameter
 */
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Highlight keywords in text
 */
function highlightKeyword(text, keyword) {
    if (!keyword) return escapeHtml(text);
    
    const words = keyword.split(/\s+/).filter(w => w.length > 2);
    let result = escapeHtml(text);
    
    words.forEach(word => {
        const escapedWord = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedWord})`, 'gi');
        result = result.replace(regex, '<mark>$1</mark>');
    });
    
    return result;
}

/**
 * Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    
    await loadSearchData();
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearchSubmit);
    }
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            showSuggestions(e.target.value);
        }, 150));
        
        searchInput.addEventListener('keydown', handleKeyboardNavigation);
        
        searchInput.addEventListener('blur', () => {
            setTimeout(hideSuggestions, 200);
        });
        
        searchInput.addEventListener('focus', (e) => {
            if (e.target.value) {
                showSuggestions(e.target.value);
            }
        });
    }
    
    const voiceBtn = document.getElementById('voiceSearchBtn');
    if (voiceBtn) {
        voiceBtn.addEventListener('click', openVoiceSearch);
    }
    
    const voiceModal = document.getElementById('voiceModal');
    if (voiceModal) {
        voiceModal.addEventListener('click', (e) => {
            if (e.target === voiceModal) {
                closeVoiceSearch();
            }
        });
    }
    
    const imageBtn = document.getElementById('imageSearchBtn');
    if (imageBtn) {
        imageBtn.addEventListener('click', openImageSearch);
    }
    
    const imageModal = document.getElementById('imageModal');
    if (imageModal) {
        imageModal.addEventListener('click', (e) => {
            if (e.target === imageModal) {
                closeImageSearch();
            }
        });
    }
    
    const imageInput = document.getElementById('imageInput');
    if (imageInput) {
        imageInput.addEventListener('change', handleImageUpload);
    }
    
    const aiBtn = document.getElementById('aiModeBtn');
    if (aiBtn) {
        aiBtn.addEventListener('click', toggleAiMode);
        
        if (getQueryParam('ai') === 'true') {
            aiModeEnabled = true;
            aiBtn.classList.add('active');
        }
    }
    
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
            if (e.matches) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-navigation');
        }
    });
    
    document.addEventListener('mousedown', () => {
        document.body.classList.remove('keyboard-navigation');
    });
    
    if (window.location.pathname.includes('results.html')) {
        renderResults();
    }
});

window.goToPage = goToPage;
window.openVoiceSearch = openVoiceSearch;
window.closeVoiceSearch = closeVoiceSearch;
window.openImageSearch = openImageSearch;
window.closeImageSearch = closeImageSearch;
window.toggleAiMode = toggleAiMode;
