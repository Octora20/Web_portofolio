/* ==================== ADMIN DASHBOARD LOGIC (FIREBASE) ==================== */

// Auth Elements
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const loginError = document.getElementById('loginError');
const btnLogout = document.getElementById('btnLogout');
const userEmailBadge = document.getElementById('userEmailBadge');

// Top Stats Elements
const statTotalProjects = document.getElementById('statTotalProjects');
const statTotalMessages = document.getElementById('statTotalMessages');
const statUnreadMessages = document.getElementById('statUnreadMessages');

// Tabs
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

// Projects
const projectsTableBody = document.getElementById('projectsTableBody');
const projectCount = document.getElementById('projectCount');
const btnOpenProjectModal = document.getElementById('btnOpenProjectModal');
const projectModal = document.getElementById('projectModal');
const btnCloseModal = document.getElementById('btnCloseModal');
const btnCancelModal = document.getElementById('btnCancelModal');
const projectForm = document.getElementById('projectForm');
const modalTitle = document.getElementById('modalTitle');
const projectSearchInput = document.getElementById('projectSearchInput');

// Project Inputs
const projectIdInput = document.getElementById('projectId');
const projectTitleInput = document.getElementById('projectTitleInput');
const projectCategoryInput = document.getElementById('projectCategoryInput');
const projectImageUrlInput = document.getElementById('projectImageUrlInput');
const thumbnailPreviewWrapper = document.getElementById('thumbnailPreviewWrapper');
const thumbnailPreviewImg = document.getElementById('thumbnailPreviewImg');
const projectTagsInput = document.getElementById('projectTagsInput');
const projectDescInput = document.getElementById('projectDescInput');
const projectGithubInput = document.getElementById('projectGithubInput');
const projectDemoInput = document.getElementById('projectDemoInput');

// Messages
const messagesTableBody = document.getElementById('messagesTableBody');
const messageCount = document.getElementById('messageCount');
const messageSearchInput = document.getElementById('messageSearchInput');

// Profile Form Elements
const profileSettingsForm = document.getElementById('profileSettingsForm');
const profileName = document.getElementById('profileName');
const profileRole = document.getElementById('profileRole');
const profileAvatarUrl = document.getElementById('profileAvatarUrl');
const profileEducation = document.getElementById('profileEducation');
const profileSkills = document.getElementById('profileSkills');
const profileHeroDesc = document.getElementById('profileHeroDesc');
const profileBioAbout = document.getElementById('profileBioAbout');
const statLang = document.getElementById('statLang');
const statTools = document.getElementById('statTools');
const statExp = document.getElementById('statExp');
const profileSaveFeedback = document.getElementById('profileSaveFeedback');

// Memory caches for searching
let cachedProjects = [];
let cachedMessages = [];

/* ==================== AUTH STATE LISTENER ==================== */
auth.onAuthStateChanged((user) => {
    if (user) {
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        userEmailBadge.textContent = user.email;
        loadProjects();
        loadMessages();
        loadProfileSettings();
    } else {
        loginSection.style.display = 'flex';
        dashboardSection.style.display = 'none';
    }
});

// Login Form Submit
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginError.style.display = 'none';
        const submitBtn = document.getElementById('btnLogin');
        const originalText = submitBtn.innerHTML;

        try {
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Memverifikasi... <i class="fa-solid fa-circle-notch fa-spin"></i>';
            await auth.signInWithEmailAndPassword(loginEmail.value.trim(), loginPassword.value);
            loginForm.reset();
        } catch (error) {
            loginError.textContent = error.message;
            loginError.style.display = 'block';
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });
}

// Logout
if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        auth.signOut();
    });
}

// Tab Switching
tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const tabTarget = document.getElementById(btn.getAttribute('data-tab'));
        if (tabTarget) tabTarget.classList.add('active');
    });
});

/* ==================== GOOGLE DRIVE LINK AUTO-CONVERTER ==================== */
function convertGDriveLink(url) {
    if (!url) return '';
    url = url.trim();
    // Check if it's a google drive URL
    const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
        return `https://lh3.googleusercontent.com/d/${match[1]}`;
    }
    return url;
}

/* ==================== THUMBNAIL LIVE PREVIEW ==================== */
if (projectImageUrlInput) {
    projectImageUrlInput.addEventListener('input', () => {
        let url = projectImageUrlInput.value.trim();
        const converted = convertGDriveLink(url);
        if (converted !== url) {
            projectImageUrlInput.value = converted;
            url = converted;
        }

        if (url) {
            thumbnailPreviewImg.src = url;
            thumbnailPreviewWrapper.style.display = 'block';
            thumbnailPreviewImg.onerror = () => {
                thumbnailPreviewWrapper.style.display = 'none';
            };
        } else {
            thumbnailPreviewWrapper.style.display = 'none';
        }
    });
}

if (profileAvatarUrl) {
    profileAvatarUrl.addEventListener('change', () => {
        profileAvatarUrl.value = convertGDriveLink(profileAvatarUrl.value);
    });
}

/* ==================== FIRESTORE: PROJECTS CRUD ==================== */
function loadProjects() {
    db.collection('projects').onSnapshot((snapshot) => {
        cachedProjects = [];
        snapshot.forEach((doc) => {
            cachedProjects.push({ id: doc.id, ...doc.data() });
        });

        // In-memory sort by createdAt desc
        cachedProjects.sort((a, b) => {
            const timeA = a.createdAt ? (a.createdAt.toMillis ? a.createdAt.toMillis() : (a.createdAt.seconds || 0)) : 0;
            const timeB = b.createdAt ? (b.createdAt.toMillis ? b.createdAt.toMillis() : (b.createdAt.seconds || 0)) : 0;
            return timeB - timeA;
        });

        projectCount.textContent = cachedProjects.length;
        if (statTotalProjects) statTotalProjects.textContent = cachedProjects.length;

        renderProjectsTable();
    }, (error) => {
        projectsTableBody.innerHTML = `<tr><td colspan="6" class="table-loading" style="color:#ef4444">Gagal memuat: ${error.message}</td></tr>`;
    });
}

function renderProjectsTable() {
    const query = (projectSearchInput ? projectSearchInput.value.trim().toLowerCase() : '');
    const filtered = cachedProjects.filter(p => {
        const titleMatch = (p.title || '').toLowerCase().includes(query);
        const catMatch = (p.category || '').toLowerCase().includes(query);
        const tagsMatch = (p.tags || []).some(t => t.toLowerCase().includes(query));
        return titleMatch || catMatch || tagsMatch;
    });

    if (filtered.length === 0) {
        projectsTableBody.innerHTML = `<tr><td colspan="6" class="table-loading">Tidak ada proyek yang sesuai pencarian.</td></tr>`;
        return;
    }

    let html = '';
    filtered.forEach((p) => {
        const tags = (p.tags || []).map(t => `<span class="tag-badge">${t}</span>`).join(' ');
        const thumbHtml = p.imageUrl 
            ? `<img src="${p.imageUrl}" alt="${p.title}" class="table-thumb" onerror="this.outerHTML='<div class=\\'table-thumb-placeholder\\'><i class=\\'fa-solid fa-code\\'></i></div>'">`
            : `<div class="table-thumb-placeholder"><i class="fa-solid fa-code"></i></div>`;

        html += `
            <tr>
                <td>${thumbHtml}</td>
                <td><strong>${p.title}</strong></td>
                <td>${p.category || '-'}</td>
                <td>${tags || '-'}</td>
                <td>
                    ${p.githubUrl ? `<a href="${p.githubUrl}" target="_blank" style="color:var(--second-color)"><i class="fa-brands fa-github"></i> Repo</a>` : ''}
                    ${p.demoUrl ? `<a href="${p.demoUrl}" target="_blank" style="margin-left:8px;color:#c084fc"><i class="fa-solid fa-arrow-up-right-from-square"></i> Demo</a>` : ''}
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon edit" onclick="editProject('${p.id}')" title="Edit Proyek">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button class="btn-icon delete" onclick="deleteProject('${p.id}')" title="Hapus Proyek">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    projectsTableBody.innerHTML = html;
}

if (projectSearchInput) {
    projectSearchInput.addEventListener('input', renderProjectsTable);
}

// Modal open/close
function openModal(isEdit = false) {
    projectModal.classList.add('show');
    modalTitle.textContent = isEdit ? 'Edit Proyek' : 'Tambah Proyek Baru';
    if (!isEdit) {
        thumbnailPreviewWrapper.style.display = 'none';
    }
}

function closeModal() {
    projectModal.classList.remove('show');
    projectForm.reset();
    projectIdInput.value = '';
    thumbnailPreviewWrapper.style.display = 'none';
}

if (btnOpenProjectModal) btnOpenProjectModal.addEventListener('click', () => openModal(false));
if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
if (btnCancelModal) btnCancelModal.addEventListener('click', closeModal);

// Add / Update Project
if (projectForm) {
    projectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const saveBtn = document.getElementById('btnSaveProject');
        const origBtnText = saveBtn.innerHTML;

        const id = projectIdInput.value;
        const tagsArray = projectTagsInput.value.split(',').map(t => t.trim()).filter(Boolean);

        const projectData = {
            title: projectTitleInput.value.trim(),
            category: projectCategoryInput.value.trim(),
            imageUrl: convertGDriveLink(projectImageUrlInput.value.trim()),
            description: projectDescInput.value.trim(),
            tags: tagsArray,
            githubUrl: projectGithubInput.value.trim(),
            demoUrl: projectDemoInput.value.trim(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        try {
            saveBtn.disabled = true;
            saveBtn.innerHTML = 'Menyimpan... <i class="fa-solid fa-circle-notch fa-spin"></i>';

            if (id) {
                await db.collection('projects').doc(id).update(projectData);
            } else {
                projectData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
                await db.collection('projects').add(projectData);
            }
            closeModal();
        } catch (error) {
            alert('Gagal menyimpan proyek: ' + error.message);
        } finally {
            saveBtn.disabled = false;
            saveBtn.innerHTML = origBtnText;
        }
    });
}

// Edit handler (global window)
window.editProject = async (id) => {
    try {
        const doc = await db.collection('projects').doc(id).get();
        if (doc.exists) {
            const data = doc.data();
            projectIdInput.value = id;
            projectTitleInput.value = data.title || '';
            projectCategoryInput.value = data.category || '';
            projectImageUrlInput.value = data.imageUrl || '';
            projectTagsInput.value = (data.tags || []).join(', ');
            projectDescInput.value = data.description || '';
            projectGithubInput.value = data.githubUrl || '';
            projectDemoInput.value = data.demoUrl || '';

            if (data.imageUrl) {
                thumbnailPreviewImg.src = data.imageUrl;
                thumbnailPreviewWrapper.style.display = 'block';
            } else {
                thumbnailPreviewWrapper.style.display = 'none';
            }

            openModal(true);
        }
    } catch (error) {
        alert('Gagal mengambil data proyek: ' + error.message);
    }
};

// Delete handler
window.deleteProject = async (id) => {
    if (confirm('Yakin ingin menghapus proyek ini?')) {
        try {
            await db.collection('projects').doc(id).delete();
        } catch (error) {
            alert('Gagal menghapus proyek: ' + error.message);
        }
    }
};

/* ==================== FIRESTORE: MESSAGES (INBOX) ==================== */
function loadMessages() {
    db.collection('messages').onSnapshot((snapshot) => {
        cachedMessages = [];
        snapshot.forEach((doc) => {
            cachedMessages.push({ id: doc.id, ...doc.data() });
        });

        cachedMessages.sort((a, b) => {
            const timeA = a.createdAt ? (a.createdAt.toMillis ? a.createdAt.toMillis() : (a.createdAt.seconds || 0)) : 0;
            const timeB = b.createdAt ? (b.createdAt.toMillis ? b.createdAt.toMillis() : (b.createdAt.seconds || 0)) : 0;
            return timeB - timeA;
        });

        messageCount.textContent = cachedMessages.length;
        if (statTotalMessages) statTotalMessages.textContent = cachedMessages.length;

        // Count unread
        const unreadCount = cachedMessages.filter(m => !m.isRead).length;
        if (statUnreadMessages) statUnreadMessages.textContent = unreadCount;

        renderMessagesTable();
    }, (error) => {
        messagesTableBody.innerHTML = `<tr><td colspan="6" class="table-loading" style="color:#ef4444">Gagal memuat pesan: ${error.message}</td></tr>`;
    });
}

function renderMessagesTable() {
    const query = (messageSearchInput ? messageSearchInput.value.trim().toLowerCase() : '');
    const filtered = cachedMessages.filter(m => {
        const nameMatch = (m.name || '').toLowerCase().includes(query);
        const emailMatch = (m.email || '').toLowerCase().includes(query);
        const msgMatch = (m.message || '').toLowerCase().includes(query);
        return nameMatch || emailMatch || msgMatch;
    });

    if (filtered.length === 0) {
        messagesTableBody.innerHTML = `<tr><td colspan="6" class="table-loading">Tidak ada pesan masuk yang cocok.</td></tr>`;
        return;
    }

    let html = '';
    filtered.forEach((m) => {
        const dateStr = m.createdAt ? new Date(m.createdAt.toDate ? m.createdAt.toDate() : (m.createdAt.seconds * 1000)).toLocaleString('id-ID') : '-';
        const isRead = m.isRead === true;
        const statusBadge = isRead
            ? `<span class="status-badge read"><i class="fa-solid fa-check-double"></i> Dibaca</span>`
            : `<span class="status-badge unread"><i class="fa-solid fa-circle"></i> Baru</span>`;

        html += `
            <tr style="${!isRead ? 'background: rgba(6, 182, 212, 0.04);' : ''}">
                <td>${statusBadge}</td>
                <td><small style="color:var(--text-color-light)">${dateStr}</small></td>
                <td><strong>${m.name}</strong></td>
                <td><a href="mailto:${m.email}" style="color:var(--second-color)">${m.email}</a></td>
                <td><p style="max-width:320px;white-space:pre-wrap;font-size:0.85rem">${m.message}</p></td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon edit" onclick="toggleReadMessage('${m.id}', ${!isRead})" title="${isRead ? 'Tandai Belum Dibaca' : 'Tandai Sudah Dibaca'}">
                            <i class="fa-solid ${isRead ? 'fa-envelope' : 'fa-envelope-open'}"></i>
                        </button>
                        <button class="btn-icon delete" onclick="deleteMessage('${m.id}')" title="Hapus Pesan">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    messagesTableBody.innerHTML = html;
}

if (messageSearchInput) {
    messageSearchInput.addEventListener('input', renderMessagesTable);
}

window.toggleReadMessage = async (id, newStatus) => {
    try {
        await db.collection('messages').doc(id).update({
            isRead: newStatus
        });
    } catch (error) {
        alert('Gagal memperbarui status pesan: ' + error.message);
    }
};

window.deleteMessage = async (id) => {
    if (confirm('Hapus pesan ini dari inbox?')) {
        try {
            await db.collection('messages').doc(id).delete();
        } catch (error) {
            alert('Gagal menghapus pesan: ' + error.message);
        }
    }
};

/* ==================== FIRESTORE: PROFILE & BIODATA (FITUR 3) ==================== */
async function loadProfileSettings() {
    try {
        const doc = await db.collection('settings').doc('profile').get();
        if (doc.exists) {
            const data = doc.data();
            if (profileName) profileName.value = data.name || '';
            if (profileRole) profileRole.value = data.role || '';
            if (profileAvatarUrl) profileAvatarUrl.value = data.avatarUrl || '';
            if (profileEducation) profileEducation.value = data.education || '';
            if (profileSkills) profileSkills.value = (data.skills || []).join(', ');
            if (profileHeroDesc) profileHeroDesc.value = data.heroDesc || '';
            if (profileBioAbout) profileBioAbout.value = data.bioAbout || '';
            if (statLang) statLang.value = data.statLang || '5';
            if (statTools) statTools.value = data.statTools || '6';
            if (statExp) statExp.value = data.statExp || '3+';
        } else {
            // Defaults from current portfolio
            if (profileName) profileName.value = 'Yohan Octora Ramadhani';
            if (profileRole) profileRole.value = 'Front-End & Mobile Dev';
            if (profileEducation) profileEducation.value = 'Informatics ITATS';
            if (profileSkills) profileSkills.value = 'React, JavaScript, Laravel, Flutter';
            if (profileHeroDesc) profileHeroDesc.value = 'Saya membantu mengembangkan solusi website yang interaktif dan responsif menggunakan React dan Laravel.';
            if (profileBioAbout) profileBioAbout.value = 'Saya adalah seorang Front-End Developer dan mahasiswa Teknik Informatika aktif semester 6 di ITATS (Institut Teknologi Adhitama Surabaya). Fokus utama saya adalah menciptakan antarmuka pengguna (UI) yang lancar dan mengintegrasikannya dengan logika back-end API yang solid.';
            if (statLang) statLang.value = '5';
            if (statTools) statTools.value = '6';
            if (statExp) statExp.value = '3+';
        }
    } catch (error) {
        console.warn('Error fetching profile settings:', error);
    }
}

if (profileSettingsForm) {
    profileSettingsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btnSave = document.getElementById('btnSaveProfile');
        const origText = btnSave.innerHTML;

        const skillsArr = profileSkills.value.split(',').map(s => s.trim()).filter(Boolean);

        const profileData = {
            name: profileName.value.trim(),
            role: profileRole.value.trim(),
            avatarUrl: convertGDriveLink(profileAvatarUrl.value.trim()),
            education: profileEducation.value.trim(),
            skills: skillsArr,
            heroDesc: profileHeroDesc.value.trim(),
            bioAbout: profileBioAbout.value.trim(),
            statLang: statLang.value.trim(),
            statTools: statTools.value.trim(),
            statExp: statExp.value.trim(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        try {
            btnSave.disabled = true;
            btnSave.innerHTML = 'Menyimpan... <i class="fa-solid fa-circle-notch fa-spin"></i>';
            await db.collection('settings').doc('profile').set(profileData, { merge: true });

            profileSaveFeedback.textContent = 'Profil berhasil disimpan & disinkronkan!';
            profileSaveFeedback.style.display = 'inline';
            setTimeout(() => {
                profileSaveFeedback.style.display = 'none';
            }, 4000);
        } catch (error) {
            alert('Gagal menyimpan profil: ' + error.message);
        } finally {
            btnSave.disabled = false;
            btnSave.innerHTML = origText;
        }
    });
}
