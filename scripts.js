/**
 * EduSearch Portal - Main JavaScript
 * 
 * Features:
 * - Search form handling with redirect to results page
 * - Autocomplete suggestions with keyboard navigation
 * - Dark/Light mode toggle with localStorage persistence
 * - GSAP animations for smooth UI/UX
 * 
 * TEST INSTRUCTIONS:
 * 1. Type 'admission' in search bar and press Enter
 * 2. Use Arrow Up/Down to navigate suggestions
 * 3. Press Enter to select a suggestion
 * 4. Click theme toggle button to switch dark/light mode
 */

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
    
    // GSAP animation for smooth transition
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
        
        // Animate theme toggle button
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
        // Fallback without GSAP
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

// Static suggestions for autocomplete
const staticSuggestions = [
    'admission requirements',
    'school calendar 2025',
    'principal contact',
    'staff directory',
    'academic policies',
    'timetable',
    'departments',
    'fee structure',
    'exam schedule',
    'extracurricular activities'
];

let currentSuggestionIndex = -1;
let filteredSuggestions = [];

/**
 * Handle search form submission
 */
function handleSearchSubmit(e) {
    e.preventDefault();
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value.trim();
    
    if (query) {
        // GSAP exit animation
        if (typeof gsap !== 'undefined') {
            gsap.to('main', {
                opacity: 0,
                y: -20,
                duration: 0.3,
                ease: 'power2.in',
                onComplete: () => {
                    window.location.href = `results.html?q=${encodeURIComponent(query)}`;
                }
            });
        } else {
            window.location.href = `results.html?q=${encodeURIComponent(query)}`;
        }
    }
}

/**
 * Filter and display suggestions based on input
 */
function showSuggestions(query) {
    const suggestionsContainer = document.getElementById('suggestions');
    
    if (!query || query.length < 1) {
        hideSuggestions();
        return;
    }
    
    // Filter suggestions
    filteredSuggestions = staticSuggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 4);
    
    if (filteredSuggestions.length === 0) {
        hideSuggestions();
        return;
    }
    
    // Render suggestions
    suggestionsContainer.innerHTML = filteredSuggestions.map((suggestion, index) => `
        <div 
            class="suggestion-item px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-white transition-colors duration-200 flex items-center gap-3"
            data-index="${index}"
            role="option"
        >
            <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
            <span>${highlightMatch(suggestion, query)}</span>
        </div>
    `).join('');
    
    // Show suggestions with animation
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
    
    // Add click handlers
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
            
            // GSAP animation for active state
            if (typeof gsap !== 'undefined') {
                gsap.to(item, {
                    scale: 1.02,
                    duration: 0.1,
                    ease: 'power2.out'
                });
            }
        } else {
            item.classList.remove('active');
            
            if (typeof gsap !== 'undefined') {
                gsap.to(item, {
                    scale: 1,
                    duration: 0.1,
                    ease: 'power2.out'
                });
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
    
    // Trigger search
    document.getElementById('searchForm').dispatchEvent(new Event('submit'));
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme
    initTheme();
    
    // Theme toggle button
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Search form
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearchSubmit);
    }
    
    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        // Show suggestions on input
        searchInput.addEventListener('input', (e) => {
            showSuggestions(e.target.value);
        });
        
        // Keyboard navigation
        searchInput.addEventListener('keydown', handleKeyboardNavigation);
        
        // Hide suggestions on blur (with delay for click handling)
        searchInput.addEventListener('blur', () => {
            setTimeout(hideSuggestions, 200);
        });
        
        // Show suggestions on focus if there's input
        searchInput.addEventListener('focus', (e) => {
            if (e.target.value) {
                showSuggestions(e.target.value);
            }
        });
    }
    
    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
            if (e.matches) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        }
    });
    
    // Add focus styling for accessibility
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-navigation');
        }
    });
    
    document.addEventListener('mousedown', () => {
        document.body.classList.remove('keyboard-navigation');
    });
});

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Debounce function for performance optimization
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

/**
 * Check if element is in viewport
 */
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}
