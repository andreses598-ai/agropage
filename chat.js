// ==========================================
// CONFIGURACIÓN Y CONSTANTES
// ==========================================
const BACKEND_URL = 'https://agroback-zf8i.onrender.com';

// Historial local de la conversación estructurado para Gemini
let conversationHistory = [];

// ==========================================
// ELEMENTOS DEL DOM
// ==========================================
const sendBtn = document.getElementById('sendBtn');
const userInput = document.getElementById('userInput');
const chatMessages = document.getElementById('chatMessages');

// ==========================================
// EVENT LISTENERS
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    if (sendBtn && userInput) {
        sendBtn.addEventListener('click', handleSendMessage);

        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleSendMessage();
            }
        });
    }
});

// ==========================================
// LÓGICA PRINCIPAL DE ENVÍO Y CONEXIÓN
// ==========================================
async function handleSendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    appendMessage(text, 'user');
    userInput.value = '';

    // Añadimos el mensaje del usuario al historial local
    conversationHistory.push({
        role: "user",
        parts: [{ text: text }]
    });

    const loadingMessage = appendMessage('AGROAI está analizando tu consulta...', 'loading');

    try {
        // Enviamos la propiedad 'conversationHistory' que el backend está esperando exactamente
        const response = await fetch(BACKEND_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ conversationHistory: conversationHistory })
        });

        const data = await response.json();
        loadingMessage.remove();

        if (response.ok && data.reply) {
            const botReply = data.reply;
            
            appendMessage(botReply, 'bot');

            // Añadimos la respuesta del bot al historial local
            conversationHistory.push({
                role: "model",
                parts: [{ text: botReply }]
            });

        } else {
            console.error('Detalle del error del servidor:', data);
            appendMessage(data.error || 'Error al procesar la solicitud en el servidor.', 'bot');
        }

    } catch (error) {
        console.error('Error de conexión:', error);
        loadingMessage.remove();
        appendMessage('Hubo un problema de conexión con el servidor backend.', 'bot');
    }
}

// ==========================================
// FUNCIÓN AUXILIAR PARA RENDERIZAR MENSAJES
// ==========================================
function appendMessage(text, type) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${type}`;

    if (type === 'bot') {
        const formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
        msgDiv.innerHTML = formattedText;
    } else {
        msgDiv.textContent = text;
    }

    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return msgDiv;
}