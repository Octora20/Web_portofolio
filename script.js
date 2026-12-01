/* ==================== SHOW / HIDE MOBILE MENU ==================== */
const navMenu = document.getElementById('navMenu'),
      navToggle = document.getElementById('navToggle'),
      navClose = document.getElementById('navClose');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.add('show-menu');
    });
}

if (navClose) {
    navClose.addEventListener('click', () => {
        navMenu.classList.remove('show-menu');
    });
}

const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(n => n.addEventListener('click', () => {
    if (navMenu) navMenu.classList.remove('show-menu');
}));

/* ==================== SCROLL PROGRESS BAR ==================== */
window.addEventListener('scroll', () => {
    const progressBar = document.getElementById('progressBar');
    if (!progressBar) return;
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        progressBar.style.width = `${progress}%`;
    }
});

/* ==================== ACTIVE LINK STATE ON SCROLL ==================== */
const sections = document.querySelectorAll('section[id]');

const scrollActive = () => {
    const scrollDown = window.scrollY;
    sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 90;
        const sectionId = current.getAttribute('id');
        const sectionsClass = document.querySelector(`.nav-menu a[href*="${sectionId}"]`);
        if (!sectionsClass) return;

        if (scrollDown > sectionTop && scrollDown <= sectionTop + sectionHeight) {
            sectionsClass.classList.add('active-link');
        } else {
            sectionsClass.classList.remove('active-link');
        }
    });
};
window.addEventListener('scroll', scrollActive);

/* ==================== RETRO OS THEME TOGGLE (CLASSIC / CRT DARK) ==================== */
const themeButton = document.getElementById('themeToggle');
const darkTheme = 'dark-theme';
const lightTheme = 'light-theme';

const selectedTheme = localStorage.getItem('selected-theme');
if (selectedTheme === darkTheme) {
    document.body.classList.remove(lightTheme);
    document.body.classList.add(darkTheme);
} else {
    document.body.classList.remove(darkTheme);
    document.body.classList.add(lightTheme);
}

if (themeButton) {
    themeButton.addEventListener('click', () => {
        if (document.body.classList.contains(darkTheme)) {
            document.body.classList.replace(darkTheme, lightTheme);
            localStorage.setItem('selected-theme', lightTheme);
        } else {
            document.body.classList.replace(lightTheme, darkTheme);
            localStorage.setItem('selected-theme', darkTheme);
        }
    });
}

/* ==================== RETRO OS WINDOW MANAGER & ALT+TAB SWITCHER ==================== */
(function initWindowManager() {
    const windows = document.querySelectorAll('.os-window:not(.alt-tab-panel)');
    const taskbarTabs = document.querySelectorAll('.taskbar-tab');
    const topNavLinks = document.querySelectorAll('.nav-link[data-window]');
    const startBtn = document.getElementById('startBtn');
    const startMenu = document.getElementById('startMenu');
    const restoreAllBtn = document.getElementById('restoreAllWindows');

    const altTabOverlay = document.getElementById('altTabOverlay');
    const altTabCards = Array.from(document.querySelectorAll('.alt-tab-card'));
    const altTabBtnTop = document.getElementById('altTabBtnTop');
    const altTabBtnTray = document.getElementById('altTabBtnTray');
    const altTabCloseBtn = document.getElementById('altTabCloseBtn');
    const altTabShowAllBtn = document.getElementById('altTabShowAllBtn');

    let topZIndex = 20;
    let altTabIndex = 0;

    // Default startup: Profile.exe + Cmd_Prompt.exe langsung terbuka, halaman lain jadi tab
    const defaultOpenIds = new Set(['win-home', 'win-terminal']);
    windows.forEach(w => {
        const wId = w.getAttribute('data-window-id');
        if (wId && !defaultOpenIds.has(wId)) {
            w.classList.add('tab-hidden');
        }
    });

    function revealInside(win) {
        if (!win) return;
        win.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale')
            .forEach(el => el.classList.add('revealed'));
    }

    function syncActiveIndicators(winId) {
        taskbarTabs.forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-window-target') === winId);
        });
        topNavLinks.forEach(link => {
            link.classList.toggle('active-link', link.getAttribute('data-window') === winId);
        });
    }

    function focusWindow(win) {
        if (!win) return;
        topZIndex += 1;
        win.style.zIndex = topZIndex;
        windows.forEach(w => w.classList.remove('active-window'));
        win.classList.add('active-window');
        const winId = win.getAttribute('data-window-id');
        if (winId) syncActiveIndicators(winId);
    }

    function switchToWindow(winId) {
        const targetWin = document.querySelector(`.os-window[data-window-id="${winId}"]`);
        if (!targetWin) return;

        windows.forEach(w => {
            if (w === targetWin) {
                w.classList.remove('tab-hidden', 'minimized');
            } else {
                w.classList.remove('maximized');
                w.classList.add('tab-hidden');
            }
        });

        revealInside(targetWin);
        focusWindow(targetWin);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (winId === 'win-terminal') {
            const cmdInput = document.getElementById('cmdInput');
            if (cmdInput) setTimeout(() => cmdInput.focus(), 120);
        }
        if (startMenu) startMenu.classList.remove('open');
    }

    function showAllWindows() {
        windows.forEach(w => {
            w.classList.remove('tab-hidden', 'minimized', 'maximized');
            w.style.transform = '';
            revealInside(w);
        });
        if (startMenu) startMenu.classList.remove('open');
        closeAltTab();
        focusWindow(windows[0]);
    }

    windows.forEach(win => {
        win.addEventListener('mousedown', () => focusWindow(win));

        const minBtn = win.querySelector('.win-min');
        const maxBtn = win.querySelector('.win-max');
        const closeBtn = win.querySelector('.win-close');
        const titlebar = win.querySelector('[data-drag-handle]');

        if (minBtn) {
            minBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                win.classList.remove('maximized');
                win.classList.add('minimized');
                const winId = win.getAttribute('data-window-id');
                taskbarTabs.forEach(tab => {
                    if (tab.getAttribute('data-window-target') === winId) {
                        tab.classList.remove('active');
                    }
                });
            });
        }

        if (maxBtn) {
            maxBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                win.classList.toggle('maximized');
                focusWindow(win);
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                win.classList.remove('maximized');
                win.classList.add('minimized');
            });
        }

        if (titlebar) {
            let isDragging = false;
            let startX = 0, startY = 0;
            let currentX = 0, currentY = 0;

            titlebar.addEventListener('mousedown', (e) => {
                if (e.target.closest('.window-controls') || win.classList.contains('maximized')) return;
                if (window.innerWidth <= 768) return;
                isDragging = true;
                focusWindow(win);
                startX = e.clientX - currentX;
                startY = e.clientY - currentY;
                e.preventDefault();
            });

            document.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                currentX = e.clientX - startX;
                currentY = e.clientY - startY;
                win.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
            });

            document.addEventListener('mouseup', () => {
                isDragging = false;
            });

            titlebar.addEventListener('dblclick', (e) => {
                if (e.target.closest('.window-controls')) return;
                win.classList.toggle('maximized');
                focusWindow(win);
            });
        }
    });

    // Taskbar tabs -> switch ke tab/jendela terkait
    taskbarTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const winId = tab.getAttribute('data-window-target');
            if (winId) switchToWindow(winId);
        });
    });

    // Desktop icons, Start menu items, Top Nav links, and CTA window links
    document.querySelectorAll('[data-open-window], [data-window]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            const winId = trigger.getAttribute('data-open-window') || trigger.getAttribute('data-window');
            if (winId) {
                e.preventDefault();
                switchToWindow(winId);
            }
        });
    });

    // Start Menu toggle
    if (startBtn && startMenu) {
        startBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            startMenu.classList.toggle('open');
        });

        document.addEventListener('click', (e) => {
            if (!startMenu.contains(e.target) && !startBtn.contains(e.target)) {
                startMenu.classList.remove('open');
            }
        });
    }

    if (restoreAllBtn) {
        restoreAllBtn.addEventListener('click', showAllWindows);
    }

    // ==================== ALT+TAB TASK SWITCHER ====================
    function highlightAltTabCard(idx) {
        if (!altTabCards.length) return;
        altTabIndex = ((idx % altTabCards.length) + altTabCards.length) % altTabCards.length;
        altTabCards.forEach((card, i) => {
            card.classList.toggle('selected', i === altTabIndex);
        });
    }

    let altTabOpenedByKey = false;

    function openAltTab(startNext = false, byKeyboard = false) {
        if (!altTabOverlay) return;
        altTabOpenedByKey = byKeyboard;
        const activeWin = document.querySelector('.os-window.active-window:not(.alt-tab-panel)');
        const activeId = activeWin ? activeWin.getAttribute('data-window-id') : 'win-home';
        const foundIdx = altTabCards.findIndex(c => c.getAttribute('data-switch-window') === activeId);
        altTabOverlay.classList.add('open');
        highlightAltTabCard(startNext ? (foundIdx + 1) : Math.max(0, foundIdx));
        if (window.octoPlayBeep) window.octoPlayBeep(820, 0.04);
    }

    function closeAltTab() {
        altTabOpenedByKey = false;
        if (altTabOverlay) altTabOverlay.classList.remove('open');
    }

    function confirmAltTab() {
        const selectedCard = altTabCards[altTabIndex];
        closeAltTab();
        if (selectedCard) {
            const winId = selectedCard.getAttribute('data-switch-window');
            if (winId) switchToWindow(winId);
        }
    }

    if (altTabBtnTop) altTabBtnTop.addEventListener('click', () => openAltTab(false, false));
    if (altTabBtnTray) altTabBtnTray.addEventListener('click', () => openAltTab(false, false));
    if (altTabCloseBtn) altTabCloseBtn.addEventListener('click', closeAltTab);
    if (altTabShowAllBtn) altTabShowAllBtn.addEventListener('click', showAllWindows);

    if (altTabOverlay) {
        altTabOverlay.addEventListener('click', (e) => {
            if (e.target === altTabOverlay) closeAltTab();
        });
    }

    altTabCards.forEach((card, i) => {
        card.addEventListener('click', () => {
            highlightAltTabCard(i);
            confirmAltTab();
        });
    });

    // Keyboard shortcut: Alt+Q atau Ctrl+Space (dan Alt+Tab jika tidak dicegat OS)
    document.addEventListener('keydown', (e) => {
        const isOpen = altTabOverlay && altTabOverlay.classList.contains('open');

        if ((e.altKey && e.key.toLowerCase() === 'q') || (e.ctrlKey && e.code === 'Space') || (e.altKey && e.key === 'Tab')) {
            e.preventDefault();
            if (!isOpen) {
                openAltTab(true, true);
            } else {
                altTabOpenedByKey = true;
                highlightAltTabCard(altTabIndex + (e.shiftKey ? -1 : 1));
            }
            return;
        }

        if (!isOpen) return;

        if (e.key === 'ArrowRight' || e.key === 'Tab') {
            e.preventDefault();
            highlightAltTabCard(altTabIndex + 1);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            highlightAltTabCard(altTabIndex - 1);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            confirmAltTab();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            closeAltTab();
        }
    });

    // Saat Alt atau Ctrl dilepas, langsung masuk ke tab yang sedang disorot
    document.addEventListener('keyup', (e) => {
        if (!altTabOpenedByKey) return;
        if (!altTabOverlay || !altTabOverlay.classList.contains('open')) return;
        if (e.key === 'Alt' || e.key === 'Control') {
            confirmAltTab();
        }
    });

    // Live Taskbar Clock
    const clockEl = document.getElementById('taskbarClock');
    function updateClock() {
        if (!clockEl) return;
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        clockEl.textContent = `${hh}:${mm}`;
    }
    updateClock();
    setInterval(updateClock, 15000);
})();

/* ==================== PROJECT CATEGORY FILTER ==================== */
function applyProjectFilter(filterValue) {
    const currentCards = document.querySelectorAll('.project-card');
    currentCards.forEach(card => {
        const cardCat = (card.getAttribute('data-category') || '').toLowerCase();
        const matches = filterValue === 'all' ||
                        cardCat.includes(filterValue) ||
                        (filterValue === 'web' && (cardCat.includes('web') || !cardCat.includes('mobile'))) ||
                        (filterValue === 'mobile' && (cardCat.includes('mobile') || cardCat.includes('android') || cardCat.includes('flutter')));

        if (matches) {
            card.style.display = 'flex';
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            }, 10);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.92)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 200);
        }
    });
}

function initCategoryFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const filterValue = button.getAttribute('data-filter');
            applyProjectFilter(filterValue);
        });
    });
}
initCategoryFilters();

/* ==================== TYPEWRITER TEXT EFFECT ==================== */
const typewriterWords = ['Front-End Developer', 'Mobile Developer', 'UI/UX Enthusiast'];
let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typewriterElem = document.getElementById('heroRole');

function typeEffect() {
    if (!typewriterElem) return;
    const currentWord = typewriterWords[wordIndex];

    if (isDeleting) {
        typewriterElem.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typewriterElem.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
    }

    let typeSpeed = isDeleting ? 45 : 90;

    if (!isDeleting && charIndex === currentWord.length) {
        typeSpeed = 2200;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % typewriterWords.length;
        typeSpeed = 400;
    }

    setTimeout(typeEffect, typeSpeed);
}
typeEffect();

/* ==================== CONTACT FORM HANDLER (FIRESTORE SYNC) ==================== */
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = contactForm.querySelector('.btn-submit');
        const originalBtnHTML = submitBtn.innerHTML;
        const nameVal = document.getElementById('name').value.trim();
        const emailVal = document.getElementById('email').value.trim();
        const messageVal = document.getElementById('message').value.trim();

        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Mengirim... <i class="fa-solid fa-circle-notch fa-spin"></i>';

        try {
            if (typeof db !== 'undefined') {
                await db.collection('messages').add({
                    name: nameVal,
                    email: emailVal,
                    message: messageVal,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }

            formFeedback.innerText = 'Terima kasih! Pesan Anda telah berhasil dikirim.';
            formFeedback.className = 'form-feedback success';
            formFeedback.style.display = 'block';
            contactForm.reset();
        } catch (error) {
            console.error('Error saving message to Firestore:', error);
            formFeedback.innerText = 'Pesan terkirim (Mode Offline / Simulasi).';
            formFeedback.className = 'form-feedback success';
            formFeedback.style.display = 'block';
            contactForm.reset();
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;

            setTimeout(() => {
                formFeedback.style.display = 'none';
            }, 5000);
        }
    });
}

/* ==================== SCROLL REVEAL OBSERVER ==================== */
const initScrollReveal = () => {
    const revealElements = document.querySelectorAll(
        '.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale'
    );

    if (!('IntersectionObserver' in window)) {
        revealElements.forEach(el => el.classList.add('revealed'));
        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        threshold: 0.08,
        rootMargin: '0px 0px -20px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initScrollReveal();
        syncFirestoreProjects();
        syncFirestoreProfile();
    });
} else {
    initScrollReveal();
    syncFirestoreProjects();
    syncFirestoreProfile();
}

/* ==================== DYNAMIC FIRESTORE PROJECTS SYNC ==================== */
function syncFirestoreProjects() {
    if (typeof db === 'undefined') {
        console.warn('Firebase db is not defined. Ensure firebase-config.js is loaded.');
        return;
    }

    const projectsContainer = document.getElementById('projectsContainer');
    if (!projectsContainer) return;

    db.collection('projects').onSnapshot((snapshot) => {
        if (!snapshot.empty) {
            let projects = [];
            snapshot.forEach(doc => {
                projects.push({ id: doc.id, ...doc.data() });
            });

            projects.sort((a, b) => {
                const timeA = a.createdAt ? (a.createdAt.toMillis ? a.createdAt.toMillis() : (a.createdAt.seconds || 0)) : 0;
                const timeB = b.createdAt ? (b.createdAt.toMillis ? b.createdAt.toMillis() : (b.createdAt.seconds || 0)) : 0;
                return timeB - timeA;
            });

            let html = '';
            projects.forEach((data, index) => {
                const tagsHtml = (data.tags || []).map(t => `<span>${t}</span>`).join('');
                const delayClass = `delay-${(index % 3) + 1}`;

                const imgMarkup = data.imageUrl
                    ? `<img src="${data.imageUrl}" alt="${data.title}" class="project-img-thumb" onerror="this.outerHTML='<div class=\\'project-img-placeholder gradient-project-${(index % 2) + 1}\\'><i class=\\'fa-solid fa-code project-icon\\'></i></div>'">`
                    : `<div class="project-img-placeholder gradient-project-${(index % 2) + 1}">
                            <i class="fa-solid fa-code project-icon"></i>
                       </div>`;

                const categoryAttr = (data.category || 'web').toLowerCase().includes('mobile') ? 'mobile' : 'web';

                html += `
                    <div class="project-card retro-panel scroll-reveal-scale revealed ${delayClass}" data-category="${categoryAttr}">
                        <div class="project-img-wrapper">
                            ${imgMarkup}
                        </div>
                        <div class="project-info">
                            <span class="project-category">${data.category || 'Aplikasi Web'}</span>
                            <h3 class="project-title">${data.title}</h3>
                            <p class="project-description">${data.description || ''}</p>
                            <div class="project-tags">
                                ${tagsHtml}
                            </div>
                            <div class="project-links">
                                ${data.githubUrl ? `<a href="${data.githubUrl}" target="_blank" rel="noopener noreferrer" aria-label="GitHub Sumber Proyek"><i class="fa-brands fa-github"></i> Repo</a>` : ''}
                                ${data.demoUrl ? `<a href="${data.demoUrl}" target="_blank" rel="noopener noreferrer" aria-label="Demo Langsung Proyek"><i class="fa-solid fa-arrow-up-right-from-square"></i> Demo</a>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            });
            projectsContainer.innerHTML = html;

            const activeFilterBtn = document.querySelector('.filter-btn.active');
            if (activeFilterBtn) {
                applyProjectFilter(activeFilterBtn.getAttribute('data-filter'));
            }
        }
    }, (error) => {
        console.error('Firestore snapshot error on portfolio:', error);
    });
}

/* ==================== DYNAMIC FIRESTORE PROFILE SYNC ==================== */
function syncFirestoreProfile() {
    if (typeof db === 'undefined') return;

    db.collection('settings').doc('profile').onSnapshot((doc) => {
        if (!doc.exists) return;
        const data = doc.data();

        const heroName = document.getElementById('heroName');
        const heroRole = document.getElementById('heroRole');
        const heroDescription = document.getElementById('heroDescription');
        const heroAvatarImg = document.getElementById('heroAvatarImg');
        const heroCodeSnippet = document.getElementById('heroCodeSnippet');

        if (data.name && heroName) heroName.textContent = data.name.split(' ')[0] || data.name;
        if (data.role && heroRole) heroRole.textContent = data.role;
        if (data.heroDesc && heroDescription) heroDescription.textContent = data.heroDesc;
        if (data.avatarUrl && heroAvatarImg) heroAvatarImg.src = data.avatarUrl;

        if (heroCodeSnippet && data.name) {
            const skillsFormatted = (data.skills || ['React', 'JavaScript', 'Laravel', 'Flutter'])
                .map(s => `    <span class="string">'${s}'</span>`).join(',\n');

            heroCodeSnippet.innerHTML = `<span class="keyword">const</span> developer = {
  name: <span class="string">'${data.name}'</span>,
  role: <span class="string">'${data.role || 'Front-End & Mobile Dev'}'</span>,
  education: <span class="string">'${data.education || 'Informatics ITATS'}'</span>,
  skills: [
${skillsFormatted}
  ],
  passion: <span class="string">'Interactive UI/UX'</span>
};`;
        }

        const statLangNum = document.getElementById('statLangNum');
        const statToolsNum = document.getElementById('statToolsNum');
        const statExpNum = document.getElementById('statExpNum');

        if (data.statLang && statLangNum) statLangNum.textContent = data.statLang;
        if (data.statTools && statToolsNum) statToolsNum.textContent = data.statTools;
        if (data.statExp && statExpNum) statExpNum.textContent = data.statExp;

        const aboutBio1 = document.getElementById('aboutBio1');
        if (data.bioAbout && aboutBio1) aboutBio1.textContent = data.bioAbout;
    }, (error) => {
        console.warn('Profile sync snapshot note:', error);
    });
}

/* ==================== 8-BIT RETRO SOUND EFFECTS (WEB AUDIO) ==================== */
(function initRetroSound() {
    const soundBtn = document.getElementById('soundToggle');
    let soundEnabled = localStorage.getItem('octo-os-sound') !== 'muted';
    let audioCtx = null;

    function updateSoundIcon() {
        if (!soundBtn) return;
        soundBtn.classList.toggle('muted', !soundEnabled);
        soundBtn.innerHTML = soundEnabled
            ? '<i class="fa-solid fa-volume-high"></i>'
            : '<i class="fa-solid fa-volume-xmark"></i>';
    }
    updateSoundIcon();

    function playBeep(freq = 660, duration = 0.045, type = 'square') {
        if (!soundEnabled) return;
        try {
            if (!audioCtx) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (!Ctx) return;
                audioCtx = new Ctx();
            }
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (_) {}
    }

    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            localStorage.setItem('octo-os-sound', soundEnabled ? 'on' : 'muted');
            updateSoundIcon();
            if (soundEnabled) playBeep(880, 0.06);
        });
    }

    document.addEventListener('click', (e) => {
        if (e.target.closest('.os-btn, .win-btn, .desktop-icon, .taskbar-tab, .start-item, .context-item')) {
            playBeep(720, 0.035, 'square');
        }
    });

    window.octoPlayBeep = playBeep;
})();

/* ==================== INTERACTIVE CMD_PROMPT.EXE ==================== */
(function initInteractiveTerminal() {
    const cmdForm = document.getElementById('cmdForm');
    const cmdInput = document.getElementById('cmdInput');
    const cmdOutput = document.getElementById('cmdOutput');
    const cmdScreen = document.getElementById('cmdScreen');
    const cmdChips = document.querySelectorAll('.cmd-chip');

    if (!cmdForm || !cmdInput || !cmdOutput) return;

    function appendLine(text, cls = '') {
        const div = document.createElement('div');
        div.className = `cmd-line ${cls}`.trim();
        div.textContent = text;
        cmdOutput.appendChild(div);
        if (cmdScreen) cmdScreen.scrollTop = cmdScreen.scrollHeight;
    }

    function runCommand(rawCmd) {
        const cmd = rawCmd.trim().toLowerCase();
        if (!cmd) return;

        appendLine(`C:\\OCTO_OS> ${rawCmd}`, 'cmd-success');

        switch (cmd) {
            case 'help':
                appendLine('Perintah yang tersedia:', 'cmd-info');
                appendLine('  whoami    - Info singkat tentang Yohan');
                appendLine('  skills    - Daftar keahlian & persentase');
                appendLine('  projects  - Daftar proyek unggulan');
                appendLine('  contact   - Info kontak & buka Send_Mail.exe');
                appendLine('  theme     - Ganti tema Classic Teal <-> CRT Dark');
                appendLine('  matrix    - Jalankan simulasi CRT matrix');
                appendLine('  date      - Tampilkan tanggal & waktu sistem');
                appendLine('  clear     - Bersihkan layar terminal');
                break;

            case 'whoami':
                appendLine('Nama      : Yohan Octora Ramadhani', 'cmd-info');
                appendLine('Role      : Front-End & Mobile Developer');
                appendLine('Kampus    : Teknik Informatika - ITATS Surabaya');
                appendLine('Fokus     : React.js, Laravel, Flutter, React Native');
                break;

            case 'skills':
                appendLine('[WEB]    HTML/CSS [#########.] 90%', 'cmd-success');
                appendLine('[WEB]    PHP/Laravel [########..] 80%', 'cmd-success');
                appendLine('[WEB]    JavaScript [#######...] 75%', 'cmd-success');
                appendLine('[WEB]    React.js [######....] 60%', 'cmd-info');
                appendLine('[MOBILE] React Native [######....] 60%', 'cmd-info');
                appendLine('[MOBILE] Flutter [###.......] 30%', 'cmd-warn');
                break;

            case 'projects':
                appendLine('1. Dealer Management System Dashboard (Laravel, PHP, MySQL)', 'cmd-info');
                appendLine('2. RumahSewaBL - Rental Platform (React.js, Tailwind)', 'cmd-info');
                appendLine('Membuka jendela C:\\Projects\\...', 'cmd-success');
                const projBtn = document.querySelector('[data-open-window="win-projects"]');
                if (projBtn) projBtn.click();
                break;

            case 'contact':
                appendLine('Email  : yohanoctora04@gmail.com', 'cmd-info');
                appendLine('Lokasi : Surabaya, Indonesia');
                appendLine('Membuka Send_Mail.exe...', 'cmd-success');
                const mailBtn = document.querySelector('[data-open-window="win-contact"]');
                if (mailBtn) mailBtn.click();
                break;

            case 'theme':
                const themeBtn = document.getElementById('themeToggle');
                if (themeBtn) themeBtn.click();
                appendLine('Tema Retro OS berhasil diganti!', 'cmd-warn');
                break;

            case 'date':
            case 'ver':
                appendLine(`OctoOS 98 [Version 4.10.2026] | ${new Date().toLocaleString('id-ID')}`, 'cmd-info');
                break;

            case 'matrix':
                appendLine('01001111 01100011 01110100 01101111 01001111 01010011', 'cmd-success');
                appendLine('>> ACCESS GRANTED: STARTING MATRIX RAIN... <<', 'cmd-warn');
                if (window.octoPlayBeep) window.octoPlayBeep(1040, 0.08);
                if (window.startMatrixRain) window.startMatrixRain();
                break;

            case 'clear':
            case 'cls':
                cmdOutput.innerHTML = '';
                break;

            default:
                appendLine(`'${cmd}' is not recognized as an internal command. Ketik 'help'.`, 'cmd-error');
        }
    }

    cmdForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = cmdInput.value;
        cmdInput.value = '';
        runCommand(val);
    });

    cmdChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const cmd = chip.getAttribute('data-cmd');
            runCommand(cmd);
            cmdInput.focus();
        });
    });
})();

/* ==================== DESKTOP RIGHT-CLICK CONTEXT MENU ==================== */
(function initDesktopContextMenu() {
    const ctxMenu = document.getElementById('desktopContextMenu');
    if (!ctxMenu) return;

    document.addEventListener('contextmenu', (e) => {
        if (e.target.closest('input, textarea, a')) return;
        e.preventDefault();
        const x = Math.min(e.clientX, window.innerWidth - 230);
        const y = Math.min(e.clientY, window.innerHeight - 190);
        ctxMenu.style.left = `${x}px`;
        ctxMenu.style.top = `${y}px`;
        ctxMenu.classList.add('open');
    });

    document.addEventListener('click', () => {
        ctxMenu.classList.remove('open');
    });

    ctxMenu.querySelectorAll('.context-item').forEach(item => {
        item.addEventListener('click', () => {
            const action = item.getAttribute('data-ctx-action');
            if (action === 'terminal') {
                const btn = document.querySelector('[data-open-window="win-terminal"]');
                if (btn) btn.click();
            } else if (action === 'theme') {
                const tBtn = document.getElementById('themeToggle');
                if (tBtn) tBtn.click();
            } else if (action === 'restore') {
                const rBtn = document.getElementById('restoreAllWindows');
                if (rBtn) rBtn.click();
            } else if (action === 'refresh') {
                document.body.style.opacity = '0.7';
                setTimeout(() => { document.body.style.opacity = '1'; }, 120);
            }
            ctxMenu.classList.remove('open');
        });
    });
})();

/* ==================== MATRIX RAIN OVERLAY ==================== */
(function initMatrixRain() {
    const overlay = document.getElementById('matrixOverlay');
    const canvas = document.getElementById('matrixCanvas');
    if (!overlay || !canvas) return;

    const ctx = canvas.getContext('2d');
    const chars = '01OCTOOSYOHANITATSアイウエオカキクケコサシスセソ0123456789ABCDEF';
    const fontSize = 16;
    let columns = 0;
    let drops = [];
    let timerId = null;

    function setupCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        columns = Math.floor(canvas.width / fontSize);
        drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -20));
    }

    function drawFrame() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#39ff14';
        ctx.font = `${fontSize}px "Fira Code", monospace`;

        for (let i = 0; i < drops.length; i++) {
            const char = chars[Math.floor(Math.random() * chars.length)];
            const x = i * fontSize;
            const y = drops[i] * fontSize;
            ctx.fillText(char, x, y);

            if (y > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i] += 1;
        }
    }

    function stopMatrix() {
        overlay.classList.remove('active');
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
    }

    window.startMatrixRain = function () {
        setupCanvas();
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        overlay.classList.add('active');
        if (timerId) clearInterval(timerId);
        timerId = setInterval(drawFrame, 40);
    };

    overlay.addEventListener('click', stopMatrix);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            stopMatrix();
        }
    });
    window.addEventListener('resize', () => {
        if (overlay.classList.contains('active')) setupCanvas();
    });
})();
