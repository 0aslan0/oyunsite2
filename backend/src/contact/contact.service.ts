import { Injectable } from '@nestjs/common';

@Injectable()
export class ContactService {
  async submit(body: { name: string; email: string; subject: string; message: string }) {
    // In production, this would send an email or save to database
    // For now, just log and return success
    console.log('Contact form submission:', {
      ...body,
      timestamp: new Date().toISOString()
    });

    return {
      success: true,
      message: 'Message received. We will get back to you soon.'
    };
  }
}
