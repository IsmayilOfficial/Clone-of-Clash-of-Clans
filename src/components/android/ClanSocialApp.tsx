import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Crown,
  Film,
  MessageSquare,
  Play,
  Send,
  Shield,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import {
  buildClanLeaderboard,
  CLAN_INFO,
  TOP_CLANS_PREVIEW,
} from '../../game/campaign';
import type { BattleReplay, ClanChatMessage, ClanReactionType, GameState } from '../../game/types';
import { GRID_COLS, GRID_ROWS, SIEGE_DEFS, getTownHallLevel } from '../../game/config';
import { BuildingSprite } from '../sprites/BuildingSprite';

const RAID_BACKDROP_URL = '/src/assets/images/raid_meadow_backdrop_1797633741041.jpg';

const REACTION_OPTIONS: Array<{
  type: ClanReactionType;
  emoji: string;
  label: string;
  activeClass: string;
}> = [
  {
    type: 'thumbs_up',
    emoji: '👍',
    label: 'Bəyən',
    activeClass: 'bg-sky-500/20 border-sky-400/45 text-sky-200',
  },
  {
    type: 'heart',
    emoji: '❤️',
    label: 'Ürək',
    activeClass: 'bg-rose-500/20 border-rose-400/45 text-rose-200',
  },
  {
    type: 'laugh',
    emoji: '😂',
    label: 'Gülüş',
    activeClass: 'bg-amber-500/20 border-amber-400/45 text-amber-200',
  },
];

interface ClanSocialAppProps {
  state: GameState;
  onSendMessage: (text: string, kind: ClanChatMessage['kind'], replay?: BattleReplay) => void;
  onReact: (messageId: string, reaction: ClanReactionType) => void;
  onWatchReplay: (replay: BattleReplay) => void;
  onRequestReinforcements: () => void;
  onBackHome: () => void;
}

export function ClanSocialApp({
  state,
  onSendMessage,
  onReact,
  onWatchReplay,
  onRequestReinforcements,
  onBackHome,
}: ClanSocialAppProps) {
  const [tab, setTab] = useState<'chat' | 'members' | 'clans'>('chat');
  const [draft, setDraft] = useState('');
  const [reactionPopTicks, setReactionPopTicks] = useState<Record<string, number>>({});
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const handleReactionClick = (messageId: string, reaction: ClanReactionType) => {
    const key = `${messageId}:${reaction}`;
    setReactionPopTicks((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
    onReact(messageId, reaction);
  };

  const thLevel = getTownHallLevel(state.buildings);
  const leaderboard = buildClanLeaderboard(
    thLevel,
    state.trophies,
    state.stats.totalStarsEarned
  );
  const latestReplay = state.battleReplays[0] ?? null;

  useEffect(() => {
    if (tab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state.clanChat.length, tab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed, 'text');
    setDraft('');
  };

  const roleBadge = (role: ClanChatMessage['role']) => {
    switch (role) {
      case 'lider':
        return 'bg-amber-500/25 text-amber-300 border-amber-400/35';
      case 'vitse':
        return 'bg-sky-500/20 text-sky-300 border-sky-400/30';
      case 'sən':
        return 'bg-emerald-500/25 text-emerald-300 border-emerald-400/35';
      default:
        return 'bg-white/10 text-neutral-300 border-white/10';
    }
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full w-full bg-neutral-950 text-white overflow-hidden">
      {/* App Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-gradient-to-r from-sky-950 via-neutral-900 to-indigo-950 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="p-2 rounded-xl hover:bg-white/10 text-neutral-200 cursor-pointer shrink-0"
            aria-label="Ana ekrana qayıt"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-9 h-9 rounded-xl bg-sky-500/25 border border-sky-400/40 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-sky-300" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-base font-bold text-white truncate">
              {CLAN_INFO.name}
            </h1>
            <p className="text-[11px] text-sky-200/80 tabular-nums truncate">
              {CLAN_INFO.tag} · {CLAN_INFO.league} · {leaderboard.length} üzv
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 px-4 py-2.5 bg-neutral-900 border-b border-white/10 shrink-0 overflow-x-auto">
        <button
          type="button"
          onClick={() => setTab('chat')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
            tab === 'chat'
              ? 'bg-sky-500 text-neutral-950'
              : 'bg-white/5 text-neutral-300 hover:bg-white/10'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Klan Söhbəti
        </button>
        <button
          type="button"
          onClick={() => setTab('members')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
            tab === 'members'
              ? 'bg-amber-400 text-neutral-950'
              : 'bg-white/5 text-neutral-300 hover:bg-white/10'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Üzv Reytinqi
        </button>
        <button
          type="button"
          onClick={() => setTab('clans')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
            tab === 'clans'
              ? 'bg-emerald-400 text-neutral-950'
              : 'bg-white/5 text-neutral-300 hover:bg-white/10'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          Top Klanlar
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-4">
        {tab === 'chat' && (
          <div className="max-w-3xl mx-auto space-y-3">
            {state.clanChat.map((msg) => {
              const linkedReplay = msg.replayId
                ? state.battleReplays.find((r) => r.id === msg.replayId)
                : undefined;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 border ${
                      msg.isMe
                        ? 'bg-sky-600/25 border-sky-400/35 text-white'
                        : 'bg-neutral-900 border-white/10 text-neutral-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-white">{msg.sender}</span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border uppercase ${roleBadge(
                          msg.role
                        )}`}
                      >
                        {msg.role}
                      </span>
                      <span className="text-[10px] text-neutral-500 tabular-nums ml-auto">
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed">{msg.text}</p>

                    {msg.kind === 'replay' && msg.replaySummary && (
                      <div className="mt-2 rounded-xl bg-neutral-950/75 border border-amber-400/35 p-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                            <Film className="w-3.5 h-3.5" />
                            {msg.replaySummary.title}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-neutral-300 mt-0.5 tabular-nums">
                            <span className="flex items-center gap-0.5">
                              {[1, 2, 3].map((n) => (
                                <Star
                                  key={n}
                                  className={`w-3 h-3 ${
                                    msg.replaySummary!.stars >= n
                                      ? 'text-amber-400 fill-amber-400'
                                      : 'text-neutral-700'
                                  }`}
                                />
                              ))}
                            </span>
                            <span>{msg.replaySummary.destructionPct}%</span>
                          </div>
                        </div>
                        {linkedReplay && (
                          <button
                            type="button"
                            onClick={() => onWatchReplay(linkedReplay)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 text-[11px] font-extrabold cursor-pointer shrink-0"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            İzlə
                          </button>
                        )}
                      </div>
                    )}

                    {(msg.kind === 'screenshot' || msg.photoCard) && (
                      <div className="mt-2 rounded-xl bg-neutral-950/85 border border-fuchsia-400/35 p-2.5 space-y-2">
                        {msg.photoCard && msg.photoCard.buildings && msg.photoCard.buildings.length > 0 && (
                          <div
                            className="relative w-full aspect-[16/9] rounded-lg overflow-hidden border border-white/10 shadow-inner"
                            style={{
                              backgroundImage: `url(${RAID_BACKDROP_URL})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }}
                          >
                            <div className="absolute inset-0 bg-black/25" />
                            {msg.photoCard.buildings.slice(0, 24).map((b, idx) => (
                              <div
                                key={`chat-b-${idx}`}
                                className={`absolute pointer-events-none ${
                                  b.destroyed ? 'opacity-30 grayscale' : ''
                                }`}
                                style={{
                                  left: `${(b.x / GRID_COLS) * 100}%`,
                                  top: `${(b.y / GRID_ROWS) * 100}%`,
                                  width: `${(b.width / GRID_COLS) * 100}%`,
                                  height: `${(b.height / GRID_ROWS) * 100}%`,
                                }}
                              >
                                <BuildingSprite type={b.type} level={1} destroyed={Boolean(b.destroyed)} />
                              </div>
                            ))}
                            {msg.photoCard.siegeUsed && (
                              <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 border border-orange-400/50 text-[9px] font-bold text-amber-300">
                                {SIEGE_DEFS[msg.photoCard.siegeUsed].name}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-fuchsia-300 flex items-center gap-1 truncate">
                              <Camera className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">
                                {msg.photoCard?.title ?? msg.replaySummary?.title ?? 'Döyüş Skrinşotu'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-neutral-300 mt-0.5 tabular-nums">
                              <span className="flex items-center gap-0.5">
                                {[1, 2, 3].map((n) => (
                                  <Star
                                    key={n}
                                    className={`w-3 h-3 ${
                                      (msg.photoCard?.stars ?? msg.replaySummary?.stars ?? 0) >= n
                                        ? 'text-amber-400 fill-amber-400'
                                        : 'text-neutral-700'
                                    }`}
                                  />
                                ))}
                              </span>
                              <span>
                                {msg.photoCard?.destructionPct ?? msg.replaySummary?.destructionPct ?? 0}% dağıntı
                              </span>
                            </div>
                          </div>

                          {(linkedReplay || msg.photoCard?.replaySnapshot) && (
                            <button
                              type="button"
                              onClick={() => onWatchReplay(linkedReplay || msg.photoCard!.replaySnapshot!)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 text-[11px] font-extrabold cursor-pointer shrink-0 transition-colors"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              Təkrar
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Interactive Message Reactions */}
                  <div
                    className={`flex items-center gap-1.5 mt-1.5 ${
                      msg.isMe ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {REACTION_OPTIONS.map((opt) => {
                      const count = msg.reactions?.[opt.type] ?? 0;
                      const popKey = `${msg.id}:${opt.type}`;
                      const popTick = reactionPopTicks[popKey] ?? 0;
                      return (
                        <button
                          key={opt.type}
                          type="button"
                          onClick={() => handleReactionClick(msg.id, opt.type)}
                          aria-label={`${opt.label} (${count})`}
                          title={opt.label}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                            count > 0
                              ? opt.activeClass
                              : 'bg-neutral-900/80 border-white/10 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'
                          }`}
                        >
                          <span
                            key={`e-${popTick}`}
                            className={`inline-block text-xs leading-none ${
                              popTick > 0 ? 'animate-reaction-pop' : ''
                            }`}
                            aria-hidden="true"
                          >
                            {opt.emoji}
                          </span>
                          <span
                            key={`c-${popTick}`}
                            className={`inline-block ${
                              popTick > 0 ? 'animate-reaction-counter-pop' : ''
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>
        )}

        {tab === 'members' && (
          <div className="max-w-3xl mx-auto space-y-2.5">
            {leaderboard.map((member, index) => {
              const rank = index + 1;
              return (
                <div
                  key={member.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                    member.isPlayer
                      ? 'bg-emerald-500/15 border-emerald-400/40'
                      : 'bg-neutral-900 border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-display text-sm font-extrabold tabular-nums shrink-0 ${
                        rank === 1
                          ? 'bg-amber-400 text-neutral-950'
                          : rank === 2
                          ? 'bg-slate-300 text-neutral-950'
                          : rank === 3
                          ? 'bg-orange-400 text-neutral-950'
                          : 'bg-neutral-800 text-neutral-300'
                      }`}
                    >
                      {rank}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white truncate">
                          {member.name}
                        </span>
                        {rank === 1 && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border uppercase ${roleBadge(
                            member.role
                          )}`}
                        >
                          {member.role}
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-400 tabular-nums mt-0.5">
                        TH {member.thLevel} · {member.warStars} müharibə ulduzu · {member.donations} ianə
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-amber-300 font-display font-extrabold text-sm tabular-nums shrink-0">
                    <Trophy className="w-4 h-4" />
                    {member.trophies}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'clans' && (
          <div className="max-w-3xl mx-auto space-y-2.5">
            {TOP_CLANS_PREVIEW.map((clan, idx) => (
              <div
                key={clan.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                  clan.isMine
                    ? 'bg-sky-500/15 border-sky-400/40'
                    : 'bg-neutral-900 border-white/10'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center font-display text-sm font-extrabold text-amber-300 tabular-nums shrink-0">
                    #{idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white truncate">{clan.name}</span>
                      {clan.isMine && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/25 text-sky-200">
                          Sənin klanın
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-neutral-400 tabular-nums">
                      {clan.tag} · {clan.league} · {clan.members} üzv
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-amber-300 font-display font-extrabold text-sm tabular-nums shrink-0">
                  <Trophy className="w-4 h-4" />
                  {clan.trophies}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chat Composer */}
      {tab === 'chat' && (
        <div className="px-4 py-3 bg-neutral-900 border-t border-white/10 shrink-0 space-y-2">
          <div className="flex items-center gap-2 overflow-x-auto max-w-3xl mx-auto">
            <button
              type="button"
              onClick={() => {
                onRequestReinforcements();
                onSendMessage('Klan Qəsrim üçün dəstək əsgərləri istəyirəm!', 'request');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              Dəstək istə
            </button>
            {latestReplay && (
              <button
                type="button"
                onClick={() =>
                  onSendMessage(
                    `Son döyüş təkrarımı izləyin (${latestReplay.stars} ulduz)!`,
                    'replay',
                    latestReplay
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/35 text-amber-200 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <Film className="w-3.5 h-3.5" />
                Son təkrarı paylaş
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 max-w-3xl mx-auto">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Klana mesaj yaz..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-neutral-800 border border-white/10 text-xs sm:text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold ${
                draft.trim()
                  ? 'bg-sky-500 hover:bg-sky-400 text-neutral-950 cursor-pointer'
                  : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
              }`}
              aria-label="Göndər"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Göndər</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
