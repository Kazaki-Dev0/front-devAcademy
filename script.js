//Configurações Globais
const API_URL = "http://localhost:5253/api";
const TOKEN_KEY = 'app_auth_token';

//mostrar mensagem de ERRO ou SUCESSO no login e no registro
const messageBox = document.getElementById('message-box')
function mostrarMensagem(texto, type='error'){
    if(!messageBox)return;
    messageBox.textContent = texto;
    messageBox.className = type === 'error' ? 'message-box error' : 'message-box success';
    messageBox.style.display = 'block';
    setTimeout(() => {messageBox.style.display = 'none';}, 4000);
}

//LOGIN 
const loginForm = document.getElementById('login-form');
if(loginForm){
    const loginEmail = document.getElementById('login-email');
    const loginSenha = document.getElementById('login-password');
    const loginBtn = document.getElementById('login-btn');

        const loginSection = document.getElementById('login-section');
        const dashboardSection = document.getElementById('dashboard-section');
        const fetchDataBtn = document.getElementById('fetch-data-btn');
        const apiDataBox = document.getElementById('api-data');
        const logoutBtn = document.getElementById('logout-btn');

    function initIndex(){
        const token = localStorage.getItem(TOKEN_KEY);
        if(token){
            loginSection.classList.add('hidden');
            dashboardSection.classList.remove('hidden');
        } else{
            dashboardSection.classList.add('hidden');
            loginSection.classList.remove('hidden');
        }
    }

    loginForm.addEventListener('submit', async(event) => {
        event.preventDefault();
        const email = loginEmail.value;
        const senha = loginSenha.value;
      


        try{
            loginBtn.disabled = true;
            loginBtn.textContent = 'Aguarde...';

            const response = await fetch(`${API_URL}/Auth/login`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email, senha})
            });
            const dados = await response.json();
            if(!response.ok) throw new Error(dados.message || 'Credenciais inválidas');

            if(dados.token){
                localStorage.setItem(TOKEN_KEY, dados.token);
                initIndex();

                /*sessionStorage.setItem('userEmail', email); */
        } 
        } catch(error){
            mostrarMensagem(error, 'error');
        } finally{
            loginBtn.disabled = false;
            loginBtn.textContent = 'Entrar';
        }
 });

 function logout(){
    localStorage.removeItem(TOKEN_KEY);
    initIndex();
    apiDataBox.style.display = 'none';
 }
 logoutBtn.addEventListener('click', logout);

 initIndex();
}

//Registro
const registerForm = document.getElementById('register-form');

if(registerForm){
    if(localStorage.getItem(TOKEN_KEY)){
        window.location.href = 'index.html';
    }
    const registerNome = document.getElementById('login-nome');
    const registerEmail = document.getElementById('login-email');
    const registerSenha = document.getElementById('login-password');
    const registerBtn = document.getElementById('submit-btn');
    const registerConfirmSenha = document.getElementById('confirm-password');
    const registerRole = document.getElementById('role');

    registerForm.addEventListener('submit', async (event) => {
        console.log('Formulário de registro submetido');
        event.preventDefault();
        const nome = registerNome.value;
        const email = registerEmail.value;
        const senha = registerSenha.value;
        const confirmSenha = registerConfirmSenha.value;
        const role = registerRole.value;

        if(senha !== confirmSenha){
            mostrarMensagem('As senhas não coincidem.', 'error');
            return;

        }
        try{
            registerBtn.disabled = true;
            registerBtn.textContent = 'Registrando...';

            const response = await fetch(`${API_URL}/Auth/register`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ nome, email, senha, role })
            });
            
            const dados = await response.json();

            if(!response.ok) throw new Error(dados.message || 'Erro ao registrar');

            alert('Registro efetuado com sucesso!');
            window.location.href = 'index.html';
        } catch(error){
            mostrarMensagem(error, 'error');
        } finally{
            registerBtn.disabled = false;
            registerBtn.textContent = 'Registrar';
        }
    });

}
