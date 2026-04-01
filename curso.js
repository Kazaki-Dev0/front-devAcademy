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
    setTimeout(() => {messageBox.style.display = 'none';},
     4000);
}

//decodificar o playload do jwt 
function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('Erro ao decodificar o token JWT:', error);
        return null;
    }
}

//cadastro de cursos

const cursoForm = document.getElementById('curso-form');
const token = localStorage.getItem(TOKEN_KEY);
let userRole = null;

if (token) {
    const payload = parseJwt(token);
    if (payload) {
        userRole = payload.role;
    }
}

const rolesArray =  userRole ? (Array.isArray(userRole) ? userRole : [userRole]) : [];

//bloqueio de interface 
if (!token) {
    mostrarMensagem("Usuário não autenticado.", "error");
    cursoForm.style.display = "none";
    setTimeout(() => {
        console.log("Esperando um Tempinho...");
    }, 5000);
    window.location.href = 'index.html';
}else if (!rolesArray.includes('Admin') && !rolesArray.includes('Professor')) {
    mostrarMensagem("Acesso negado. Você não tem permissão para acessar esta página.");
    window.location.href = 'index.html';
}

const tituloCurso = document.getElementById('curso-titulo');
const descricaoCurso = document.getElementById('curso-descricao');
const criarCursoBtn = document.getElementById('btn-salvar-curso');
const cargaCurso = document.getElementById('curso-carga');

cursoForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const titulo = tituloCurso.value;
    const descricao = descricaoCurso.value;
    const cargaHoraria = cargaCurso.value;
    
    try {
        criarCursoBtn.disabled = true;
        criarCursoBtn.textContent = 'Criando...';

        const response = await fetch(`${API_URL}/Cursos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                titulo,
                descricao,
                cargaHoraria
            })
        });

        let dados = {};
        if (response.status !== 204) {
            dados = await response.json();
        }
        if (!response.ok) throw new Error(dados.message || 'Erro ao criar curso');

        mostrarMensagem('Curso criado com sucesso!', 'success');
        cursoForm.reset();

    } catch (error) {
        mostrarMensagem(error.message, 'error');
        //voltar aqui
    } finally {
        criarCursoBtn.disabled = false;
        criarCursoBtn.textContent = 'Salvar Curso';
    }
});

 // Lógica específica para a página de cursos
        document.addEventListener('DOMContentLoaded', () => {
            verificarPermissoes();
            carregarCursos();
        });

        // Decodifica o JWT de forma simples para ver a Role
        function parseJwt(token) {
            try {
                return JSON.parse(atob(token.split('.')[1]));
            } catch (e) {
                return null;
            }
        }

        function verificarPermissoes() {
            const token = localStorage.getItem(TOKEN_KEY);
            if (!token) {
                window.location.href = 'index.html';
                return;
            }

            const payload = parseJwt(token);
            // O nome da claim de role no ASP.NET Core geralmente é esse link longo ou "role"
            const userRole = payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || payload.role;

            if (userRole === 'Admin' || userRole === 'Professor') {
                document.getElementById('form-cadastro-curso').style.display = 'block';
            }
        }

        async function carregarCursos() {
            const lista = document.getElementById('lista-cursos');
            try {
                const response = await fetch(`${API_URL}/Cursos`);
                const cursos = await response.json();

                lista.innerHTML = cursos.map(c => `
                    <div class="curso-card">
                        <div>
                            <strong>${c.titulo}</strong> - <small>${c.cargaHoraria}h</small>
                            <br><span class="muted">${c.descricao}</span>
                        </div>
                        <button class="btn-delete admin-only" onclick="deletarCurso(${c.id})">Excluir</button>
                    </div>
                `).join('');
                
                // Re-checar visibilidade do botão excluir após renderizar
                verificarPermissoes(); 
            } catch (error) {
                lista.innerHTML = '<p class="error">Erro ao carregar cursos.</p>';
            }
        }
      

        async function deletarCurso(id) {
            if (!confirm('Deseja excluir este curso?')) return;
            const token = localStorage.getItem(TOKEN_KEY);

            try {
                const response = await fetch(`${API_URL}/Cursos/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    carregarCursos();
                } else {
                    alert('Apenas Administradores podem excluir cursos.');
                }
            } catch (error) {
                console.error(error);
            }
        }