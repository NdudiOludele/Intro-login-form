document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const authTitle = document.getElementById('auth-title');
  const authSubtitle = document.getElementById('auth-subtitle');
  const formTabs = document.getElementById('form-tabs');
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  
  // Custom Toast Modal Elements
  const toastOverlay = document.getElementById('toast-overlay');
  const toastIcon = document.getElementById('toast-icon');
  const toastTitle = document.getElementById('toast-title');
  const toastDesc = document.getElementById('toast-desc');
  const toastBtn = document.getElementById('toast-btn');

  // Input Fields
  const loginEmail = document.getElementById('login-email');
  const loginPassword = document.getElementById('login-password');
  const signupUsername = document.getElementById('signup-username');
  const signupEmail = document.getElementById('signup-email');
  const signupPassword = document.getElementById('signup-password');
  
  // Strength Indicator Elements
  const strengthContainer = document.getElementById('strength-container');
  const strengthBars = [
    document.getElementById('strength-bar-1'),
    document.getElementById('strength-bar-2'),
    document.getElementById('strength-bar-3')
  ];
  const strengthText = document.getElementById('strength-text');

  // --- Password Toggle SVGs (Path strings) ---
  const eyeOpenPaths = [
    'M15 12a3 3 0 11-6 0 3 3 0 016 0z',
    'M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
  ];
  const eyeClosedPaths = [
    'M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18',
    '' // Empty second path to hide the outer border for closed eye look
  ];

  // --- Social Auth Mock Event Listeners ---
  const socialGoogleBtn = document.getElementById('social-google');
  const socialGithubBtn = document.getElementById('social-github');

  socialGoogleBtn.addEventListener('click', () => {
    showToast(true, 'Google Auth Redirect', 'Redirecting to OAuth identity provider...');
  });

  socialGithubBtn.addEventListener('click', () => {
    showToast(true, 'GitHub Auth Redirect', 'Redirecting to OAuth identity provider...');
  });

  // --- Tab Switching Logic ---
  const switchForm = (tab) => {
    if (tab === 'login') {
      // Set tab indicators & active styles
      formTabs.setAttribute('data-active', 'login');
      tabLogin.classList.add('active');
      tabLogin.setAttribute('aria-selected', 'true');
      tabSignup.classList.remove('active');
      tabSignup.setAttribute('aria-selected', 'false');
      
      // Update form headers dynamically
      authTitle.textContent = 'Welcome Back';
      authSubtitle.textContent = 'Secure authorization required to access workspace';
      
      // Switch active visible forms
      signupForm.classList.remove('active');
      setTimeout(() => {
        loginForm.classList.add('active');
      }, 150);
    } else {
      // Set tab indicators & active styles
      formTabs.setAttribute('data-active', 'signup');
      tabSignup.classList.add('active');
      tabSignup.setAttribute('aria-selected', 'true');
      tabLogin.classList.remove('active');
      tabLogin.setAttribute('aria-selected', 'false');
      
      // Update form headers dynamically
      authTitle.textContent = 'Create Account';
      authSubtitle.textContent = 'Configure credentials to provision standard workstation';
      
      // Switch active visible forms
      loginForm.classList.remove('active');
      setTimeout(() => {
        signupForm.classList.add('active');
      }, 150);
    }
  };

  tabLogin.addEventListener('click', () => switchForm('login'));
  tabSignup.addEventListener('click', () => switchForm('signup'));

  // --- Password Visibility Toggle Handler ---
  const setupPasswordToggles = () => {
    const toggles = document.querySelectorAll('.password-toggle-btn');
    toggles.forEach(toggle => {
      toggle.addEventListener('click', () => {
        const targetId = toggle.getAttribute('data-target');
        const input = document.getElementById(targetId);
        const paths = toggle.querySelectorAll('svg path');

        if (input.type === 'password') {
          input.type = 'text';
          toggle.setAttribute('aria-label', 'Hide password');
          // Update SVG paths securely
          paths[0].setAttribute('d', eyeClosedPaths[0]);
          paths[1].setAttribute('d', eyeClosedPaths[1]);
        } else {
          input.type = 'password';
          toggle.setAttribute('aria-label', 'Show password');
          // Update SVG paths securely
          paths[0].setAttribute('d', eyeOpenPaths[0]);
          paths[1].setAttribute('d', eyeOpenPaths[1]);
        }
      });
    });
  };
  setupPasswordToggles();

  // --- Helper Functions: Input Errors Rendering (Securely) ---
  const showError = (inputElement, errorElementId, message) => {
    const errorSpan = document.getElementById(errorElementId);
    inputElement.classList.add('invalid');
    errorSpan.textContent = message; // Safe text injection
    errorSpan.classList.add('visible');
  };

  const clearError = (inputElement, errorElementId) => {
    const errorSpan = document.getElementById(errorElementId);
    inputElement.classList.remove('invalid');
    errorSpan.classList.remove('visible');
    errorSpan.textContent = ''; // Reset securely
  };

  // --- Form Input Validations ---
  const validateEmailFormat = (email) => {
    // Simple RFC 5322 validation regex (avoids catastrophic backtracking)
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return emailRegex.test(email);
  };

  const validateUsername = (username) => {
    // Only safe alphanumeric and underscores allowed
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
  };

  // --- Password Strength Evaluator ---
  const evaluatePasswordStrength = (password) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const updateStrengthUI = (score, passwordLength) => {
    // Hide indicator if input is empty
    if (passwordLength === 0) {
      strengthContainer.classList.remove('visible');
      return;
    }
    
    strengthContainer.classList.add('visible');
    
    // Reset classes
    strengthBars.forEach(bar => {
      bar.classList.remove('strength-weak', 'strength-fair', 'strength-strong');
    });

    if (score <= 1) {
      strengthBars[0].classList.add('strength-weak');
      strengthText.textContent = 'Password Security: Vulnerable (Weak)';
      strengthText.style.color = 'var(--color-error)';
    } else if (score === 2) {
      strengthBars[0].classList.add('strength-fair');
      strengthBars[1].classList.add('strength-fair');
      strengthText.textContent = 'Password Security: Moderate (Fair)';
      strengthText.style.color = 'var(--color-warning)';
    } else {
      strengthBars[0].classList.add('strength-strong');
      strengthBars[1].classList.add('strength-strong');
      strengthBars[2].classList.add('strength-strong');
      strengthText.textContent = 'Password Security: Compliant (Strong)';
      strengthText.style.color = 'var(--color-success)';
    }
  };

  // --- Input Real-Time Validation Listeners ---
  loginEmail.addEventListener('input', () => {
    if (!loginEmail.value) {
      clearError(loginEmail, 'login-email-error');
    } else if (!validateEmailFormat(loginEmail.value)) {
      showError(loginEmail, 'login-email-error', 'Please provide a valid email structure.');
    } else {
      clearError(loginEmail, 'login-email-error');
    }
  });

  loginPassword.addEventListener('input', () => {
    if (loginPassword.value.length > 0) {
      clearError(loginPassword, 'login-password-error');
    }
  });

  signupUsername.addEventListener('input', () => {
    if (!signupUsername.value) {
      clearError(signupUsername, 'signup-username-error');
    } else if (signupUsername.value.length < 3) {
      showError(signupUsername, 'signup-username-error', 'Username must be at least 3 characters.');
    } else if (!validateUsername(signupUsername.value)) {
      showError(signupUsername, 'signup-username-error', 'Only alphanumeric characters & underscores allowed.');
    } else {
      clearError(signupUsername, 'signup-username-error');
    }
  });

  signupEmail.addEventListener('input', () => {
    if (!signupEmail.value) {
      clearError(signupEmail, 'signup-email-error');
    } else if (!validateEmailFormat(signupEmail.value)) {
      showError(signupEmail, 'signup-email-error', 'Please provide a valid email structure.');
    } else {
      clearError(signupEmail, 'signup-email-error');
    }
  });

  signupPassword.addEventListener('input', () => {
    const val = signupPassword.value;
    const score = evaluatePasswordStrength(val);
    updateStrengthUI(score, val.length);

    if (!val) {
      clearError(signupPassword, 'signup-password-error');
    } else if (val.length < 8) {
      showError(signupPassword, 'signup-password-error', 'Password must be at least 8 characters long.');
    } else {
      clearError(signupPassword, 'signup-password-error');
    }
  });

  // --- Secure Toast Modal Rendering ---
  const showToast = (isSuccess, title, description) => {
    // Clear icons first securely
    toastIcon.replaceChildren();
    
    // Create new elements securely
    const svgNS = "http://www.w3.org/2000/svg";
    const svgEl = document.createElementNS(svgNS, "svg");
    svgEl.setAttribute("fill", "none");
    svgEl.setAttribute("stroke", "currentColor");
    svgEl.setAttribute("stroke-width", "2.5");
    svgEl.setAttribute("viewBox", "0 0 24 24");
    
    const pathEl = document.createElementNS(svgNS, "path");
    pathEl.setAttribute("stroke-linecap", "round");
    pathEl.setAttribute("stroke-linejoin", "round");

    if (isSuccess) {
      toastIcon.classList.remove('error-icon');
      // Checkmark icon
      pathEl.setAttribute("d", "M5 13l4 4L19 7");
      svgEl.appendChild(pathEl);
      toastIcon.appendChild(svgEl);
    } else {
      toastIcon.classList.add('error-icon');
      // Alert triangle icon
      pathEl.setAttribute("d", "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z");
      svgEl.appendChild(pathEl);
      toastIcon.appendChild(svgEl);
    }

    toastTitle.textContent = title;
    toastDesc.textContent = description;
    toastOverlay.classList.add('active');
  };

  const hideToast = () => {
    toastOverlay.classList.remove('active');
  };
  
  toastBtn.addEventListener('click', hideToast);

  // --- Sign In Submission Handler ---
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let hasErrors = false;

    // Email check
    if (!loginEmail.value) {
      showError(loginEmail, 'login-email-error', 'Email is required.');
      hasErrors = true;
    } else if (!validateEmailFormat(loginEmail.value)) {
      showError(loginEmail, 'login-email-error', 'Please provide a valid email structure.');
      hasErrors = true;
    }

    // Password check
    if (!loginPassword.value) {
      showError(loginPassword, 'login-password-error', 'Password is required.');
      hasErrors = true;
    }

    if (hasErrors) return;

    // Simulate login loading state
    const submitBtn = document.getElementById('login-submit');
    const btnText = submitBtn.querySelector('span');
    const spinner = submitBtn.querySelector('.spinner');

    btnText.textContent = 'Verifying Integrity...';
    spinner.style.display = 'inline-block';
    submitBtn.disabled = true;

    setTimeout(() => {
      // Mock validation successful
      btnText.textContent = 'Authorize Access';
      spinner.style.display = 'none';
      submitBtn.disabled = false;
      
      showToast(
        true, 
        'Authorization Successful', 
        `Secured token assigned to ${loginEmail.value}. Redirecting to developers cluster...`
      );
      
      loginForm.reset();
    }, 1500);
  });

  // --- Sign Up Submission Handler ---
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let hasErrors = false;

    // Username check
    if (!signupUsername.value) {
      showError(signupUsername, 'signup-username-error', 'Username is required.');
      hasErrors = true;
    } else if (signupUsername.value.length < 3) {
      showError(signupUsername, 'signup-username-error', 'Username must be at least 3 characters.');
      hasErrors = true;
    } else if (!validateUsername(signupUsername.value)) {
      showError(signupUsername, 'signup-username-error', 'Only alphanumeric characters & underscores allowed.');
      hasErrors = true;
    }

    // Email check
    if (!signupEmail.value) {
      showError(signupEmail, 'signup-email-error', 'Email is required.');
      hasErrors = true;
    } else if (!validateEmailFormat(signupEmail.value)) {
      showError(signupEmail, 'signup-email-error', 'Please provide a valid email structure.');
      hasErrors = true;
    }

    // Password check
    const passwordVal = signupPassword.value;
    const strengthScore = evaluatePasswordStrength(passwordVal);

    if (!passwordVal) {
      showError(signupPassword, 'signup-password-error', 'Password is required.');
      hasErrors = true;
    } else if (passwordVal.length < 8) {
      showError(signupPassword, 'signup-password-error', 'Password must be at least 8 characters.');
      hasErrors = true;
    } else if (strengthScore < 2) {
      showError(signupPassword, 'signup-password-error', 'Password is too vulnerable. Add numbers or symbols.');
      hasErrors = true;
    }

    // Terms Checkbox check
    const termsCheckbox = document.getElementById('signup-terms');
    if (!termsCheckbox.checked) {
      showToast(false, 'Policy Agreement Required', 'You must accept the workstation security guidelines to provision an account.');
      hasErrors = true;
    }

    if (hasErrors) return;

    // Simulate signup loading state
    const submitBtn = document.getElementById('signup-submit');
    const btnText = submitBtn.querySelector('span');
    const spinner = submitBtn.querySelector('.spinner');

    btnText.textContent = 'Provisioning Cluster...';
    spinner.style.display = 'inline-block';
    submitBtn.disabled = true;

    setTimeout(() => {
      btnText.textContent = 'Provision Workstation';
      spinner.style.display = 'none';
      submitBtn.disabled = false;
      
      showToast(
        true, 
        'Workstation Provisioned', 
        `Welcome ${signupUsername.value}! Your development environment setup is complete. Check email for details.`
      );
      
      signupForm.reset();
      strengthContainer.classList.remove('visible');
      // Switch back to login form dynamically
      switchForm('login');
    }, 1800);
  });

  // --- Forgot Password Handler ---
  const forgotPassLink = document.getElementById('link-forgot-password');
  forgotPassLink.addEventListener('click', (e) => {
    e.preventDefault();
    if (!loginEmail.value) {
      showError(loginEmail, 'login-email-error', 'Provide your email above to initiate recovery.');
      showToast(false, 'Email Identification Required', 'Please enter your registered email address first.');
    } else if (!validateEmailFormat(loginEmail.value)) {
      showError(loginEmail, 'login-email-error', 'Please provide a valid email structure.');
    } else {
      clearError(loginEmail, 'login-email-error');
      showToast(true, 'Recovery Sequence Initiated', `A cryptographic password reset link has been dispatched to ${loginEmail.value}.`);
    }
  });
});
