// Axios Configuration
axios.defaults.baseURL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const registerBtn = document.getElementById('registerBtn');
    const registerSpinner = document.getElementById('registerSpinner');

    // Toast Elements
    const registerToastElement = document.getElementById('registerToast');
    const toastMessage = document.getElementById('toastMessage');
    const registerToast = new bootstrap.Toast(registerToastElement);

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // फॉर्म को डिफ़ॉल्ट रूप से सबमिट होने से रोकें

        const name = nameInput.value;
        const email = emailInput.value;
        const password = passwordInput.value;

        // Button Loading State
        registerBtn.disabled = true;
        registerSpinner.classList.remove('d-none');

        try {
            // Backend API को Axios POST Request भेजें
            const response = await axios.post('/auth/register', { name, email, password });

            // Success Toast दिखाएँ
            registerToastElement.classList.replace('bg-danger', 'bg-success');
            toastMessage.innerText = response.data.message || "Registration Successful! Redirecting to login...";
            registerToast.show();

            // 2 सेकंड बाद Login पेज पर भेज दें
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);

        } catch (error) {
            // Error Toast दिखाएँ (जैसे Email already exists)
            registerToastElement.classList.replace('bg-success', 'bg-danger');
            
            if (error.response && error.response.data) {
                toastMessage.innerText = error.response.data.message;
            } else {
                toastMessage.innerText = "Server error! Please try again.";
            }
            registerToast.show();
        } finally {
            // Button को वापस Normal करें
            registerBtn.disabled = false;
            registerSpinner.classList.add('d-none');
        }
    });
});