/**
 * Profile Menu Component
 * Reusable across all dashboard pages
 */

function initializeProfileMenu() {
  // Create profile menu HTML
  const profileMenuHTML = `
    <div class="user-profile-menu">
      <button class="profile-button" id="profileButton">
        <div class="profile-icon" id="userInitial">U</div>
        <span id="userNameDisplay">User</span>
        <i class="fas fa-chevron-down"></i>
      </button>
      
      <div class="dropdown-menu" id="dropdownMenu">
        <div class="dropdown-item-profile">
          <div class="user-name" id="profileUserName">User Name</div>
          <div class="user-email" id="profileUserEmail">user@email.com</div>
        </div>
        
        <div class="dropdown-item" id="myProfileItem">
          <i class="fas fa-user"></i>
          <span>My Profile</span>
        </div>
        
        <div class="dropdown-item" id="settingsItem">
          <i class="fas fa-cog"></i>
          <span>Settings</span>
        </div>
        
        <a class="logout-chip" id="profileLogoutBtn" href="#" role="button" aria-label="Logout">
          <i class="fas fa-sign-out-alt"></i>
          <span>Logout</span>
        </a>
      </div>
    </div>
  `;

  // Find or create header element
  let headerTop = document.querySelector('.header-top');
  if (!headerTop) {
    headerTop = document.createElement('div');
    headerTop.className = 'header-top';
    document.body.insertBefore(headerTop, document.body.firstChild);
  }

  // Add profile menu to header
  headerTop.innerHTML = profileMenuHTML;

  // Setup event listeners
  setupProfileMenuListeners();
  
  // Load user data
  loadUserDataInProfile();
}

function setupProfileMenuListeners() {
  const profileButton = document.getElementById('profileButton');
  const dropdownMenu = document.getElementById('dropdownMenu');
  const logoutBtn = document.getElementById('profileLogoutBtn');
  const myProfileItem = document.getElementById('myProfileItem');
  const settingsItem = document.getElementById('settingsItem');

  // Toggle dropdown on profile button click
  profileButton.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdownMenu.classList.toggle('active');
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-profile-menu')) {
      dropdownMenu.classList.remove('active');
    }
  });

  // Close dropdown when clicking inside
  dropdownMenu.addEventListener('click', (e) => {
    if (e.target.closest('.dropdown-item') || 
        e.target.closest('.logout-chip') ||
        e.target.closest('.dropdown-item-profile')) {
      if (!e.target.closest('.logout-chip')) {
        dropdownMenu.classList.remove('active');
      }
    }
  });

  bindLogoutTrigger(logoutBtn, {
    idleText: '<i class="fas fa-sign-out-alt"></i><span>Logout</span>',
    pendingText: '<i class="fas fa-spinner fa-spin"></i><span>Logging out...</span>',
    onStart: () => dropdownMenu.classList.add('is-logging-out'),
    onFailure: () => dropdownMenu.classList.remove('is-logging-out')
  });

  myProfileItem.addEventListener('click', () => {
    window.location.href = resolvePagePath('profile.html');
  });

  settingsItem.addEventListener('click', () => {
    window.location.href = resolvePagePath('settings.html');
  });
}

function loadUserDataInProfile() {
  const userInfo = getUserInfo();
  
  if (userInfo.name) {
    const initials = userInfo.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    
    document.getElementById('userInitial').textContent = initials;
    document.getElementById('userNameDisplay').textContent = userInfo.name;
    document.getElementById('profileUserName').textContent = userInfo.name;
  }
  
  if (userInfo.email) {
    document.getElementById('profileUserEmail').textContent = userInfo.email;
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initializeProfileMenu();
});
