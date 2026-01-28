/**
 * Logic for sending SMS notifications.
 * This can be configured to use Twilio, MessageBird, or a Mock logger for development.
 */

export interface SMSPayload {
    to: string;
    message: string;
}

export async function sendSMS({ to, message }: SMSPayload): Promise<{ success: boolean; id?: string }> {
    // In a real scenario, you would use an API key from process.env
    const isMockMode = process.env.SMS_MODE !== 'production';

    if (isMockMode) {
        console.log('-------------------------------------------');
        console.log(`[MOCK SMS SENT]`);
        console.log(`Destination: ${to}`);
        console.log(`Content: ${message}`);
        console.log('-------------------------------------------');

        return { success: true, id: 'mock_' + Math.random().toString(36).substr(2, 9) };
    }

    // Example Twilio Implementation (commented out for now)
    /*
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const client = require('twilio')(accountSid, authToken);
  
    try {
      const response = await client.messages.create({
         body: message,
         from: process.env.TWILIO_PHONE_NUMBER,
         to: to
       });
      return { success: true, id: response.sid };
    } catch (error) {
      console.error('Failed to send real SMS:', error);
      return { success: false };
    }
    */

    return { success: false };
}
