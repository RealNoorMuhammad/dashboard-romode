# Roblox OAuth Backend

Express.js server for handling Roblox OAuth token exchange.

## Purpose

This backend server:
- Receives authorization codes from the frontend
- Exchanges codes for access tokens using the client secret
- Fetches user profile data from Roblox API
- Returns sanitized user data to the frontend
- **Never exposes sensitive tokens or secrets to the client**

## Security

- ✅ Client secret stored server-side only
- ✅ CORS configured for frontend origin
- ✅ No token storage in frontend
- ✅ Environment variables for all secrets
- ✅ Error handling for all OAuth flows

## Setup

1. Copy environment template:
```bash
cp .env.example .env
```

2. Edit `.env` with your Roblox credentials:
```bash
ROBLOX_CLIENT_ID=your_client_id_here
ROBLOX_CLIENT_SECRET=your_client_secret_here
ROBLOX_REDIRECT_URI=http://localhost:5173/oauth/callback
PORT=3001
```

3. Install dependencies:
```bash
npm install
```

4. Start server:
```bash
npm start
```

Or with auto-reload during development:
```bash
npm run dev
```

## API Endpoints

### POST /api/auth/roblox/callback

Exchanges authorization code for user data.

**Request:**
```json
{
  "code": "authorization_code_from_roblox",
  "code_verifier": "pkce_code_verifier"
}
```

**Response:**
```json
{
  "user": {
    "id": "123456789",
    "username": "RobloxUser",
    "displayName": "Roblox User",
    "avatarUrl": "https://tr.rbxcdn.com/..."
  }
}
```

**Errors:**
- 400: Missing required parameters
- 401: Failed to exchange code or fetch user info
- 500: Internal server error

### GET /api/health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "Roblox OAuth backend is running"
}
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ROBLOX_CLIENT_ID` | Yes | OAuth client ID from Roblox |
| `ROBLOX_CLIENT_SECRET` | Yes | OAuth client secret (keep secret!) |
| `ROBLOX_REDIRECT_URI` | Yes | Must match frontend + Roblox app |
| `PORT` | No | Server port (default: 3001) |

## OAuth Flow

1. Frontend sends authorization code + code verifier
2. Backend exchanges code for access token using client secret
3. Backend fetches user profile with access token
4. Backend fetches user avatar
5. Backend returns only public user data
6. **Access tokens never sent to frontend**

## Production Deployment

### Railway / Heroku / Vercel

1. Push backend code to repository
2. Set environment variables in hosting dashboard
3. Deploy
4. Update `VITE_BACKEND_URL` in frontend `.env`

### Important Production Notes

- ✅ Use HTTPS for all production URLs
- ✅ Update `ROBLOX_REDIRECT_URI` to production URL
- ✅ Configure CORS origin to production frontend URL
- ✅ Keep `ROBLOX_CLIENT_SECRET` secure
- ✅ Add rate limiting (recommended)
- ✅ Add request logging (recommended)
- ✅ Monitor error logs

## Dependencies

- **express**: Web framework
- **cors**: Cross-origin resource sharing
- **node-fetch**: HTTP client for API calls
- **dotenv**: Environment variable management

## Development

### Testing

Test health endpoint:
```bash
curl http://localhost:3001/api/health
```

Test OAuth callback (with real code):
```bash
curl -X POST http://localhost:3001/api/auth/roblox/callback \
  -H "Content-Type: application/json" \
  -d '{"code":"YOUR_CODE","code_verifier":"YOUR_VERIFIER"}'
```

### Logging

Server logs all requests and errors to console. In production, consider:
- Winston or Pino for structured logging
- Log aggregation service (Datadog, LogRocket, etc.)

### Rate Limiting

Consider adding express-rate-limit:
```bash
npm install express-rate-limit
```

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## Troubleshooting

### "Failed to exchange authorization code"

- Verify `ROBLOX_CLIENT_ID` and `ROBLOX_CLIENT_SECRET` are correct
- Check `ROBLOX_REDIRECT_URI` matches exactly with Roblox app settings
- Ensure authorization code hasn't expired (they expire quickly)

### "Failed to fetch user info"

- Check Roblox API status
- Verify access token is valid
- Ensure `openid` and `profile` scopes were granted

### CORS errors

- Verify frontend origin in CORS config matches your frontend URL
- In production, update CORS origin to production domain

### Port already in use

- Change `PORT` in `.env`
- Or kill process using port 3001:
  ```bash
  # Linux/Mac
  lsof -ti:3001 | xargs kill
  
  # Windows
  netstat -ano | findstr :3001
  taskkill /PID <PID> /F
  ```

## Security Best Practices

✅ **Never commit `.env` file** - Add to .gitignore  
✅ **Use HTTPS in production** - Required for OAuth  
✅ **Validate all inputs** - Check code and verifier exist  
✅ **Handle errors gracefully** - Don't expose internal errors  
✅ **Keep dependencies updated** - Run `npm audit` regularly  
✅ **Use environment variables** - Never hardcode secrets  
✅ **Implement rate limiting** - Prevent abuse  
✅ **Monitor logs** - Watch for suspicious activity  

## Support

For issues with this backend:
1. Check server logs for detailed errors
2. Verify environment variables are set
3. Test health endpoint to confirm server is running
4. Review [ROBLOX_OAUTH_GUIDE.md](../ROBLOX_OAUTH_GUIDE.md)

---

**Version**: 1.0.0  
**License**: MIT  
**Author**: Corpus Dashboard Team

