const express = require('express');
const axios = require('axios');
const Anthropic = require('@anthropic-ai/sdk');
require('dotenv').config();

const app = express();
app.use(express.json());

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Configuration from environment variables
const WHATSAPP_API_TOKEN = process.env.WHATSAPP_API_TOKEN;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const WEBHOOK_VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN;
const PORT = process.env.PORT || 3000;

// WhatsApp API base URL
const WHATSAPP_API_URL = `https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;

// Store conversation history (in production, use a proper database)
const conversationHistory = new Map();

// Health check endpoint
app.get('/', (req, res) => {
  res.send('WhatsApp Chatbot is running!');
});

// Webhook verification endpoint (GET)
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === WEBHOOK_VERIFY_TOKEN) {
    console.log('Webhook verified successfully!');
    res.status(200).send(challenge);
  } else {
    console.log('Webhook verification failed');
    res.sendStatus(403);
  }
});

// Webhook endpoint to receive messages (POST)
app.post('/webhook', async (req, res) => {
  try {
    const body = req.body;

    // Check if this is a WhatsApp message
    if (body.object === 'whatsapp_business_account') {
      // Extract message details
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const messages = value?.messages;

      if (messages && messages.length > 0) {
        const message = messages[0];
        const from = message.from; // Sender's phone number
        const messageBody = message.text?.body; // Message text
        const messageId = message.id;

        console.log(`Received message from ${from}: ${messageBody}`);

        // Mark message as read
        await markMessageAsRead(messageId);

        // Process the message and send response
        if (messageBody) {
          await handleIncomingMessage(from, messageBody);
        }
      }
    }

    // Always return 200 OK to acknowledge receipt
    res.sendStatus(200);
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.sendStatus(500);
  }
});

// Handle incoming messages and generate responses with Claude
async function handleIncomingMessage(phoneNumber, messageText) {
  try {
    // Get or create conversation history for this user
    if (!conversationHistory.has(phoneNumber)) {
      conversationHistory.set(phoneNumber, []);
    }
    const history = conversationHistory.get(phoneNumber);

    // Add user message to history
    history.push({
      role: 'user',
      content: messageText,
    });

    // Keep only last 10 messages to manage context length
    if (history.length > 10) {
      history.splice(0, history.length - 10);
    }

    // Generate response using Claude Sonnet 4.5
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 1024,
      system: 'You are a helpful WhatsApp chatbot assistant. Keep your responses concise and friendly, suitable for WhatsApp messaging. Use clear, simple language.',
      messages: history,
    });

    const assistantMessage = response.content[0].text;

    // Add assistant response to history
    history.push({
      role: 'assistant',
      content: assistantMessage,
    });

    // Send response via WhatsApp
    await sendWhatsAppMessage(phoneNumber, assistantMessage);

    console.log(`Sent response to ${phoneNumber}: ${assistantMessage}`);
  } catch (error) {
    console.error('Error handling message:', error);

    // Send error message to user
    const errorMessage = 'Sorry, I encountered an error processing your message. Please try again.';
    await sendWhatsAppMessage(phoneNumber, errorMessage);
  }
}

// Send message via WhatsApp Cloud API
async function sendWhatsAppMessage(to, text) {
  try {
    const response = await axios.post(
      WHATSAPP_API_URL,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        type: 'text',
        text: {
          preview_url: false,
          body: text,
        },
      },
      {
        headers: {
          'Authorization': `Bearer ${WHATSAPP_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('WhatsApp API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error.response?.data || error.message);
    throw error;
  }
}

// Mark message as read
async function markMessageAsRead(messageId) {
  try {
    await axios.post(
      WHATSAPP_API_URL,
      {
        messaging_product: 'whatsapp',
        status: 'read',
        message_id: messageId,
      },
      {
        headers: {
          'Authorization': `Bearer ${WHATSAPP_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error marking message as read:', error.response?.data || error.message);
  }
}

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Webhook URL: http://localhost:${PORT}/webhook`);

  // Validate environment variables
  if (!WHATSAPP_API_TOKEN) console.error('WARNING: WHATSAPP_API_TOKEN is not set');
  if (!WHATSAPP_PHONE_NUMBER_ID) console.error('WARNING: WHATSAPP_PHONE_NUMBER_ID is not set');
  if (!WEBHOOK_VERIFY_TOKEN) console.error('WARNING: WEBHOOK_VERIFY_TOKEN is not set');
  if (!process.env.ANTHROPIC_API_KEY) console.error('WARNING: ANTHROPIC_API_KEY is not set');
});
