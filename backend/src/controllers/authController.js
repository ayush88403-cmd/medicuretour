import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import {
  REFRESH_COOKIE_NAME,
  getRefreshCookieOptions,
  issueTokenPair,
  revokeRefreshToken,
  rotateRefreshToken,
} from '../services/tokenService.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, active: true });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const { accessToken, rawRefreshToken, cookieOptions } = await issueTokenPair({ user, req });

    res.cookie(REFRESH_COOKIE_NAME, rawRefreshToken, cookieOptions);

    return res.json({
      accessToken,
      // Preserved `token` key for client compatibility
      token: accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
    const { user, accessToken, rawRefreshToken, cookieOptions } = await rotateRefreshToken({
      rawRefreshToken: incomingToken,
      req,
    });

    res.cookie(REFRESH_COOKIE_NAME, rawRefreshToken, cookieOptions);

    return res.json({
      accessToken,
      token: accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    if (err.status === 401) {
      const clearOpts = getRefreshCookieOptions();
      res.clearCookie(REFRESH_COOKIE_NAME, {
        httpOnly: clearOpts.httpOnly,
        secure: clearOpts.secure,
        sameSite: clearOpts.sameSite,
        path: clearOpts.path,
      });
    }
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
    await revokeRefreshToken(incomingToken, 'logout');

    const clearOpts = getRefreshCookieOptions();
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: clearOpts.httpOnly,
      secure: clearOpts.secure,
      sameSite: clearOpts.sameSite,
      path: clearOpts.path,
    });

    return res.json({ ok: true, message: 'Logged out successfully.' });
  } catch (err) {
    return next(err);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    const user = await User.findById(req.user.sub).select('-passwordHash').lean();
    if (!user || !user.active) {
      return res.status(401).json({ message: 'Coordinator account is inactive or unavailable.' });
    }
    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}
