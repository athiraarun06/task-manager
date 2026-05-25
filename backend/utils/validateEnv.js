const required = ['MONGODB_URI', 'JWT_SECRET'];

export const validateEnv = () => {
  const missing = required.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    console.error('Copy backend/.env.example to backend/.env and fill in the values.');
    process.exit(1);
  }

  if (process.env.NODE_ENV === 'production' && !process.env.CLIENT_URL?.trim()) {
    console.warn(
      'Warning: CLIENT_URL is not set. Set your Vercel URL in Render env vars after frontend deploy.'
    );
  }
};
