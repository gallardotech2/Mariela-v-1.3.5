const Eythan = {
    chats: [],
    chatActual: null,
    contexto: [],
    pdfContent: null,
    pdfName: null,

    init() {
        this.cargarDatos();
        this.reconstruirContexto();
        this.configurarEventos();
        this.mostrarChat();
    },

    cargarDatos() {
        const chatsGuardados = localStorage.getItem('eythan_chats');
        this.chats = chatsGuardados ? JSON.parse(chatsGuardados) : [];

        if (this.chats.length === 0) this.nuevoChat();
    },

    guardarDatos() {
        localStorage.setItem('eythan_chats', JSON.stringify(this.chats));
    },

    nuevoChat() {
        const chat = {
            id: Date.now(),
            titulo: 'Nuevo Chat',
            mensajes: []
        };
        this.chats.push(chat);
        this.chatActual = chat.id;
        this.contexto = [];
        this.guardarDatos();
        this.actualizarLista();
        this.mostrarChat();
    },

    reconstruirContexto() {
        const chat = this.getChatActual();
        if (!chat) return;
        this.contexto = [];
        const mensajes = chat.mensajes || [];
        const ultimos = mensajes.slice(-30);
        for (const msg of ultimos) {
            if (msg.role === 'user' || msg.role === 'assistant') {
                this.contexto.push({ role: msg.role, content: msg.content });
            }
        }
    },

    cambiarChat(id) {
        this.chatActual = id;
        this.reconstruirContexto();
        this.actualizarLista();
        this.mostrarChat();
        
        if (window.innerWidth <= 768) {
            document.querySelector('.sidebar').classList.remove('active');
            document.getElementById('sidebarOverlay').classList.remove('active');
        }
    },

    eliminarChat(id) {
        this.chats = this.chats.filter(c => c.id !== id);
        if (this.chats.length === 0) this.nuevoChat();
        else if (this.chatActual === id) this.cambiarChat(this.chats[0].id);
        this.guardarDatos();
        this.actualizarLista();
        this.mostrarChat();
    },

    getChatActual() {
        return this.chats.find(c => c.id === this.chatActual) || this.chats[0];
    },

    actualizarLista() {
        const lista = document.getElementById('chatList');
        lista.innerHTML = this.chats.map(chat => `
            <div class="chat-item ${chat.id === this.chatActual ? 'active' : ''}" data-id="${chat.id}">
                <span>💬</span>
                <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${this.escapeHtml(chat.titulo)}</span>
                <button class="delete" data-id="${chat.id}">×</button>
            </div>
        `).join('');

        lista.querySelectorAll('.chat-item').forEach(item => {
            item.addEventListener('click', e => {
                if (!e.target.classList.contains('delete')) this.cambiarChat(Number(item.dataset.id));
            });
        });

        lista.querySelectorAll('.delete').forEach(btn => {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                this.eliminarChat(Number(btn.dataset.id));
            });
        });
    },

    mostrarChat() {
        const chat = this.getChatActual();
        document.getElementById('chatTitle').textContent = chat.titulo;
        
        const messages = document.getElementById('messages');
        if (chat.mensajes.length === 0) {
            messages.innerHTML = `
                <div class="message bot">
                    <div class="avatar">E</div>
                    <div class="content">
                        <p>Hola, soy <strong>Eythan AI</strong>.</p>
                        <p>¿En qué puedo ayudarte?</p>
                    </div>
                </div>
            `;
        } else {
            messages.innerHTML = chat.mensajes.map(m => `
                <div class="message ${m.role === 'user' ? 'user' : 'bot'}">
                    <div class="avatar">${m.role === 'user' ? 'U' : 'E'}</div>
                    <div class="content"><p>${this.escapeHtml(m.content)}</p></div>
                </div>
            `).join('');
        }
        this.scrollToBottom();
    },

    scrollToBottom() {
        const messages = document.getElementById('messages');
        requestAnimationFrame(() => {
            messages.scrollTo({
                top: messages.scrollHeight,
                behavior: 'instant'
            });
        });
    },

    async procesarPDF(file) {
        if (file.size > 10 * 1024 * 1024) {
            alert('El archivo es muy grande. Máximo 10MB.');
            return;
        }

        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
            alert('Solo se permiten archivos PDF.');
            return;
        }

        const formData = new FormData();
        formData.append('pdf', file);

        try {
            const response = await fetch('api.php?action=pdf', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                this.pdfContent = data.content;
                this.pdfName = file.name;
                this.mostrarPDFAdjunto(file.name);
                
                const chat = this.getChatActual();
                chat.mensajes.push({
                    role: 'user',
                    content: `[He adjuntado el PDF: ${file.name}]\n\n`,
                    hasPdf: true
                });
                this.guardarDatos();
                this.mostrarChat();
            } else {
                alert('Error al procesar PDF: ' + data.error);
            }
        } catch (error) {
            alert('Error al subir el PDF: ' + error.message);
        }
    },

    mostrarPDFAdjunto(nombre) {
        const indicator = document.getElementById('pdfIndicator');
        const nameSpan = document.getElementById('pdfName');
        indicator.style.display = 'flex';
        nameSpan.textContent = nombre.length > 20 ? nombre.substring(0, 17) + '...' : nombre;
    },

    quitarPDF() {
        this.pdfContent = null;
        this.pdfName = null;
        document.getElementById('pdfIndicator').style.display = 'none';
        document.getElementById('pdfInput').value = '';
    },

    cerrarTeclado() {
        const input = document.getElementById('messageInput');
        input.blur();
        setTimeout(() => {
            if (document.activeElement && document.activeElement !== document.body) {
                document.activeElement.blur();
            }
        }, 10);
    },

    async enviarMensaje(texto) {
        const chat = this.getChatActual();
        
        let contenidoMensaje = texto;
        if (this.pdfContent) {
            contenidoMensaje = `[El usuario ha adjuntado un documento PDF llamado "${this.pdfName}". El contenido del PDF es:\n\n${this.pdfContent}\n\n]` + texto;
        }
        
        chat.mensajes.push({ role: 'user', content: texto });
        if (chat.titulo === 'Nuevo Chat') chat.titulo = texto.substring(0, 25) + (texto.length > 25 ? '...' : '');
        
        this.guardarDatos();
        this.actualizarLista();
        this.mostrarChat();

        this.mostrarTyping();

        try {
            const respuesta = await this.llamarAPI(contenidoMensaje);

            this.ocultarTyping();
            chat.mensajes.push({ role: 'assistant', content: respuesta });
            this.quitarPDF();
            this.guardarDatos();
            this.mostrarChat();
        } catch (error) {
            this.ocultarTyping();
            const msgError = error.message || 'Error desconocido';
            chat.mensajes.push({ role: 'assistant', content: 'Error: ' + msgError });
            this.guardarDatos();
            this.mostrarChat();
        }
    },

    async llamarAPI(mensaje) {
        const response = await fetch('api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mensaje: mensaje,
                contexto: this.contexto
            })
        });

        const data = await response.json();
        
        if (data.success && data.response) {
            this.contexto.push({ role: 'user', content: mensaje });
            this.contexto.push({ role: 'assistant', content: data.response });
            return data.response;
        }
        
        const errorMsg = data.error || 'Sin respuesta';
        throw new Error(errorMsg);
    },

    mostrarTyping() {
        const messages = document.getElementById('messages');
        const typing = document.createElement('div');
        typing.className = 'message bot typing active';
        typing.id = 'typing';
        typing.innerHTML = `
            <div class="avatar">E</div>
            <div class="content"><div class="typing"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div></div>
        `;
        messages.appendChild(typing);
        this.scrollToBottom();
    },

    ocultarTyping() {
        const typing = document.getElementById('typing');
        if (typing) typing.remove();
    },

    escapeHtml(t) {
        const d = document.createElement('div');
        d.textContent = t;
        return d.innerHTML;
    },

    configurarEventos() {
        document.getElementById('btnNewChat').addEventListener('click', () => this.nuevoChat());
        
        document.getElementById('chatForm').addEventListener('submit', async e => {
            e.preventDefault();
            const input = document.getElementById('messageInput');
            const texto = input.value.trim();
            if (!texto) return;
            input.value = '';
            this.cerrarTeclado();
            await this.enviarMensaje(texto);
        });

        document.getElementById('btnMenu').addEventListener('click', () => {
            document.querySelector('.sidebar').classList.toggle('active');
            document.getElementById('sidebarOverlay').classList.toggle('active');
        });

        document.getElementById('sidebarOverlay').addEventListener('click', () => {
            document.querySelector('.sidebar').classList.remove('active');
            document.getElementById('sidebarOverlay').classList.remove('active');
        });

        document.getElementById('pdfInput').addEventListener('change', e => {
            if (e.target.files.length > 0) {
                this.procesarPDF(e.target.files[0]);
            }
        });

        document.getElementById('pdfRemove').addEventListener('click', () => {
            this.quitarPDF();
        });
    }
};

document.addEventListener('DOMContentLoaded', () => Eythan.init());
