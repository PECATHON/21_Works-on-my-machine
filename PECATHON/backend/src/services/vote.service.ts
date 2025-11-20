// backend/src/services/vote.service.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Reddit-style hot score algorithm
 */
function calculateHotScore(score: number, createdAt: Date): number {
  const magnitude = Math.max(Math.abs(score), 1);
  const order = Math.log10(magnitude);
  const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
  const createdAtUnix = Math.floor(createdAt.getTime() / 1000);
  const seconds = createdAtUnix - 1134028003; // Reddit epoch
  return order + sign * (seconds / 45000);
}

export default class VoteService {
  private prisma: PrismaClient;

  constructor(prismaClient: PrismaClient) {
    this.prisma = prismaClient;
  }

  async vote(
    userId: number,
    articleId: number | null,
    commentId: number | null,
    value: 1 | -1 | 0
  ): Promise<{ success: boolean; score?: number; hotScore?: number; message?: string }> {
    if (!articleId && !commentId) throw new Error('Must specify either articleId or commentId');
    if (articleId && commentId) throw new Error('Cannot vote on both article and comment');

    const target = articleId ? 'article' : 'comment';
    const targetId = articleId ?? commentId;
    const idField = articleId ? 'articleId' : 'commentId';

    return this.prisma.$transaction(async (tx) => {
      const existingVote = await tx.vote.findFirst({
        where: { userId, [idField]: targetId },
      });

      const oldValue = existingVote?.value ?? 0;
      const scoreDelta = value - oldValue;

      if (scoreDelta === 0) return { success: true, message: 'No change' };

      if (value === 0 && existingVote) {
        await tx.vote.delete({ where: { id: existingVote.id } });
      } else if (existingVote) {
        await tx.vote.update({
          where: { id: existingVote.id },
          data: { value, updatedAt: new Date() },
        });
      } else {
        await tx.vote.create({
          data: { userId, [idField]: targetId, value },
        });
      }

      if (target === 'article') {
        const updated = await tx.article.update({
          where: { id: targetId },
          data: { score: { increment: scoreDelta } },
          select: { score: true, createdAt: true },
        });

        const hotScore = calculateHotScore(updated.score, updated.createdAt);
        await tx.article.update({
          where: { id: targetId },
          data: { hotScore },
        });

        return { success: true, score: updated.score, hotScore };
      } else {
        const updated = await tx.comment.update({
          where: { id: targetId },
          data: { score: { increment: scoreDelta } },
          select: { score: true, createdAt: true },
        });

        const hotScore = calculateHotScore(updated.score, updated.createdAt);
        await tx.comment.update({
          where: { id: targetId },
          data: { hotScore },
        });

        return { success: true, score: updated.score, hotScore };
      }
    });
  }

  async getStats(articleId: number | null, commentId: number | null) {
    const where = articleId ? { articleId } : { commentId };
    const votes = await this.prisma.vote.findMany({ where });

    const upvotes = votes.filter((v) => v.value === 1).length;
    const downvotes = votes.filter((v) => v.value === -1).length;
    const score = upvotes - downvotes;

    return { upvotes, downvotes, score };
  }

  async getUserVote(userId: number, articleId: number | null, commentId: number | null): Promise<number> {
    const where = { userId, ...(articleId ? { articleId } : { commentId }) };
    const vote = await this.prisma.vote.findFirst({ where });
    return vote?.value ?? 0;
  }

  async recalculateAllHotScores() {
    const articles = await this.prisma.article.findMany({ select: { id: true, score: true, createdAt: true } });
    for (const article of articles) {
      const hotScore = calculateHotScore(article.score, article.createdAt);
      await this.prisma.article.update({ where: { id: article.id }, data: { hotScore } });
    }

    const comments = await this.prisma.comment.findMany({ select: { id: true, score: true, createdAt: true } });
    for (const comment of comments) {
      const hotScore = calculateHotScore(comment.score, comment.createdAt);
      await this.prisma.comment.update({ where: { id: comment.id }, data: { hotScore } });
    }

    return { articlesUpdated: articles.length, commentsUpdated: comments.length };
  }
}
