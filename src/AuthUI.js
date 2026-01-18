import { SupabaseManager } from './Supabase.js';

export class AuthUI {
    constructor(onLoginSuccess) {
        this.onLoginSuccess = onLoginSuccess;
        this.createStyles();
        this.createOverlay();
        this.attachEvents();
    }

    createStyles() {
        const style = document.createElement('style');
        style.innerHTML = `
            #auth-modal {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 0, 0, 0.95);
                border: 2px solid #00f2ff;
                padding: 30px;
                border-radius: 15px;
                z-index: 100;
                display: none;
                flex-direction: column;
                gap: 15px;
                width: 300px;
                box-shadow: 0 0 20px rgba(0, 242, 255, 0.3);
            }
            #auth-modal.active { display: flex; }
            .auth-input {
                background: #111;
                border: 1px solid #333;
                color: white;
                padding: 10px;
                border-radius: 5px;
                font-family: inherit;
            }
            .auth-btn {
                background: #00f2ff;
                color: black;
                border: none;
                padding: 10px;
                cursor: pointer;
                font-weight: bold;
                border-radius: 5px;
            }
            .auth-link {
                color: #00f2ff;
                text-decoration: underline;
                cursor: pointer;
                font-size: 0.8em;
                text-align: center;
            }
            #user-status {
                position: absolute;
                top: 20px;
                right: 20px;
                color: white;
                font-size: 14px;
                text-align: right;
            }
            #logout-btn {
                background: transparent;
                border: 1px solid #ff0055;
                color: #ff0055;
                padding: 5px 10px;
                margin-top: 5px;
                cursor: pointer;
                font-size: 12px;
            }
        `;
        document.head.appendChild(style);
    }

    createOverlay() {
        // Auth Modal
        const modal = document.createElement('div');
        modal.id = 'auth-modal';
        modal.innerHTML = `
            <h2 id="auth-title">LOGIN</h2>
            <input type="email" id="auth-email" class="auth-input" placeholder="Email">
            <input type="password" id="auth-password" class="auth-input" placeholder="Password">
            <input type="text" id="auth-username" class="auth-input" placeholder="Username" style="display:none;">
            <button id="auth-submit" class="auth-btn">LOGIN</button>
            <div id="auth-toggle" class="auth-link">Need an account? Sign Up</div>
            <div id="auth-cancel" class="auth-link" style="color: #666; margin-top: 0;">Cancel</div>
        `;
        document.body.appendChild(modal);

        // User Status
        const status = document.createElement('div');
        status.id = 'user-status';
        status.innerHTML = `
            <span id="username-display">Guest</span>
            <br>
            <button id="login-btn">LOGIN</button>
            <button id="logout-btn" style="display:none;">LOGOUT</button>
        `;
        document.body.appendChild(status);

        this.elements = {
            modal: document.getElementById('auth-modal'),
            title: document.getElementById('auth-title'),
            email: document.getElementById('auth-email'),
            password: document.getElementById('auth-password'),
            username: document.getElementById('auth-username'),
            submit: document.getElementById('auth-submit'),
            toggle: document.getElementById('auth-toggle'),
            cancel: document.getElementById('auth-cancel'),
            userDisplay: document.getElementById('username-display'),
            loginBtn: document.getElementById('login-btn'),
            logoutBtn: document.getElementById('logout-btn')
        };

        this.isSignup = false;
    }

    attachEvents() {
        this.elements.loginBtn.onclick = () => this.showModal();
        this.elements.cancel.onclick = () => this.hideModal();

        this.elements.toggle.onclick = () => {
            this.isSignup = !this.isSignup;
            this.updateFormState();
        };

        this.elements.submit.onclick = () => this.handleSubmit();

        this.elements.logoutBtn.onclick = async () => {
            await SupabaseManager.signOut();
            this.updateUserDisplay(null);
        };

        // Check initial session
        SupabaseManager.getUser().then(user => this.updateUserDisplay(user));
    }

    updateFormState() {
        if (this.isSignup) {
            this.elements.title.innerText = 'SIGN UP';
            this.elements.username.style.display = 'block';
            this.elements.submit.innerText = 'CREATE ACCOUNT';
            this.elements.toggle.innerText = 'Already have an account? Login';
        } else {
            this.elements.title.innerText = 'LOGIN';
            this.elements.username.style.display = 'none';
            this.elements.submit.innerText = 'LOGIN';
            this.elements.toggle.innerText = 'Need an account? Sign Up';
        }
    }

    showModal() {
        this.elements.modal.classList.add('active');
    }

    hideModal() {
        this.elements.modal.classList.remove('active');
    }

    updateUserDisplay(user) {
        if (user) {
            // Fetch profile if needed, but for now use metadata
            const name = user.user_metadata?.username || user.email;
            this.elements.userDisplay.innerText = name;
            this.elements.loginBtn.style.display = 'none';
            this.elements.logoutBtn.style.display = 'inline-block';
            if (this.onLoginSuccess) this.onLoginSuccess(user);
        } else {
            this.elements.userDisplay.innerText = 'Guest';
            this.elements.loginBtn.style.display = 'inline-block';
            this.elements.logoutBtn.style.display = 'none';
        }
    }

    async handleSubmit() {
        const email = this.elements.email.value;
        const password = this.elements.password.value;
        const username = this.elements.username.value;

        if (!email || !password) return alert('Please fill in fields');

        this.elements.submit.innerText = '...';

        let result;
        if (this.isSignup) {
            if (!username) return alert('Username required');
            result = await SupabaseManager.signUp(email, password, username);
        } else {
            result = await SupabaseManager.signIn(email, password);
        }

        this.elements.submit.innerText = this.isSignup ? 'CREATE ACCOUNT' : 'LOGIN';

        if (result.error) {
            alert(result.error.message);
        } else {
            this.hideModal();
            this.updateUserDisplay(result.data.user);
        }
    }
}
