document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    // --- Helper function to add a message to the chat box ---
    const addMessageToBox = (text, sender) => {
        const messageElement = document.createElement('div');
        // Add classes for styling based on the sender (user or bot)
        messageElement.classList.add('chat-message', `${sender}-message`);
        messageElement.textContent = text;
        chatBox.appendChild(messageElement);
        // Automatically scroll to the bottom of the chat box
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    };

    // --- Handle form submission ---
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevent the default form submission (page reload)

        const userText = userInput.value.trim();
        if (!userText) {
            return; // Don't send empty messages
        }

        // 1. Add the user's message to the chat box
        addMessageToBox(userText, 'user');
        userInput.value = ''; // Clear the input field

        // 2. Show a temporary "Thinking..." message from the bot
        const thinkingMessage = addMessageToBox('Thinking...', 'bot');
        thinkingMessage.id = 'thinking-message'; // Assign an ID to find and replace it later

        try {
            // 3. Send the user's message as a POST request to the backend
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    // The backend expects the message in a 'conversation' array
                    conversation: [{ role: 'user', text: userText }],
                }),
            });

            if (!response.ok) {
                // If the server response is not OK (e.g., 404, 500), throw an error
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();

            // 4. When the response arrives, replace "Thinking..." with the AI's reply
            const botReply = data.result;
            if (botReply) {
                thinkingMessage.textContent = botReply;
            } else {
                // Handle cases where the response is OK but the 'result' is missing
                thinkingMessage.textContent = 'Sorry, no response received.';
            }

        } catch (error) {
            console.error('Failed to get response from server:', error);
            // 5. If an error occurs, show a user-friendly error message
            thinkingMessage.textContent = 'Failed to get response from server.';
        } finally {
            // No matter what happens, remove the temporary ID
            thinkingMessage.id = '';
        }
    });
});
