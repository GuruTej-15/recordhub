import { OAuth2Client } from "google-auth-library";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

let oauth2Client;

export const getOAuth2Client = () => {
  if (!oauth2Client) {
    oauth2Client = new OAuth2Client(CLIENT_ID);
  }
  return oauth2Client;
};

export const verifyGoogleToken = async (token) => {
  try {
    const client = getOAuth2Client();
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: CLIENT_ID,
    });

    const payload = ticket.getPayload();
    return {
      success: true,
      data: {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        avatar: payload.picture,
        emailVerified: payload.email_verified,
      },
    };
  } catch (error) {
    console.error("Token verification failed:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};
