// Feedback Form Logic

document.addEventListener('DOMContentLoaded', () => {
  if (!requireRole('FARMER')) return;
  const messageInput = document.getElementById('message');
  if (messageInput) {
    messageInput.addEventListener('keyup', updateCharCount);
  }
});

function updateCharCount() {
  const messageInput = document.getElementById('message');
  const charCount = document.getElementById('charCount');
  if (!messageInput || !charCount) return;
  charCount.textContent = messageInput.value.length;
}

function resetForm() {
  document.getElementById('feedbackForm')?.reset();
  const charCount = document.getElementById('charCount');
  if (charCount) charCount.textContent = '0';
  document.getElementById('successMessage')?.classList.remove('show');
}

async function submitFeedback(event) {
  event.preventDefault();

  const submitBtn = document.querySelector('.btn-submit');
  if (submitBtn) setButtonLoading(submitBtn, true);

  const feedbackType = document.querySelector('input[name="feedbackType"]:checked');
  const payload = {
    name: document.getElementById('fullName')?.value?.trim(),
    email: document.getElementById('email')?.value?.trim(),
    phone: document.getElementById('phone')?.value?.trim(),
    district: document.getElementById('district')?.value,
    feedbackType: normalizeType(feedbackType?.value),
    subject: document.getElementById('subject')?.value?.trim(),
    message: document.getElementById('message')?.value?.trim(),
    subscribedToUpdates: !!document.getElementById('subscribe')?.checked,
    allowContact: !!document.getElementById('contact-permission')?.checked
  };

  if (!validateFeedbackForm(payload)) {
    if (submitBtn) setButtonLoading(submitBtn, false);
    return;
  }

  const response = await apiRequest('/feedbacks', {
    method: 'POST',
    body: JSON.stringify(payload)
  }, {
    loadingElement: document.getElementById('feedbackForm'),
    loadingText: 'Submitting feedback...'
  });

  if (!response.success) {
    if (submitBtn) setButtonLoading(submitBtn, false);
    showToast(response.message || 'Failed to submit feedback.', 'error');
    return;
  }

  showSuccessMessage();
  showToast('Feedback submitted successfully!', 'success');
  if (submitBtn) setButtonLoading(submitBtn, false);

  setTimeout(() => {
    resetForm();
  }, 2000);
}

function validateFeedbackForm(data) {
  if (!data.name) {
    showToast('Please enter your full name', 'error');
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '')) {
    showToast('Please enter a valid email address', 'error');
    return false;
  }
  if (!/^\d{10}$/.test(data.phone || '')) {
    showToast('Please enter a valid 10-digit phone number', 'error');
    return false;
  }
  if (!data.district) {
    showToast('Please select your district', 'error');
    return false;
  }
  if (!data.feedbackType) {
    showToast('Please select a feedback type', 'error');
    return false;
  }
  if (!data.subject) {
    showToast('Please enter a subject', 'error');
    return false;
  }
  if (!data.message || data.message.length < 10) {
    showToast('Please enter at least 10 characters in message', 'error');
    return false;
  }
  return true;
}

function normalizeType(type) {
  const map = {
    suggestion: 'SUGGESTION',
    complaint: 'COMPLAINT',
    'shop-issue': 'SHOP_ISSUE',
    general: 'GENERAL'
  };
  return map[type] || 'GENERAL';
}

function showSuccessMessage() {
  const successMessage = document.getElementById('successMessage');
  if (!successMessage) return;
  successMessage.classList.add('show');
  successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
