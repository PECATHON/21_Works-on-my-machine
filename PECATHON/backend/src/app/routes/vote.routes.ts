import { Router, Request, Response } from 'express';
import prisma from '../../prisma/prisma-client';
import VoteService from '../../services/vote.service';
import auth from './auth/auth';

const router = Router();
const voteService = new VoteService(prisma);

/**
 * POST /api/articles/:slug/vote
 */
router.post('/articles/:slug/vote', auth.required, async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const { value } = req.body;
    const userId = req.auth!.user!.id;

    const article = await prisma.article.findUnique({ where: { slug } });
    if (!article) return res.status(404).json({ error: 'Article not found' });

    const result = await voteService.vote(userId, article.id, null, value);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/comments/:id/vote
 */
router.post('/comments/:id/vote', auth.required, async (req: Request, res: Response) => {
  try {
    const commentId = parseInt(req.params.id);
    const { value } = req.body;
    const userId = req.auth!.user!.id;

    const result = await voteService.vote(userId, null, commentId, value);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /api/articles/:slug/user-vote
 */
router.get('/articles/:slug/user-vote', auth.required, async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const userId = req.auth!.user!.id;

    const article = await prisma.article.findUnique({ where: { slug } });
    if (!article) return res.status(404).json({ error: 'Article not found' });

    const vote = await voteService.getUserVote(userId, article.id, null);
    res.json({ vote });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /api/comments/:id/user-vote
 */
router.get('/comments/:id/user-vote', auth.required, async (req: Request, res: Response) => {
  try {
    const commentId = parseInt(req.params.id);
    const userId = req.auth!.user!.id;

    const vote = await voteService.getUserVote(userId, null, commentId);
    res.json({ vote });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /api/articles/:slug/stats  (PUBLIC)
 */
router.get('/articles/:slug/stats', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const article = await prisma.article.findUnique({ where: { slug } });
    if (!article) return res.status(404).json({ error: 'Article not found' });

    const stats = await voteService.getStats(article.id, null);
    res.json(stats);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /api/comments/:id/stats  (PUBLIC)
 */
router.get('/comments/:id/stats', async (req: Request, res: Response) => {
  try {
    const commentId = parseInt(req.params.id);

    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const stats = await voteService.getStats(null, commentId);
    res.json(stats);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
