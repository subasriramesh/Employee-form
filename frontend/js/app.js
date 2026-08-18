document.addEventListener('DOMContentLoaded', () => {
  let issueCounter = 0;

  // DOM Elements
  const form = document.getElementById('issue-form');
  const issuesContainer = document.getElementById('issues-container');
  const addIssueBtn = document.getElementById('add-issue-btn');
  const duplicateIssueBtn = document.getElementById('duplicate-issue-btn');
  const issueCountBadge = document.getElementById('issue-count');
  const submitBtn = document.getElementById('submit-btn');

  // Toast Banner
  const toastBanner = document.getElementById('toast-banner');
  const toastText = document.getElementById('toast-text');
  const toastCloseBtn = document.getElementById('toast-close-btn');

  // Initialize with 1 empty Issue Section
  addIssueSection();

  // Lucide Icons initialization
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Event Listeners
  addIssueBtn.addEventListener('click', () => {
    addIssueSection();
  });

  duplicateIssueBtn.addEventListener('click', () => {
    duplicateLastIssueSection();
  });

  toastCloseBtn.addEventListener('click', () => {
    toastBanner.classList.add('hidden');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleFormSubmit();
  });

  /**
   * Add dynamic issue section card
   */
  function addIssueSection(initialData = {}) {
    issueCounter++;
    const issueId = `issue-block-${issueCounter}`;
    const card = document.createElement('div');
    card.className = 'issue-card';
    card.id = issueId;

    const categories = [
      'Infrastructure',
      'IT & Technology',
      'Food & Cafeteria',
      'Facilities',
      'Other'
    ];

    const frequencies = ['Daily', 'Weekly', 'Monthly', 'Occasionally', 'Only Once'];

    let initialCategorySelect = '';
    let otherText = '';

    if (initialData.issueCategory) {
      if (categories.includes(initialData.issueCategory) && initialData.issueCategory !== 'Other') {
        initialCategorySelect = initialData.issueCategory;
      } else if (initialData.issueCategory.startsWith('Other: ')) {
        initialCategorySelect = 'Other';
        otherText = initialData.issueCategory.replace(/^Other:\s*/, '');
      } else if (initialData.issueCategory === 'Other') {
        initialCategorySelect = 'Other';
        otherText = initialData.otherCategory || '';
      } else {
        initialCategorySelect = 'Other';
        otherText = initialData.issueCategory;
      }
    }

    const isOther = initialCategorySelect === 'Other';

    card.innerHTML = `
      <div class="issue-card-header">
        <div class="issue-card-title">
          <span class="issue-number-badge">1</span>
          <span>Issue Section</span>
        </div>
        <button type="button" class="remove-issue-btn" title="Remove this issue">
          <i data-lucide="trash-2"></i> Remove Issue
        </button>
      </div>

      <div class="form-grid">
        <!-- Issue Description -->
        <div class="form-group full-width">
          <label class="form-label">
            Issue Description <span class="required">*</span>
          </label>
          <textarea 
            class="form-control issue-desc" 
            placeholder="Please clearly describe the issue you are facing..." 
            required
          >${initialData.issueDescription || ''}</textarea>
          <div class="error-msg">Please describe the workplace issue.</div>
        </div>

        <!-- Issue Category -->
        <div class="form-group">
          <label class="form-label">
            Issue Category <span class="required">*</span>
          </label>
          <select class="form-control issue-category" required>
            <option value="" disabled ${!initialCategorySelect ? 'selected' : ''}>Select Category</option>
            ${categories.map(cat => `
              <option value="${cat}" ${initialCategorySelect === cat ? 'selected' : ''}>${cat}</option>
            `).join('')}
          </select>
          <div class="error-msg">Please select an issue category.</div>

          <!-- Dynamic Other Category Write-In Field -->
          <div class="other-category-wrapper ${isOther ? '' : 'hidden'}" style="${isOther ? '' : 'display: none;'} margin-top: 10px;">
            <label class="form-label" style="font-size: 0.8rem; margin-bottom: 4px; color: var(--text-secondary);">
              Specify Category <span class="required">*</span>
            </label>
            <input 
              type="text" 
              class="form-control issue-category-other" 
              placeholder="Type your category here..." 
              value="${otherText}"
            >
            <div class="error-msg err-other-cat">Please type the issue category details.</div>
          </div>
        </div>

        <!-- Suggested Solution -->
        <div class="form-group full-width">
          <label class="form-label">
            Suggested Solution <span class="required">*</span>
          </label>
          <textarea 
            class="form-control issue-solution" 
            placeholder="Describe any solution or action you suggest..." 
            required
          >${initialData.suggestedSolution || ''}</textarea>
          <div class="error-msg">Please provide your suggested solution.</div>
        </div>

        <!-- Frequency -->
        <div class="form-group full-width">
          <label class="form-label">
            How often do you face this issue? <span class="required">*</span>
          </label>
          <div class="radio-group issue-frequency-group">
            ${frequencies.map(freq => `
              <label class="radio-card">
                <input 
                  type="radio" 
                  name="freq_${issueId}" 
                  value="${freq}" 
                  ${initialData.frequency === freq ? 'checked' : ''}
                >
                <span class="radio-label">${freq}</span>
              </label>
            `).join('')}
          </div>
          <div class="error-msg">Please select how often this issue occurs.</div>
        </div>

        <!-- Is Resolved -->
        <div class="form-group full-width">
          <label class="form-label">
            Is the issue currently resolved? <span class="required">*</span>
          </label>
          <div class="radio-group issue-resolved-group">
            <label class="radio-card">
              <input 
                type="radio" 
                name="resolved_${issueId}" 
                value="Yes" 
                ${initialData.isResolved === 'Yes' ? 'checked' : ''}
              >
              <span class="radio-label">Yes</span>
            </label>
            <label class="radio-card">
              <input 
                type="radio" 
                name="resolved_${issueId}" 
                value="No" 
                ${initialData.isResolved === 'No' || !initialData.isResolved ? 'checked' : ''}
              >
              <span class="radio-label">No</span>
            </label>
          </div>
          <div class="error-msg">Please specify if the issue is resolved.</div>
        </div>
      </div>
    `;

    issuesContainer.appendChild(card);

    // Dynamic 'Other' Category toggle event handler
    const categorySelect = card.querySelector('.issue-category');
    const otherWrapper = card.querySelector('.other-category-wrapper');
    const otherInput = card.querySelector('.issue-category-other');

    categorySelect.addEventListener('change', () => {
      if (categorySelect.value === 'Other') {
        otherWrapper.style.display = 'block';
        otherWrapper.classList.remove('hidden');
        otherInput.focus();
      } else {
        otherWrapper.style.display = 'none';
        otherWrapper.classList.add('hidden');
        otherInput.value = '';
        otherInput.classList.remove('is-invalid');
      }
    });

    const removeBtn = card.querySelector('.remove-issue-btn');
    removeBtn.addEventListener('click', () => {
      removeIssueSection(card);
    });

    updateIssueNumbers();

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  /**
   * Duplicate last issue section for fast bulk submission
   */
  function duplicateLastIssueSection() {
    const cards = issuesContainer.querySelectorAll('.issue-card');
    if (cards.length === 0) {
      addIssueSection();
      return;
    }

    const lastCard = cards[cards.length - 1];
    const categorySelect = lastCard.querySelector('.issue-category').value;
    const otherInput = lastCard.querySelector('.issue-category-other');
    const desc = lastCard.querySelector('.issue-desc').value;
    const solution = lastCard.querySelector('.issue-solution').value;
    const freqInput = lastCard.querySelector('input[name^="freq_"]:checked');
    const resolvedInput = lastCard.querySelector('input[name^="resolved_"]:checked');

    let categoryVal = categorySelect;
    let otherVal = '';
    if (categorySelect === 'Other' && otherInput) {
      otherVal = otherInput.value;
    }

    addIssueSection({
      issueCategory: categoryVal,
      otherCategory: otherVal,
      issueDescription: desc,
      suggestedSolution: solution,
      frequency: freqInput ? freqInput.value : '',
      isResolved: resolvedInput ? resolvedInput.value : 'No'
    });
  }

  /**
   * Remove issue section card
   */
  function removeIssueSection(card) {
    const totalCards = issuesContainer.querySelectorAll('.issue-card').length;
    if (totalCards <= 1) {
      alert('At least one issue section is required.');
      return;
    }
    card.remove();
    updateIssueNumbers();
  }

  /**
   * Update issue numbers & counter tags
   */
  function updateIssueNumbers() {
    const cards = issuesContainer.querySelectorAll('.issue-card');
    cards.forEach((card, idx) => {
      const numberBadge = card.querySelector('.issue-number-badge');
      if (numberBadge) {
        numberBadge.textContent = idx + 1;
      }
      const removeBtn = card.querySelector('.remove-issue-btn');
      if (removeBtn) {
        removeBtn.style.display = cards.length > 1 ? 'inline-flex' : 'none';
      }
    });

    const count = cards.length;
    issueCountBadge.textContent = `${count} ${count === 1 ? 'Issue' : 'Issues'}`;
  }

  /**
   * Client Validation Engine
   */
  function validateForm() {
    let isValid = true;
    let firstErrorElement = null;

    document.querySelectorAll('.is-invalid, .has-error').forEach(el => {
      el.classList.remove('is-invalid', 'has-error');
    });

    const empName = document.getElementById('employeeName');
    const dept = document.getElementById('department');
    const floor = document.getElementById('floor');

    if (!empName.value.trim()) {
      empName.classList.add('is-invalid');
      isValid = false;
      if (!firstErrorElement) firstErrorElement = empName;
    }

    if (!dept.value) {
      dept.classList.add('is-invalid');
      isValid = false;
      if (!firstErrorElement) firstErrorElement = dept;
    }

    if (!floor.value) {
      floor.classList.add('is-invalid');
      isValid = false;
      if (!firstErrorElement) firstErrorElement = floor;
    }

    const cards = issuesContainer.querySelectorAll('.issue-card');
    cards.forEach((card) => {
      const desc = card.querySelector('.issue-desc');
      const cat = card.querySelector('.issue-category');
      const otherInput = card.querySelector('.issue-category-other');
      const solution = card.querySelector('.issue-solution');
      const freqChecked = card.querySelector('input[name^="freq_"]:checked');
      const resolvedChecked = card.querySelector('input[name^="resolved_"]:checked');

      if (!desc.value.trim()) {
        desc.classList.add('is-invalid');
        isValid = false;
        if (!firstErrorElement) firstErrorElement = desc;
      }

      if (!cat.value) {
        cat.classList.add('is-invalid');
        isValid = false;
        if (!firstErrorElement) firstErrorElement = cat;
      } else if (cat.value === 'Other') {
        if (!otherInput || !otherInput.value.trim()) {
          if (otherInput) otherInput.classList.add('is-invalid');
          isValid = false;
          if (!firstErrorElement) firstErrorElement = otherInput || cat;
        }
      }

      if (!solution.value.trim()) {
        solution.classList.add('is-invalid');
        isValid = false;
        if (!firstErrorElement) firstErrorElement = solution;
      }

      if (!freqChecked) {
        const freqGroup = card.querySelector('.issue-frequency-group').closest('.form-group');
        freqGroup.classList.add('has-error');
        isValid = false;
        if (!firstErrorElement) firstErrorElement = freqGroup;
      }

      if (!resolvedChecked) {
        const resolvedGroup = card.querySelector('.issue-resolved-group').closest('.form-group');
        resolvedGroup.classList.add('has-error');
        isValid = false;
        if (!firstErrorElement) firstErrorElement = resolvedGroup;
      }
    });

    if (!isValid && firstErrorElement) {
      firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return isValid;
  }

  /**
   * Form Submission Handler
   */
  function collectFormData() {
    const empName = document.getElementById('employeeName').value.trim();
    const dept = document.getElementById('department').value;
    const floor = document.getElementById('floor').value;

    const cards = issuesContainer.querySelectorAll('.issue-card');
    const issues = [];

    cards.forEach(card => {
      const desc = card.querySelector('.issue-desc').value.trim();
      const catSelect = card.querySelector('.issue-category').value;
      const otherInput = card.querySelector('.issue-category-other');
      let finalCategory = catSelect;
      if (catSelect === 'Other' && otherInput && otherInput.value.trim()) {
        finalCategory = `Other: ${otherInput.value.trim()}`;
      }

      const solution = card.querySelector('.issue-solution').value.trim();
      const freqInput = card.querySelector('input[name^="freq_"]:checked');
      const resolvedInput = card.querySelector('input[name^="resolved_"]:checked');

      issues.push({
        issueDescription: desc,
        issueCategory: finalCategory,
        suggestedSolution: solution,
        frequency: freqInput ? freqInput.value : '',
        isResolved: resolvedInput ? resolvedInput.value : ''
      });
    });

    return {
      employeeName: empName,
      department: dept,
      floor: floor,
      issues: issues
    };
  }

  async function handleFormSubmit() {
    if (!validateForm()) {
      return;
    }

    const payload = collectFormData();

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i data-lucide="loader-2" class="spin"></i> Submitting...`;
    if (window.lucide) window.lucide.createIcons();

    try {
      const response = await fetch('/api/submit-issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const resData = await response.json();

      if (response.ok && resData.success) {
        // Display exact required success message
        toastText.textContent = resData.message || 'Thank you! Your workplace issue(s) have been submitted successfully.';
        toastBanner.classList.remove('hidden');
        toastBanner.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Reset form and return to 1 clean issue block
        form.reset();
        issuesContainer.innerHTML = '';
        issueCounter = 0;
        addIssueSection();
      } else {
        alert(`Error submitting form: ${resData.error || 'Please try again.'}`);
      }
    } catch (err) {
      console.error('Submit error:', err);
      alert('Network error submitting issues. Please verify your connection.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i data-lucide="send"></i> <span>Submit</span>`;
      if (window.lucide) window.lucide.createIcons();
    }
  }
});

