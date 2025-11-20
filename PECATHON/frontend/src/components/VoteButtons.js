// src/components/VoteButtons.js
import React, { useState, useEffect } from 'react';
import agent from '../agent';

const VoteButtons = ({ type, slug, id, initialScore }) => {
  const [score, setScore] = useState(initialScore || 0);
  const [userVote, setUserVote] = useState(0);

  const fetchUserVote = async () => {
    try {
      const res = await agent.Vote.getUserVote(type, type === 'article' ? slug : id);
      const voteValue = typeof res === 'number' ? res : res.vote || 0;
      setUserVote(voteValue);
    } catch (err) {
      console.error('Failed to fetch user vote:', err);
    }
  };

  useEffect(() => {
    fetchUserVote();
  }, [type, slug, id]);

  const fetchCurrentScore = async () => {
    try {
      const res = await agent.Vote.getStats(type, type === 'article' ? slug : id);
      const newScore = (res.upvotes || 0) - (res.downvotes || 0);
      setScore(newScore);
    } catch (err) {
      console.error('Failed to fetch score:', err);
    }
  };

  const handleVote = async (value) => {
    try {
      const voteToSend = userVote === value ? 0 : value;

      if (type === 'article') {
        await agent.Vote.article(slug, voteToSend);
      } else {
        await agent.Vote.comment(id, voteToSend);
      }

      await fetchUserVote();
      await fetchCurrentScore();
    } catch (err) {
      console.error('Voting failed:', err);
    }
  };

  return (
    <div className="vote-buttons" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
      <button onClick={() => handleVote(1)} style={{ color: userVote === 1 ? 'green' : 'black' }}>▲</button>
      <span>{score}</span>
      <button onClick={() => handleVote(-1)} style={{ color: userVote === -1 ? 'red' : 'black' }}>▼</button>
    </div>
  );
};

export default VoteButtons;
