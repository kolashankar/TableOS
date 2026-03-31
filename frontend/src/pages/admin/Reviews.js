import React, { useEffect, useState } from 'react';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette, MessageSquare } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Menu Manager', path: '/admin/menu', icon: UtensilsCrossed },
  { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
  { label: 'Tables', path: '/admin/tables', icon: Armchair },
  { label: 'Staff', path: '/admin/staff', icon: UserCog },
  { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { label: 'Reviews', path: '/admin/reviews', icon: Star },
  { label: 'Coupons', path: '/admin/coupons', icon: Ticket },
  { label: 'Loyalty', path: '/admin/loyalty', icon: Gift },
  { label: 'Templates', path: '/admin/templates', icon: Palette },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

const ReviewsManager = () => {
  const [reviews, setReviews] = useState([]);
  const [replyText, setReplyText] = useState({});

  useEffect(() => { api.get('/reviews/admin/list').then(r => setReviews(r.data)).catch(console.error); }, []);

  const postReply = async (reviewId) => {
    await api.patch(`/reviews/admin/${reviewId}/reply`, { reply: replyText[reviewId] || '' });
    toast.success('Reply posted');
    setReplyText(p => ({...p, [reviewId]: ''}));
    api.get('/reviews/admin/list').then(r => setReviews(r.data));
  };

  const analyzeReview = async (review) => {
    try {
      const res = await api.post('/ai/analyze-review', { comment: review.comment });
      toast.success(`Sentiment: ${res.data.sentiment}`);
      if (res.data.suggested_reply) {
        setReplyText(p => ({...p, [review.id]: res.data.suggested_reply}));
      }
    } catch { toast.error('AI analysis failed'); }
  };

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5-n);

  return (
    <AppShell role="admin" navItems={navItems} title="Reviews" accentColor="emerald" badgeText="Admin">
      <div className="max-w-4xl mx-auto p-6 space-y-6" data-testid="reviews-page">
        <h1 className="text-2xl font-bold text-white">Customer Reviews</h1>

        {reviews.length === 0 ? <p className="text-slate-400 text-center py-8">No reviews yet</p> : reviews.map(r => (
          <Card key={r.id} className="bg-[#111827] border-[#1e293b]" data-testid={`review-${r.id}`}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-white font-medium text-sm">{r.user_name}</span>
                  <span className="text-amber-400 ml-2 text-sm">{stars(r.overall_rating)}</span>
                </div>
                <span className="text-slate-500 text-xs">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
              {r.comment && <p className="text-slate-300 text-sm">{r.comment}</p>}
              {r.admin_reply && <div className="bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20"><p className="text-emerald-300 text-xs font-medium">Your reply:</p><p className="text-slate-300 text-sm mt-1">{r.admin_reply}</p></div>}
              <div className="flex gap-2">
                <Input placeholder="Write a reply..." value={replyText[r.id] || ''} onChange={e => setReplyText(p => ({...p, [r.id]: e.target.value}))} className="bg-[#1e293b] border-[#334155] text-white flex-1 h-8 text-xs" />
                <Button size="sm" onClick={() => postReply(r.id)} className="bg-emerald-500 hover:bg-emerald-600 h-8 text-xs"><MessageSquare className="h-3 w-3 mr-1" />Reply</Button>
                <Button size="sm" variant="outline" onClick={() => analyzeReview(r)} className="border-[#334155] text-slate-300 h-8 text-xs" data-testid={`ai-analyze-${r.id}`}>AI Analyze</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </AppShell>
  );
};

export default ReviewsManager;
