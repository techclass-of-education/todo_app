// API Base Configuration
axios.defaults.baseURL = 'http://localhost:5000/api';
axios.defaults.withCredentials = true; // Session/Cookies भेजने के लिए ज़रूरी

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('loginBtn');
    const loginSpinner = document.getElementById('loginSpinner');
    
    // Toast Elements
    const loginToastElement = document.getElementById('loginToast');
    const toastMessage = document.getElementById('toastMessage');
    const loginToast = new bootstrap.Toast(loginToastElement);

    // 1. Password Toggle Feature (Eye Icon)
    const togglePassword = document.getElementById('togglePassword');
    const toggleIcon = document.getElementById('toggleIcon');

    togglePassword.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        toggleIcon.classList.toggle('bi-eye');
        toggleIcon.classList.toggle('bi-eye-slash');
    });

    // 2. Handle Login Form Submit using Axios
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // पेज को रिफ्रेश होने से रोकें
        const email = emailInput.value;
        const password = passwordInput.value;
        console.log(email,password)

        // Button को Loading State में बदलें
        loginBtn.disabled = true;
        loginSpinner.classList.remove('d-none');

        try {
            // Axios POST Request Backend को भेजना
            const response = await axios.post('/auth/login', { email, password });

            // Success Handling
            loginToastElement.classList.replace('bg-danger', 'bg-success');
            toastMessage.innerText = response.data.message || "Login Successful!";
            loginToast.show();

            // 1.5 सेकंड बाद Dashboard पर Redirect करें
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);

        } catch (error) {
            // Error Handling
            loginToastElement.classList.replace('bg-success', 'bg-danger');
            
            // Backend से आया हुआ Error message दिखाएं
            if (error.response && error.response.data) {
                toastMessage.innerText = error.response.data.message || "Login Failed!";
            } else {
                toastMessage.innerText = "Server error! Please try again.";
            }
            loginToast.show();
        } finally {
            // Button को वापस Normal State में लाएं
            loginBtn.disabled = false;
            loginSpinner.classList.add('d-none');
        }
    });
});