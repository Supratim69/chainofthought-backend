// src/controllers/userController.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { randomUUID } from 'crypto';
import { cleanName } from '../utils/validateName';

const COOKIE_NAME = 'ct_user';
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

export async function createOrUpdateUser(req: Request, res: Response) {
  try {
    const { displayName, userId: providedUserId } = req.body ?? {};
    const name = cleanName(displayName);
    if (!name) return res.status(400).json({ error: 'Invalid displayName' });

    const userId =
      typeof providedUserId === 'string' && providedUserId.length > 0
        ? providedUserId
        : randomUUID();

    const user = await prisma.user.upsert({
      where: { id: userId },
      create: {
        id: userId,
        displayName: name,
        isDeleted: false,
      },
      update: {
        displayName: name,
        isDeleted: false,
        deletedAt: null,
      },
    });

    res.cookie(COOKIE_NAME, userId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: COOKIE_MAX_AGE,
    });

    return res.json({
      user: {
        id: user.id,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl ?? null,
      },
    });
  } catch (err) {
    console.error('createOrUpdateUser error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
}

export async function getCurrentUser(req: Request, res: Response) {
  try {
    const cookieUser = req.cookies?.ct_user;
    if (!cookieUser) return res.status(204).send();

    const user = await prisma.user.findFirst({
      where: {
        id: cookieUser,
        isDeleted: false,
      },
    });

    if (!user) return res.status(204).send();

    return res.json({
      user: {
        id: user.id,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl ?? null,
      },
    });
  } catch (err) {
    console.error('getCurrentUser error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
}
