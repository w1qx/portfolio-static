/**
 * RETRO TERMINAL PORTFOLIO - JAVASCRIPT
 * Handles boot sequence, file browser, and decode animations
 */

// ========================================
// CONFIGURATION
// ========================================

const CONFIG = {
    bootDelay: 50,           // Delay between boot lines (ms)
    loadingDuration: 2000,   // Loading bar duration (ms)
    decodeSpeed: 30,         // Decode animation speed (ms per character)
    decodeChars: '!@#$%^&*()_+-=[]{}|;:,.<>?/~`01',  // Characters for scramble effect
};

// Boot sequence text
const BOOT_SEQUENCE = [
    '████████████████████████████████████████',
    '  BIOS v2.1 - DevOps Systems Inc.',
    '████████████████████████████████████████',
    '',
    'Initializing system...',
    '',
    'Checking memory............... OK',
    'Loading kernel................ OK',
    'Mounting /dev/portfolio....... OK',
    '',
    'Starting services:',
    '  [OK] docker.service',
    '  [OK] kubernetes.service',
    '  [OK] github-actions.service',
    '  [OK] terraform.service',
    '  [OK] prometheus.service',
    '  [OK] nginx.service',
    '',
    'All systems operational.',
    '',
    '> Accessing file system...',
    ''
];

const LOADING_TEXT = `
┌─────────────────────────────────────┐
│     Loading waleed_portfolio...     │
└─────────────────────────────────────┘
`;

// ========================================
// DOM ELEMENTS
// ========================================

const elements = {
    bootScreen: null,
    bootText: null,
    fileBrowser: null,
    portfolioFile: null,
    loadingScreen: null,
    loadingText: null,
    loadingProgress: null,
    mainContent: null,
    projectCards: null,
};

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Cache DOM elements
    elements.bootScreen = document.getElementById('boot-screen');
    elements.bootText = document.getElementById('boot-text');
    elements.fileBrowser = document.getElementById('file-browser');
    elements.portfolioFile = document.getElementById('portfolio-file');
    elements.loadingScreen = document.getElementById('loading-screen');
    elements.loadingText = document.getElementById('loading-text');
    elements.loadingProgress = document.getElementById('loading-progress');
    elements.mainContent = document.getElementById('main-content');
    elements.projectCards = document.querySelectorAll('.project-card.decode-text');

    // Start boot sequence
    startBootSequence();
});

// ========================================
// BOOT SEQUENCE
// ========================================

async function startBootSequence() {
    let currentText = '';
    
    for (const line of BOOT_SEQUENCE) {
        // Type each character with a small delay for realism
        for (const char of line) {
            currentText += char;
            elements.bootText.textContent = currentText;
            await sleep(CONFIG.bootDelay / 3);
        }
        currentText += '\n';
        elements.bootText.textContent = currentText;
        await sleep(CONFIG.bootDelay * 2);
    }
    
    // Transition to file browser
    await sleep(500);
    transitionToFileBrowser();
}

function transitionToFileBrowser() {
    // Fade out boot screen
    elements.bootScreen.classList.remove('active');
    
    // Show file browser after transition
    setTimeout(() => {
        elements.fileBrowser.classList.add('active');
        setupFileBrowserEvents();
    }, 500);
}

// ========================================
// FILE BROWSER
// ========================================

function setupFileBrowserEvents() {
    // Focus the file for keyboard navigation
    elements.portfolioFile.focus();
    
    // Click handler
    elements.portfolioFile.addEventListener('click', openPortfolio);
    
    // Keyboard handler (Enter key)
    elements.portfolioFile.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPortfolio();
        }
    });
}

async function openPortfolio() {
    // Prevent double-clicks
    elements.portfolioFile.style.pointerEvents = 'none';
    
    // Add visual feedback
    elements.portfolioFile.style.transform = 'scale(0.95)';
    await sleep(100);
    elements.portfolioFile.style.transform = 'scale(1)';
    
    // Transition to loading screen
    elements.fileBrowser.classList.remove('active');
    
    setTimeout(() => {
        elements.loadingScreen.classList.add('active');
        elements.loadingText.textContent = LOADING_TEXT;
        startLoadingAnimation();
    }, 500);
}

// ========================================
// LOADING ANIMATION
// ========================================

function startLoadingAnimation() {
    const startTime = Date.now();
    const duration = CONFIG.loadingDuration;
    
    function updateProgress() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min((elapsed / duration) * 100, 100);
        
        elements.loadingProgress.style.width = `${progress}%`;
        
        if (progress < 100) {
            requestAnimationFrame(updateProgress);
        } else {
            // Loading complete - show main content
            setTimeout(showMainContent, 300);
        }
    }
    
    requestAnimationFrame(updateProgress);
}

function showMainContent() {
    // Hide loading screen
    elements.loadingScreen.classList.remove('active');
    
    // Show main content
    setTimeout(() => {
        elements.mainContent.classList.remove('hidden');
        
        // Setup scroll-triggered decode animations
        setupDecodeAnimations();
        
        // Smooth scroll to top
        window.scrollTo(0, 0);
    }, 500);
}

// ========================================
// DECODE ANIMATION (Bash to Text)
// ========================================

function setupDecodeAnimations() {
    // Use Intersection Observer for performance
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.3
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                if (card.dataset.decoded === 'false') {
                    decodeProjectCard(card);
                    observer.unobserve(card);
                }
            }
        });
    }, observerOptions);
    
    // Observe all project cards
    elements.projectCards.forEach(card => {
        observer.observe(card);
    });
}

async function decodeProjectCard(card) {
    card.classList.add('decoding');
    card.dataset.decoded = 'true';
    
    const title = card.querySelector('.project-title');
    const description = card.querySelector('.project-description');
    
    const titleOriginal = title.dataset.original;
    const descOriginal = description.dataset.original;
    
    // Decode title and description simultaneously
    await Promise.all([
        decodeText(title, titleOriginal),
        decodeText(description, descOriginal)
    ]);
    
    card.classList.remove('decoding');
}

async function decodeText(element, targetText) {
    const chars = CONFIG.decodeChars;
    const length = targetText.length;
    let iterations = 0;
    const maxIterations = length * 2;
    
    return new Promise(resolve => {
        const interval = setInterval(() => {
            let decoded = '';
            
            for (let i = 0; i < length; i++) {
                if (i < iterations / 2) {
                    // Character is decoded
                    decoded += targetText[i];
                } else {
                    // Character is still scrambled
                    decoded += chars[Math.floor(Math.random() * chars.length)];
                }
            }
            
            element.textContent = decoded;
            iterations++;
            
            if (iterations >= maxIterations) {
                element.textContent = targetText;
                clearInterval(interval);
                resolve();
            }
        }, CONFIG.decodeSpeed);
    });
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ========================================
// PERFORMANCE OPTIMIZATIONS
// ========================================

// Pause animations when page is not visible
document.addEventListener('visibilitychange', () => {
    const badge = document.querySelector('.devops-badge');
    if (badge) {
        badge.style.animationPlayState = document.hidden ? 'paused' : 'running';
    }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
