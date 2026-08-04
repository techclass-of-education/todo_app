// Axios Configuration
axios.defaults.baseURL = window.location.origin + "/api";
axios.defaults.withCredentials = true; // Session/Cookies 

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
        e.preventDefault(); 

        const name = nameInput.value;
        const email = emailInput.value;
        const password = passwordInput.value;

        // Button Loading State
        registerBtn.disabled = true;
        registerSpinner.classList.remove('d-none');

        try {
            // Backend API Axios POST Request
            const response = await axios.post('/auth/register', { name, email, password });

            // Success Toast 
            registerToastElement.classList.replace('bg-danger', 'bg-success');
            toastMessage.innerText = response.data.message || "Registration Successful! Redirecting to login...";
            registerToast.show();

            // 2s Login redirect 
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);

        } catch (error) {
            // Error Toast (if Email already exists)
            registerToastElement.classList.replace('bg-success', 'bg-danger');
            
            if (error.response && error.response.data) {
                toastMessage.innerText = error.response.data.message;
            } else {
                toastMessage.innerText = "Server error! Please try again.";
            }
            registerToast.show();
        } finally {
            // Button Normal
            registerBtn.disabled = false;
            registerSpinner.classList.add('d-none');
        }
    });
});