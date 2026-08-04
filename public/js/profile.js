axios.defaults.baseURL = window.location.origin + "/api";
axios.defaults.withCredentials = true; // Session/Cookies 

document.addEventListener('DOMContentLoaded', () => {
    const profileForm = document.getElementById('profileForm');
    const passwordForm = document.getElementById('passwordForm');
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    const logoutBtn = document.getElementById('logoutBtn');

    // 1. Fetch Profile Data
    const loadProfile = async () => {
        try {
            const response = await axios.get('/profile');
            profileName.value = response.data.name;
            profileEmail.value = response.data.email;
        } catch (error) {
            console.error(error);
            if (error.response && error.response.status === 401) {
                window.location.href = 'login.html';
            }
        }
    };

    // 2. Update Profile Details
    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await axios.put('/profile', {
                name: profileName.value,
                email: profileEmail.value
            });
            alert("Profile updated successfully!");
        } catch (error) {
            alert(error.response?.data?.message || "Failed to update profile.");
        }
    });

    // 3. Change Password
    passwordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;

        try {
            await axios.put('/profile/password', { currentPassword, newPassword });
            alert("Password changed successfully!");
            passwordForm.reset(); 
        } catch (error) {
            alert(error.response?.data?.message || "Failed to change password.");
        }
    });

    // 4. Logout Logic
    logoutBtn.addEventListener('click', async () => {
        try {
            await axios.post('/auth/logout');
            window.location.href = 'login.html';
        } catch (error) {
            console.error("Error logging out", error);
        }
    });

    loadProfile();
});