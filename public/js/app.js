// CareTrack Clinic - Dynamic Frontend Interactions

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initSidebar();
  initStatCounters();
  initToasts();
  initDiagnosisModals();
  initDeleteConfirmations();
  initLoginAutofill();
});

// 1. Dark Mode / Theme System
function initTheme() {
  const themeToggle = document.querySelector('.dark-mode-toggle');
  if (!themeToggle) return;

  const currentTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeIcon(currentTheme);

  themeToggle.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    let newTheme = theme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
    
    showToast(`Switched to ${newTheme} mode`, 'success');
  });
}

// 7. Login page autofill for default credentials (testing convenience)
function initLoginAutofill() {
  const autofillBtns = document.querySelectorAll('.autofill-credential');
  if (!autofillBtns || autofillBtns.length === 0) return;

  autofillBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-email') || '';
      const password = btn.getAttribute('data-password') || '';
      const emailInput = document.getElementById('email');
      const passwordInput = document.getElementById('password');

      if (emailInput) {
        emailInput.value = email;
        emailInput.focus();
      }
      if (passwordInput) {
        passwordInput.value = password;
      }

      // Optionally, animate a visual confirmation
      btn.classList.add('btn-autofilled');
      setTimeout(() => btn.classList.remove('btn-autofilled'), 900);
    });
  });
}

function updateThemeIcon(theme) {
  const toggle = document.querySelector('.dark-mode-toggle');
  if (!toggle) return;
  
  if (theme === 'dark') {
    toggle.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
      </svg>
    `;
  } else {
    toggle.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
      </svg>
    `;
  }
}

// 2. Responsive Mobile Sidebar Menu
function initSidebar() {
  const menuToggle = document.querySelector('.menu-toggle');
  const closeSidebar = document.querySelector('.close-sidebar-btn');
  const sidebar = document.querySelector('.sidebar');

  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.add('active');
    });
  }

  if (closeSidebar && sidebar) {
    closeSidebar.addEventListener('click', () => {
      sidebar.classList.remove('active');
    });
  }

  // Close sidebar clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (sidebar && sidebar.classList.contains('active')) {
      if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
        sidebar.classList.remove('active');
      }
    }
  });
}

// 3. Stat Card Numbers Ticking Animation
function initStatCounters() {
  const counters = document.querySelectorAll('.stat-number');
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-target'), 10);
    if (isNaN(target)) return;

    let count = 0;
    const speed = Math.max(20, 2000 / target); // Cap transition speed dynamically
    const increment = Math.ceil(target / 40);

    const updateCount = () => {
      if (count < target) {
        count += increment;
        if (count > target) count = target;
        counter.innerText = count;
        setTimeout(updateCount, speed);
      } else {
        counter.innerText = target;
      }
    };
    updateCount();
  });
}

// 4. Custom Toast Notification System
function initToasts() {
  // Create toast container if it doesn't exist
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  // Hook up any server-rendered EJS alerts to toastify them automatically!
  const serverAlerts = document.querySelectorAll('.server-alert-data');
  serverAlerts.forEach(alert => {
    const message = alert.getAttribute('data-message');
    const type = alert.getAttribute('data-type') === 'danger' ? 'error' : 'success';
    if (message) showToast(message, type);
    alert.remove(); // Clean DOM
  });
}

function showToast(message, type = 'success') {
  const container = document.querySelector('.toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const icon = type === 'success' ? 
    `<svg width="18" height="18" fill="#22c55e" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>` : 
    `<svg width="18" height="18" fill="#ef4444" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`;

  toast.innerHTML = `
    <div style="display:flex; align-items:center; gap: 0.5rem;">
      ${icon}
      <span>${message}</span>
    </div>
    <button class="toast-close">&times;</button>
  `;

  container.appendChild(toast);

  // Close triggers
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  });

  // Auto remove toast
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }
  }, 4500);
}

// 5. Patient Diagnosis AJAX modals (CRUD without page reloads)
function initDiagnosisModals() {
  const openAddBtn = document.getElementById('open-add-diagnosis-btn');
  const closeBtn = document.getElementById('close-diagnosis-modal');
  const modalOverlay = document.getElementById('diagnosis-modal');
  const form = document.getElementById('diagnosis-form');
  
  if (!modalOverlay) return;

  const openModal = (title, mode = 'create', data = {}) => {
    document.getElementById('modal-title').innerText = title;
    form.reset();
    
    // Fill values if editing
    if (mode === 'edit') {
      form.action = `/diagnoses/${data.id}/edit`;
      document.getElementById('diagnosisId').value = data.diagnosisId;
      document.getElementById('diagnosisId').readOnly = true;
      document.getElementById('ICDCode').value = data.ICDCode;
      document.getElementById('diseaseName').value = data.diseaseName;
      document.getElementById('description').value = data.description;
      document.getElementById('severityLevel').value = data.severityLevel;
      document.getElementById('diagnosisDate').value = data.diagnosisDate;
    } else {
      form.action = `/diagnoses/new`;
      document.getElementById('diagnosisId').value = 'DIA-' + Math.floor(3000 + Math.random() * 6999);
      document.getElementById('diagnosisId').readOnly = false;
      document.getElementById('diagnosisDate').value = new Date().toISOString().split('T')[0];
    }
    
    modalOverlay.classList.add('active');
  };

  const closeModal = () => {
    modalOverlay.classList.remove('active');
  };

  if (openAddBtn) {
    openAddBtn.addEventListener('click', () => openModal('Record New Diagnosis', 'create'));
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  // Edit Diagnosis button click listeners (delegated on diagnostic histories)
  document.addEventListener('click', async (e) => {
    const editBtn = e.target.closest('.edit-diagnosis-btn');
    if (!editBtn) return;
    
    const id = editBtn.getAttribute('data-id');
    try {
      const res = await fetch(`/diagnoses/${id}`);
      const result = await res.json();
      
      if (result.success) {
        openModal('Modify Diagnosis Details', 'edit', result.diagnosis);
      } else {
        showToast(result.message || 'Failed to fetch details.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error connecting to clinical database.', 'error');
    }
  });

  // Form Submission via AJAX
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const dataObj = {};
      formData.forEach((val, key) => dataObj[key] = val);
      
      // Patient reference is loaded from the patient ID in the template container
      const patientIdContainer = document.getElementById('patient-chart-profile-id');
      if (patientIdContainer) {
        dataObj.patientId = patientIdContainer.getAttribute('data-id');
      }

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(dataObj)
        });

        const result = await res.json();
        if (result.success) {
          closeModal();
          // Reload page to reflect full diagnostic updates (simple and robust!)
          window.location.reload();
        } else {
          showToast(result.message || 'Operation failed.', 'error');
        }
      } catch (err) {
        console.error(err);
        showToast('Error connecting to database.', 'error');
      }
    });
  }
}

// 6. Modern AJAX Delete Confirmation Modals (Replaces generic alerts)
function initDeleteConfirmations() {
  document.addEventListener('click', async (e) => {
    const deleteBtn = e.target.closest('.delete-btn-interactive');
    if (!deleteBtn) return;
    
    e.preventDefault();
    const url = deleteBtn.getAttribute('data-url');
    const entity = deleteBtn.getAttribute('data-entity') || 'record';
    
    if (confirm(`⚠️ Warning: Are you absolutely sure you want to permanently delete this ${entity}? This action is irreversible.`)) {
      try {
        const res = await fetch(url, {
          method: 'DELETE'
        });
        const result = await res.json();
        
        if (result.success) {
          showToast(`Successfully deleted ${entity}!`, 'success');
          setTimeout(() => {
            window.location.href = result.redirectUrl || window.location.pathname;
          }, 1000);
        } else {
          showToast(result.message || `Failed to delete ${entity}.`, 'error');
        }
      } catch (err) {
        console.error(err);
        showToast('Connection error occurred while attempting removal.', 'error');
      }
    }
  });
}
