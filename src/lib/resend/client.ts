export const FROM_EMAIL = 'demo@pathly.local';

export const resend = {
  emails: {
    async send() {
      return { data: { id: 'demo-email' }, error: null };
    },
  },
};
