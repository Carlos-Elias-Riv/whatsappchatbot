# WhatsApp Chatbot with Meta API & Claude Sonnet 4.5

A basic WhatsApp chatbot implementation using the native Meta/WhatsApp Business API (no Twilio dependency) powered by Claude Sonnet 4.5 for intelligent responses.

## Overview

This project demonstrates how to build a WhatsApp chatbot using:
- **Meta WhatsApp Business API** - Direct integration with WhatsApp
- **Claude Sonnet 4.5** - AI-powered conversational responses
- **Node.js** - Backend server for handling webhooks

## Prerequisites

Before you begin, ensure you have:

1. **Meta Developer Account**: [Sign up here](https://developers.facebook.com/)
2. **WhatsApp Business Account**: Set up through Meta Business Suite
3. **Anthropic API Key**: [Get your API key](https://console.anthropic.com/)
4. **Node.js**: Version 18 or higher
5. **A public URL**: For webhook (use ngrok for local development)

## WhatsApp Business API Setup

### Step 1: Create a Meta App

1. Go to [Meta Developers](https://developers.facebook.com/apps)
2. Click **"Create App"**
3. Select **"Business"** as the app type
4. Fill in your app details and create the app

### Step 2: Add WhatsApp Product

1. In your app dashboard, click **"Add Product"**
2. Find **"WhatsApp"** and click **"Set Up"**
3. Select or create a **Business Account**

### Step 3: Configure WhatsApp Business API

1. In the WhatsApp section, go to **"API Setup"**
2. Note down your:
   - **Phone Number ID**: Found in the API Setup page
   - **WhatsApp Business Account ID**: In the API Setup page
   - **Access Token**: Click "Generate" (this is temporary for testing)

### Step 4: Generate a Permanent Access Token

1. Go to **"Settings"** > **"Business Settings"**
2. Navigate to **"System Users"**
3. Create a new system user or select existing
4. Add the app to the system user
5. Generate a permanent token with `whatsapp_business_messaging` permission

### Step 5: Add a Phone Number

1. You can use the test number provided by Meta initially
2. For production, you'll need to add your own verified business phone number
3. Note: The test number can only send messages to up to 5 pre-registered numbers

### Step 6: Set Up Webhook

1. In WhatsApp > **"Configuration"**
2. Click **"Edit"** in the Webhook section
3. Enter your webhook URL: `https://your-domain.com/webhook`
4. Enter a **Verify Token** (create a random string, you'll need this for your `.env`)
5. Subscribe to webhook fields:
   - `messages`

## Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd whatsappchatbot
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# WhatsApp API Configuration
WHATSAPP_API_TOKEN=your_permanent_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
WEBHOOK_VERIFY_TOKEN=your_random_verify_token

# Anthropic API Configuration
ANTHROPIC_API_KEY=your_anthropic_api_key

# Server Configuration
PORT=3000
```

## Running the Bot

### For Local Development

1. **Start the server**
```bash
npm start
```

2. **Expose your local server** (in a new terminal)
```bash
# Install ngrok if you haven't: npm install -g ngrok
ngrok http 3000
```

3. **Update your webhook URL** in Meta Developer Console with the ngrok URL:
```
https://your-ngrok-url.ngrok.io/webhook
```

4. **Test the bot**
   - Send a message to your WhatsApp Business number from a registered test number
   - The bot should respond with AI-generated messages powered by Claude

### For Production

Deploy to your preferred hosting service (Heroku, AWS, Google Cloud, etc.) and update the webhook URL accordingly.

## Project Structure

```
whatsappchatbot/
├── index.js              # Main server file
├── package.json          # Dependencies and scripts
├── .env                  # Environment variables (not in git)
├── .env.example          # Environment variables template
├── .gitignore           # Git ignore file
└── README.md            # This file
```

## How It Works

1. **Webhook Verification**: Meta verifies your webhook endpoint when you set it up
2. **Receive Messages**: When a user sends a message to your WhatsApp number, Meta sends a POST request to your webhook
3. **Process with Claude**: The message is sent to Claude Sonnet 4.5 for processing
4. **Send Response**: The bot sends Claude's response back to the user via WhatsApp API

## API Endpoints

### GET /webhook
- **Purpose**: Webhook verification by Meta
- **Parameters**: `hub.mode`, `hub.verify_token`, `hub.challenge`

### POST /webhook
- **Purpose**: Receive incoming messages from WhatsApp
- **Body**: WhatsApp message payload

### GET /
- **Purpose**: Health check endpoint
- **Response**: Simple status message

## Testing

### Register Test Phone Numbers

1. In WhatsApp > **"API Setup"**
2. Under **"To"**, click **"Add phone number"**
3. Enter a phone number and verify it with the OTP
4. You can register up to 5 test numbers with the test phone number

### Send a Test Message

1. Send a WhatsApp message to your business number from a registered test number
2. The bot should respond within a few seconds
3. Try different messages to see Claude's responses

## Troubleshooting

### Webhook Not Receiving Messages

- Ensure your webhook URL is publicly accessible
- Check that you've subscribed to the `messages` webhook field
- Verify your webhook verify token matches the one in `.env`
- Check server logs for errors

### Authentication Errors

- Verify your access token is valid and not expired
- Ensure the token has `whatsapp_business_messaging` permission
- Check that the Phone Number ID is correct

### Message Not Sending

- Verify the recipient number is registered as a test number (for test phone numbers)
- Check the API response for error messages
- Ensure you're using the correct phone number format (E.164 format)

### Claude API Errors

- Verify your Anthropic API key is valid
- Check your API usage limits
- Review Claude API error messages in server logs

## Rate Limits

- **WhatsApp Cloud API**:
  - Test numbers: Limited to 250 conversations in 24 hours
  - Production: Varies by tier, starting at 1,000 conversations/day
- **Claude API**: Depends on your Anthropic plan

## Security Best Practices

1. **Never commit** `.env` file to version control
2. **Use environment variables** for all sensitive data
3. **Implement rate limiting** to prevent abuse
4. **Validate webhook requests** from Meta (implement signature verification)
5. **Use HTTPS** for all webhook endpoints
6. **Rotate tokens regularly** for production use

## Going to Production

1. **Add your business phone number** to the WhatsApp Business Account
2. **Verify your business** through Meta Business Verification
3. **Request production access** for the WhatsApp API
4. **Implement proper error handling** and logging
5. **Set up monitoring** and alerts
6. **Consider implementing** a message queue for high volume

## Resources

- [WhatsApp Business Platform Documentation](https://developers.facebook.com/docs/whatsapp)
- [WhatsApp Cloud API Reference](https://developers.facebook.com/docs/whatsapp/cloud-api)
- [Anthropic API Documentation](https://docs.anthropic.com/)
- [Claude API Reference](https://docs.anthropic.com/en/api/messages)

## License

MIT

## Support

For issues and questions:
- WhatsApp API: [Meta Developer Community](https://developers.facebook.com/community)
- Claude API: [Anthropic Support](https://support.anthropic.com/)
