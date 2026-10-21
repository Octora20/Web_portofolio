/* ==================== SHOW MENU ==================== */
const navMenu = document.getElementById('navMenu'),
      navToggle = document.getElementById('navToggle'),
      navClose = document.getElementById('navClose')

if(navToggle){
    navToggle.addEventListener('click', () => {
        navMenu.classList.add('show-menu')
    })
}

if(navClose){
    navClose.addEventListener('click', () => {
        navMenu.classList.remove('show-menu')
    })
}

/* ==================== REMOVE MENU ON LINK CLICK ==================== */
const navLink = document.querySelectorAll('.nav-link')

const linkAction = () => {
    const navMenu = document.getElementById('navMenu')
    navMenu.classList.remove('show-menu')
}
navLink.forEach(n => n.addEventListener('click', linkAction))

/* ==================== SCROLL HEADER EFFECT ==================== */
const scrollHeader = () => {
    const header = document.getElementById('header')
    if(window.scrollY >= 50) {
        document.querySelector('.header').classList.add('scroll-header');
    } else {
        document.querySelector('.header').classList.remove('scroll-header');
    }
}
window.addEventListener('scroll', scrollHeader)

/* ==================== SCROLL PROGRESS BAR ==================== */
window.addEventListener('scroll', () => {
    const progressBar = document.getElementById('progressBar');
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        progressBar.style.width = `${progress}%`;
    }
});

/* ==================== ACTIVE LINK STATE ON SCROLL ==================== */
const sections = document.querySelectorAll('section[id]')

const scrollActive = () => {
    const scrollDown = window.scrollY

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight,
              sectionTop = current.offsetTop - 58,
              sectionId = current.getAttribute('id'),
              sectionsClass = document.querySelector('.nav-menu a[href*=' + sectionId + ']')

        if(scrollDown > sectionTop && scrollDown <= sectionTop + sectionHeight) {
            sectionsClass.classList.add('active-link')
        } else {
            sectionsClass.classList.remove('active-link')
        }
    })
}
window.addEventListener('scroll', scrollActive)

/* ==================== DARK LIGHT THEME ==================== */
const themeButton = document.getElementById('themeToggle')
const darkTheme = 'dark-theme'
const lightTheme = 'light-theme'

// Read selected theme from localStorage
const selectedTheme = localStorage.getItem('selected-theme')

// Check if user has selected a theme previously
if (selectedTheme) {
  document.body.className = selectedTheme
} else {
  // Default is dark-theme
  document.body.className = darkTheme
}

// Activate / deactivate the theme manually with the button
themeButton.addEventListener('click', () => {
    if (document.body.classList.contains(darkTheme)) {
        document.body.classList.replace(darkTheme, lightTheme)
        localStorage.setItem('selected-theme', lightTheme)
    } else {
        document.body.classList.replace(lightTheme, darkTheme)
        localStorage.setItem('selected-theme', darkTheme)
    }
})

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
            card.style.transform = 'scale(0.88)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 250);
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
        typeSpeed = 2200; // Pause at end of word
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % typewriterWords.length;
        typeSpeed = 400; // Pause before typing next
    }

    setTimeout(typeEffect, typeSpeed);
}
typeEffect();

/* ==================== 3D INTERACTIVE TILT EFFECT ==================== */
function add3DTilt(element, maxTilt = 8) {
    if (!element) return;
    element.addEventListener('mousemove', (e) => {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -maxTilt;
        const rotateY = ((x - centerX) / centerX) * maxTilt;

        element.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-8px) scale(1.02)`;
    });

    element.addEventListener('mouseleave', () => {
        element.style.transform = '';
    });
}

const heroCard = document.querySelector('.hero-card');
if (heroCard) add3DTilt(heroCard, 6);

/* ==================== CUSTOM CURSOR LOGIC ==================== */
const cursor = document.querySelector('.custom-cursor');
const cursorDot = document.querySelector('.custom-cursor-dot');

if (cursor && cursorDot) {
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        cursorDot.style.left = e.clientX + 'px';
        cursorDot.style.top = e.clientY + 'px';
    });

    document.addEventListener('mouseover', (e) => {
        if (e.target.closest('a, button, .filter-btn, .skill-tag, .project-card, .contact-card, .stat-item, .stat-card')) {
            document.body.classList.add('hovering');
        } else {
            document.body.classList.remove('hovering');
        }
    });
}

/* ==================== CONTACT FORM HANDLER (FIRESTORE SYNC) ==================== */
const contactForm = document.getElementById('contactForm')
const formFeedback = document.getElementById('formFeedback')

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault()

        const submitBtn = contactForm.querySelector('.btn-submit')
        const originalBtnHTML = submitBtn.innerHTML
        const nameVal = document.getElementById('name').value.trim()
        const emailVal = document.getElementById('email').value.trim()
        const messageVal = document.getElementById('message').value.trim()

        // Disable button and show loading state
        submitBtn.disabled = true
        submitBtn.innerHTML = 'Mengirim... <i class="fa-solid fa-circle-notch fa-spin"></i>'

        try {
            // Jika Firebase sudah dikonfigurasi, simpan ke Firestore
            if (typeof db !== 'undefined') {
                await db.collection('messages').add({
                    name: nameVal,
                    email: emailVal,
                    message: messageVal,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                })
            }

            formFeedback.innerText = 'Terima kasih! Pesan Anda telah berhasil dikirim.'
            formFeedback.className = 'form-feedback success'
            formFeedback.style.display = 'block'
            contactForm.reset()
        } catch (error) {
            console.error('Error saving message to Firestore:', error)
            formFeedback.innerText = 'Pesan terkirim (Mode Offline / Simulasi).'
            formFeedback.className = 'form-feedback success'
            formFeedback.style.display = 'block'
            contactForm.reset()
        } finally {
            submitBtn.disabled = false
            submitBtn.innerHTML = originalBtnHTML

            setTimeout(() => {
                formFeedback.style.display = 'none'
            }, 5000)
        }
    })
}

/* ==================== SCROLL REVEAL OBSERVER ==================== */
const initScrollReveal = () => {
    const revealElements = document.querySelectorAll(
        '.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale'
    );

    if (!('IntersectionObserver' in window)) {
        // Fallback for older browsers
        revealElements.forEach(el => el.classList.add('revealed'));
        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Once revealed, unobserve to keep performance 60fps
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        threshold: 0.12, // Trigged when 12% of element is visible
        rootMargin: '0px 0px -40px 0px' // Slight offset so animation triggers naturally before hitting center
    });

    revealElements.forEach(el => revealObserver.observe(el));
};

// Initialize after DOM is ready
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

            // Sort by createdAt desc
            projects.sort((a, b) => {
                const timeA = a.createdAt ? (a.createdAt.toMillis ? a.createdAt.toMillis() : (a.createdAt.seconds || 0)) : 0;
                const timeB = b.createdAt ? (b.createdAt.toMillis ? b.createdAt.toMillis() : (b.createdAt.seconds || 0)) : 0;
                return timeB - timeA;
            });

            let html = '';
            projects.forEach((data, index) => {
                const tagsHtml = (data.tags || []).map(t => `<span>${t}</span>`).join('');
                const delayClass = `delay-${(index % 3) + 1}`;

                // Use image thumbnail if provided, otherwise fallback to styled gradient placeholder
                const imgMarkup = data.imageUrl
                    ? `<img src="${data.imageUrl}" alt="${data.title}" class="project-img-thumb" onerror="this.outerHTML='<div class=\\'project-img-placeholder gradient-project-${(index % 2) + 1}\\'><i class=\\'fa-solid fa-code project-icon\\'></i></div>'">`
                    : `<div class="project-img-placeholder gradient-project-${(index % 2) + 1}">
                            <i class="fa-solid fa-code project-icon"></i>
                       </div>`;

                const categoryAttr = (data.category || 'web').toLowerCase().includes('mobile') ? 'mobile' : 'web';

                html += `
                    <div class="project-card glass-panel scroll-reveal-scale revealed ${delayClass}" data-category="${categoryAttr}">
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
                                ${data.githubUrl ? `<a href="${data.githubUrl}" target="_blank" rel="noopener noreferrer" aria-label="GitHub Sumber Proyek"><i class="fa-brands fa-github"></i></a>` : ''}
                                ${data.demoUrl ? `<a href="${data.demoUrl}" target="_blank" rel="noopener noreferrer" aria-label="Demo Langsung Proyek"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            });
            projectsContainer.innerHTML = html;

            // Re-apply active category filter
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

        // 1. Hero Title & Name
        const heroName = document.getElementById('heroName');
        const heroRole = document.getElementById('heroRole');
        const heroDescription = document.getElementById('heroDescription');
        const heroAvatarImg = document.getElementById('heroAvatarImg');
        const heroCodeSnippet = document.getElementById('heroCodeSnippet');

        if (data.name && heroName) heroName.textContent = data.name.split(' ')[0] || data.name;
        if (data.role && heroRole) heroRole.textContent = data.role;
        if (data.heroDesc && heroDescription) heroDescription.textContent = data.heroDesc;
        if (data.avatarUrl && heroAvatarImg) heroAvatarImg.src = data.avatarUrl;

        // 2. Code Card Mockup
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

        // 3. Stats Pill
        const statLangNum = document.getElementById('statLangNum');
        const statToolsNum = document.getElementById('statToolsNum');
        const statExpNum = document.getElementById('statExpNum');

        if (data.statLang && statLangNum) statLangNum.textContent = data.statLang;
        if (data.statTools && statToolsNum) statToolsNum.textContent = data.statTools;
        if (data.statExp && statExpNum) statExpNum.textContent = data.statExp;

        // 4. About Bio
        const aboutBio1 = document.getElementById('aboutBio1');
        if (data.bioAbout && aboutBio1) aboutBio1.textContent = data.bioAbout;
    }, (error) => {
        console.warn('Profile sync snapshot note:', error);
    });
}



