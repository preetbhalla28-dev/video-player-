'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Comment } from '@/types';

interface CommentPanelProps {
  comments: Comment[];
  open: boolean;
  onClose: () => void;
}

const EMOJI = ['❤️', '😂', '😮', '😢', '👏', '🔥'];

function Avatar({ name }: { name: string }) {
  const colors = ['from-violet-500 to-purple-600', 'from-blue-500 to-cyan-600', 'from-emerald-500 to-teal-600', 'from-rose-500 to-pink-600', 'from-amber-500 to-orange-600', 'from-fuchsia-500 to-pink-600'];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${color} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
      {name[0].toUpperCase()}
    </div>
  );
}

function CommentItem({ comment, depth = 0 }: { comment: Comment; depth?: number }) {
  const [liked, setLiked] = useState(false);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState('');

  return (
    <div className={`${depth > 0 ? 'ml-10 border-l border-white/10 pl-4' : ''}`}>
      {comment.pinned && (
        <div className="flex items-center gap-1 text-amber-400 text-xs mb-1">
          <span>📌</span><span>Pinned comment</span>
        </div>
      )}
      <div className="flex gap-3">
        <Avatar name={comment.user} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-white font-semibold text-sm">{comment.user}</span>
            <span className="text-white/40 text-xs">{comment.time}</span>
          </div>
          <p className="text-white/80 text-sm mt-0.5 leading-relaxed">{comment.text}</p>
          <div className="flex items-center gap-4 mt-2">
            <button
              onClick={() => setLiked(l => !l)}
              className={`flex items-center gap-1 text-xs transition-colors ${liked ? 'text-red-400' : 'text-white/50 hover:text-white/80'}`}
            >
              {liked ? '❤️' : '🤍'} {comment.likes + (liked ? 1 : 0)}
            </button>
            <button
              onClick={() => setShowReplyBox(v => !v)}
              className="text-white/50 hover:text-white/80 text-xs transition-colors"
            >
              Reply
            </button>
          </div>
          {showReplyBox && (
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                placeholder="Add a reply..."
                className="flex-1 bg-white/10 text-white text-sm rounded-full px-4 py-1.5 outline-none border border-white/10 focus:border-violet-400 placeholder-white/30"
              />
              <button
                onClick={() => { setReplyText(''); setShowReplyBox(false); }}
                className="text-violet-400 text-sm font-semibold hover:text-violet-300 transition-colors"
              >
                Send
              </button>
            </div>
          )}
        </div>
      </div>
      {comment.replies?.map(reply => (
        <CommentItem key={reply.id} comment={reply} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function CommentPanel({ comments, open, onClose }: CommentPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [newComment, setNewComment] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);
  const [localComments, setLocalComments] = useState<Comment[]>(comments);

  useEffect(() => {
    setLocalComments(comments);
  }, [comments]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handler = () => onClose();
    dialog.addEventListener('close', handler);
    return () => dialog.removeEventListener('close', handler);
  }, [onClose]);

  const handleBackdropClick = useCallback((e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) onClose();
  }, [onClose]);

  const submitComment = useCallback(() => {
    const text = (selectedEmoji ? selectedEmoji + ' ' : '') + newComment.trim();
    if (!text) return;
    setLocalComments(prev => [{
      id: Date.now().toString(),
      user: 'You',
      avatar: 'Y',
      text,
      likes: 0,
      time: 'Just now',
    }, ...prev]);
    setNewComment('');
    setSelectedEmoji(null);
  }, [newComment, selectedEmoji]);

  const pinnedComments = localComments.filter(c => c.pinned);
  const regularComments = localComments.filter(c => !c.pinned);

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      className="m-0 p-0 fixed inset-0 w-full h-full max-w-none max-h-none bg-transparent backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key="comment-panel"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="absolute bottom-0 left-0 right-0 h-[75vh] bg-gradient-to-b from-gray-900/98 to-black rounded-t-3xl flex flex-col overflow-hidden border-t border-white/10"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-white/30" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 pb-3 flex-shrink-0">
              <h2 className="text-white font-bold text-lg">
                💬 Comments <span className="text-white/40 text-sm font-normal">({localComments.length})</span>
              </h2>
              <button
                onClick={onClose}
                className="text-white/60 hover:text-white transition-colors p-1"
                aria-label="Close comments"
              >
                ✕
              </button>
            </div>

            {/* Comments list */}
            <div className="flex-1 overflow-y-auto px-5 space-y-5 py-2 overscroll-contain">
              {pinnedComments.map(c => <CommentItem key={c.id} comment={c} />)}
              {pinnedComments.length > 0 && regularComments.length > 0 && (
                <div className="border-t border-white/10" />
              )}
              {regularComments.map(c => <CommentItem key={c.id} comment={c} />)}
            </div>

            {/* Emoji bar */}
            <div className="flex gap-3 px-5 py-2 flex-shrink-0">
              {EMOJI.map(e => (
                <button
                  key={e}
                  onClick={() => setSelectedEmoji(prev => prev === e ? null : e)}
                  className={`text-2xl transition-transform hover:scale-125 active:scale-95 ${selectedEmoji === e ? 'scale-125' : ''}`}
                >
                  {e}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-3 px-5 pb-6 pt-2 flex-shrink-0 border-t border-white/10">
              <Avatar name="You" />
              <div className="flex-1 flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submitComment()}
                  placeholder={selectedEmoji ? `${selectedEmoji} Add a comment...` : 'Add a comment...'}
                  className="flex-1 bg-white/10 text-white text-sm rounded-full px-4 py-2.5 outline-none border border-white/10 focus:border-violet-400 placeholder-white/30 transition-colors"
                />
                <button
                  onClick={submitComment}
                  disabled={!newComment.trim() && !selectedEmoji}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-sm font-semibold disabled:opacity-40 hover:opacity-90 transition-opacity active:scale-95"
                >
                  Post
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
