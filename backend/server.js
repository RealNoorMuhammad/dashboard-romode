/**
 * Mock Backend API for Roblox OAuth
 * 
 * This is a STUB implementation that demonstrates how the backend should work.
 * In production, you would:
 * 1. Deploy this as a separate Express/Node.js server
 * 2. Store ROBLOX_CLIENT_SECRET securely (never expose to frontend)
 * 3. Use proper database for session management
 * 4. Implement rate limiting and security measures
 * 5. Handle token refresh if needed
 */

import express from 'express';
import cors from 'cors';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3001;

// IMPORTANT: Store these in environment variables, NEVER commit to git
const ROBLOX_CLIENT_ID = process.env.ROBLOX_CLIENT_ID;
const ROBLOX_CLIENT_SECRET = process.env.ROBLOX_CLIENT_SECRET;
const REDIRECT_URI = process.env.ROBLOX_REDIRECT_URI || 'http://localhost:5173/oauth/callback';

app.use(cors({
  origin: 'http://localhost:5173', // Your frontend URL
  credentials: true
}));
app.use(express.json());

/**
 * OAuth Callback Endpoint
 * Exchanges authorization code for access token
 */
app.post('/api/auth/roblox/callback', async (req, res) => {
  const { code, code_verifier } = req.body;

  if (!code || !code_verifier) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  try {
    // Step 1: Exchange code for access token
    const tokenResponse = await fetch('https://apis.roblox.com/oauth/v1/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: ROBLOX_CLIENT_ID,
        client_secret: ROBLOX_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code: code,
        code_verifier: code_verifier,
      }),
    });

    if (!tokenResponse.ok) {
      const error = await tokenResponse.text();
      console.error('Token exchange error:', error);
      return res.status(401).json({ error: 'Failed to exchange authorization code' });
    }

    const tokenData = await tokenResponse.json();
    const { access_token } = tokenData;

    // Step 2: Get user info using access token
    const userInfoResponse = await fetch('https://apis.roblox.com/oauth/v1/userinfo', {
      headers: {
        'Authorization': `Bearer ${access_token}`,
      },
    });

    if (!userInfoResponse.ok) {
      const error = await userInfoResponse.text();
      console.error('User info error:', error);
      return res.status(401).json({ error: 'Failed to fetch user info' });
    }

    const userInfo = await userInfoResponse.json();

    // Step 3: Get user avatar (additional API call)
    let avatarUrl = 'https://tr.rbxcdn.com/30DAY-AvatarHeadshot-7225CCD78AD9F01857D3BE60746DD4BA-Png/150/150/AvatarHeadshot/Png/noFilter';
    
    try {
      const avatarResponse = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userInfo.sub}&size=150x150&format=Png&isCircular=false`);
      if (avatarResponse.ok) {
        const avatarData = await avatarResponse.json();
        if (avatarData.data && avatarData.data[0]) {
          avatarUrl = avatarData.data[0].imageUrl;
        }
      }
    } catch (error) {
      console.warn('Failed to fetch avatar:', error);
    }

    // Step 4: Return only necessary user data (NO sensitive tokens)
    const userData = {
      user: {
        id: userInfo.sub,
        username: userInfo.preferred_username,
        displayName: userInfo.name || userInfo.preferred_username,
        avatarUrl: avatarUrl,
      },
    };

    // IMPORTANT: In production, you might want to:
    // - Create a session for the user
    // - Store refresh token securely server-side
    // - Return a session cookie instead of tokens

    res.json(userData);
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Roblox OAuth backend is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📝 OAuth callback endpoint: http://localhost:${PORT}/api/auth/roblox/callback`);
  console.log('\n⚠️  IMPORTANT: Set these environment variables:');
  console.log('   - ROBLOX_CLIENT_ID');
  console.log('   - ROBLOX_CLIENT_SECRET');
  console.log('   - ROBLOX_REDIRECT_URI');
  console.log('\n📖 See backend/README.md for setup instructions\n');
});

export default app;

