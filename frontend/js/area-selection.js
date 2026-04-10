// Area Selection Wizard Logic

let currentStep = 1;

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;

  if (!hasRole('FARMER')) {
    showToast('Access denied. Please log in with a Farmer account.', 'error');
    setTimeout(() => {
      const info = getUserInfo();
      if (info && info.role) {
        redirectAfterLogin(info.role);
        return;
      }
      window.location.href = getLoginPagePath();
    }, 1500);
    return;
  }

  setupEventListeners();
  loadDistricts();
});

function setupEventListeners() {
  document.getElementById('district').addEventListener('change', handleDistrictChange);
  document.getElementById('taluka').addEventListener('change', handleTalukaChange);
  document.getElementById('village').addEventListener('change', handleVillageChange);
}

async function loadDistricts() {
  const districtSelect = document.getElementById('district');
  
  // Show loading state
  districtSelect.innerHTML = '<option value="" disabled>🔄 Loading districts...</option>';
  districtSelect.disabled = true;

  try {
    console.log('[Area] Fetching districts from /locations/districts...');
    
    const response = await apiRequest('/locations/districts', { method: 'GET' });
    
    console.log('[Area] Districts response:', response);

    // Defensive check
    if (!response) {
      console.error('[Area] No response received');
      districtSelect.innerHTML = '<option value="">Unable to load - no response</option>';
      return;
    }

    if (!response.success) {
      console.error('[Area] API error:', response.message);
      showToast(response.message || 'Unable to load districts.', 'error');
      districtSelect.innerHTML = '<option value="">Unable to load districts</option>';
      return;
    }

    const districts = response.data || [];
    
    if (!Array.isArray(districts)) {
      console.error('[Area] Expected array, got:', typeof districts, districts);
      districtSelect.innerHTML = '<option value="">Invalid data format</option>';
      return;
    }

    if (districts.length === 0) {
      console.warn('[Area] No districts available in response');
      districtSelect.innerHTML = '<option value="">No districts available</option>';
      document.getElementById('btnNext').disabled = true;
      return;
    }

    // Clear and populate
    districtSelect.innerHTML = '<option value="">Choose a district...</option>';
    
    districts.forEach((district) => {
      if (district && typeof district === 'string') {
        const option = document.createElement('option');
        option.value = district.trim();
        option.textContent = district.trim();
        districtSelect.appendChild(option);
      }
    });

    // Enable select now that data is loaded
    districtSelect.disabled = false;
    console.log(`[Area] Successfully loaded ${districts.length} districts`);

  } catch (error) {
    console.error('[Area] Error loading districts:', error);
    showToast('Error loading districts. Please try again.', 'error');
    districtSelect.innerHTML = '<option value="">Error loading districts</option>';
    districtSelect.disabled = false;
  }
}

async function handleDistrictChange() {
  const district = document.getElementById('district').value;

  if (district) {
    document.getElementById('districtDisplay').textContent = district;
    document.getElementById('districtDisplay').classList.add('show');
    document.getElementById('btnNext').disabled = false;
  } else {
    document.getElementById('districtDisplay').classList.remove('show');
    document.getElementById('btnNext').disabled = true;
  }

  document.getElementById('taluka').value = '';
  document.getElementById('village').value = '';
  document.getElementById('talukaDisplay').classList.remove('show');
  document.getElementById('villageDisplay').classList.remove('show');

  await populateTalukas(district);
}

async function handleTalukaChange() {
  const district = document.getElementById('district').value;
  const taluka = document.getElementById('taluka').value;

  if (taluka) {
    document.getElementById('talukaDisplay').textContent = taluka;
    document.getElementById('talukaDisplay').classList.add('show');
  } else {
    document.getElementById('talukaDisplay').classList.remove('show');
  }

  document.getElementById('village').value = '';
  document.getElementById('villageDisplay').classList.remove('show');

  await populateVillages(district, taluka);
}

function handleVillageChange() {
  const village = document.getElementById('village').value;

  if (village) {
    document.getElementById('villageDisplay').textContent = village;
    document.getElementById('villageDisplay').classList.add('show');
  } else {
    document.getElementById('villageDisplay').classList.remove('show');
  }
}

async function populateTalukas(district) {
  const talukaSelect = document.getElementById('taluka');
  
  // Show loading state
  talukaSelect.innerHTML = '<option value="" disabled>🔄 Loading talukas...</option>';
  talukaSelect.disabled = true;

  if (!district) {
    talukaSelect.innerHTML = '<option value="">Choose a taluka...</option>';
    return;
  }

  try {
    const url = `/locations/talukas?district=${encodeURIComponent(district)}`;
    console.log('[Area] Fetching talukas from:', url);

    const response = await apiRequest(url, { method: 'GET' });
    
    console.log('[Area] Talukas response:', response);

    // Defensive check
    if (!response || !response.success) {
      console.error('[Area] Talukas API error:', response?.message);
      showToast(response?.message || 'Unable to load talukas.', 'error');
      talukaSelect.innerHTML = '<option value="">Unable to load talukas</option>';
      talukaSelect.disabled = false;
      return;
    }

    const talukas = response.data || [];
    
    if (!Array.isArray(talukas)) {
      console.error('[Area] Expected array, got:', typeof talukas);
      talukaSelect.innerHTML = '<option value="">Invalid data format</option>';
      talukaSelect.disabled = false;
      return;
    }

    if (talukas.length === 0) {
      console.warn('[Area] No talukas available for district:', district);
      talukaSelect.innerHTML = '<option value="">No talukas available</option>';
      talukaSelect.disabled = false;
      return;
    }

    // Clear and populate
    talukaSelect.innerHTML = '<option value="">Choose a taluka...</option>';
    
    talukas.forEach((taluka) => {
      if (taluka && typeof taluka === 'string') {
        const option = document.createElement('option');
        option.value = taluka.trim();
        option.textContent = taluka.trim();
        talukaSelect.appendChild(option);
      }
    });

    // Enable select
    talukaSelect.disabled = false;
    console.log(`[Area] Successfully loaded ${talukas.length} talukas`);

  } catch (error) {
    console.error('[Area] Error loading talukas:', error);
    showToast('Error loading talukas. Please try again.', 'error');
    talukaSelect.innerHTML = '<option value="">Error loading talukas</option>';
    talukaSelect.disabled = false;
  }
}

async function populateVillages(district, taluka) {
  const villageSelect = document.getElementById('village');
  
  // Show loading state
  villageSelect.innerHTML = '<option value="" disabled>🔄 Loading villages...</option>';
  villageSelect.disabled = true;

  if (!district || !taluka) {
    villageSelect.innerHTML = '<option value="">Choose a village...</option>';
    villageSelect.disabled = false;
    return;
  }

  try {
    const url = `/locations/villages?district=${encodeURIComponent(district)}&taluka=${encodeURIComponent(taluka)}`;
    console.log('[Area] Fetching villages from:', url);

    const response = await apiRequest(url, { method: 'GET' });
    
    console.log('[Area] Villages response:', response);

    // Defensive check
    if (!response || !response.success) {
      console.error('[Area] Villages API error:', response?.message);
      showToast(response?.message || 'Unable to load villages.', 'error');
      villageSelect.innerHTML = '<option value="">Unable to load villages</option>';
      villageSelect.disabled = false;
      return;
    }

    const villages = response.data || [];
    
    if (!Array.isArray(villages)) {
      console.error('[Area] Expected array, got:', typeof villages);
      villageSelect.innerHTML = '<option value="">Invalid data format</option>';
      villageSelect.disabled = false;
      return;
    }

    if (villages.length === 0) {
      console.warn('[Area] No villages available for district/taluka:', district, taluka);
      villageSelect.innerHTML = '<option value="">No villages available</option>';
      villageSelect.disabled = false;
      return;
    }

    // Clear and populate
    villageSelect.innerHTML = '<option value="">Choose a village...</option>';
    
    villages.forEach((village) => {
      if (village && typeof village === 'string') {
        const option = document.createElement('option');
        option.value = village.trim();
        option.textContent = village.trim();
        villageSelect.appendChild(option);
      }
    });

    // Enable select
    villageSelect.disabled = false;
    console.log(`[Area] Successfully loaded ${villages.length} villages`);

  } catch (error) {
    console.error('[Area] Error loading villages:', error);
    showToast('Error loading villages. Please try again.', 'error');
    villageSelect.innerHTML = '<option value="">Error loading villages</option>';
    villageSelect.disabled = false;
  }
}

function nextStep() {
  const district = document.getElementById('district').value;
  const taluka = document.getElementById('taluka').value;
  const village = document.getElementById('village').value;

  if (currentStep === 1 && !district) {
    alert('Please select a district');
    return;
  }

  if (currentStep === 2 && !taluka) {
    alert('Please select a taluka');
    return;
  }

  if (currentStep === 3 && !village) {
    alert('Please select a village');
    return;
  }

  if (currentStep < 3) {
    currentStep++;
    updateUI();
  } else if (currentStep === 3) {
    completeWizard();
  }
}

function prevStep() {
  if (currentStep > 1) {
    currentStep--;
    updateUI();
  }
}

function updateUI() {
  document.getElementById('step1-content').classList.remove('active');
  document.getElementById('step2-content').classList.remove('active');
  document.getElementById('step3-content').classList.remove('active');

  document.getElementById(`step${currentStep}-content`).classList.add('active');

  const progress = (currentStep / 3) * 100;
  document.getElementById('progressFill').style.width = progress + '%';

  document.getElementById('step1').classList.toggle('active', currentStep === 1);
  document.getElementById('step2').classList.toggle('active', currentStep === 2);
  document.getElementById('step3').classList.toggle('active', currentStep === 3);

  document.getElementById('step1').classList.toggle('completed', currentStep > 1);
  document.getElementById('step2').classList.toggle('completed', currentStep > 2);

  const titles = [
    { title: 'Select District', subtitle: 'Choose your district to get started' },
    { title: 'Select Taluka', subtitle: 'Select your taluka within the district' },
    { title: 'Select Village', subtitle: 'Choose your village for precise location' }
  ];

  document.getElementById('wizardTitle').textContent = titles[currentStep - 1].title;
  document.getElementById('wizardSubtitle').textContent = titles[currentStep - 1].subtitle;

  document.getElementById('btnPrev').style.display = currentStep > 1 ? 'flex' : 'none';
  document.getElementById('btnNext').textContent = currentStep === 3 ? 'Complete' : 'Next';
}

function completeWizard() {
  const district = document.getElementById('district').value;
  const taluka = document.getElementById('taluka').value;
  const village = document.getElementById('village').value;

  localStorage.setItem('selectedDistrict', district);
  localStorage.setItem('selectedTaluka', taluka);
  localStorage.setItem('selectedVillage', village);

  document.getElementById('locationSummary').textContent =
    `You've selected ${district} > ${taluka} > ${village}. Ready to explore shops in your area!`;

  document.getElementById('wizardButtons').style.display = 'none';
  document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
  document.getElementById('completionMessage').classList.add('show');

  document.querySelector('.btn-view-shops').href =
    `shop-listing.html?district=${encodeURIComponent(district)}&taluka=${encodeURIComponent(taluka)}&village=${encodeURIComponent(village)}`;
}
