import { useState } from 'react';
import {
  Calendar,
  Camera,
  Coins,
  Droplet,
  Heart,
  Images,
  MessageSquare,
  Play,
  Search,
  Shield,
  Star,
  Trash2,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { GRID_COLS, GRID_ROWS, SIEGE_DEFS, formatNumber } from '../../game/config';
import { sound } from '../../game/sound';
import type { BattlePhotoCard, BattleReplay } from '../../game/types';
import { BuildingSprite } from '../sprites/BuildingSprite';

interface PhotoGalleryAppProps {
  cards: BattlePhotoCard[];
  onToggleFavorite: (id: string) => void;
  onDeleteCard: (id: string) => void;
  onWatchReplay?: (replay: BattleReplay) => void;
  onShareToClan?: (card: BattlePhotoCard) => void;
  onOpenClanChat?: () => void;
  onClose: () => void;
}

const RAID_BACKDROP_URL = '/src/assets/images/raid_meadow_backdrop_1797633741041.jpg';

export function PhotoGalleryApp({
  cards,
  onToggleFavorite,
  onDeleteCard,
  onWatchReplay,
  onShareToClan,
  onOpenClanChat,
  onClose,
}: PhotoGalleryAppProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'favorites' | 'three_stars' | 'siege'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCard, setSelectedCard] = useState<BattlePhotoCard | null>(null);
  const [sharedCardIds, setSharedCardIds] = useState<string[]>([]);

  const favoriteCount = cards.filter((c) => c.favorite).length;
  const threeStarCount = cards.filter((c) => c.stars === 3).length;
  const siegeCount = cards.filter((c) => Boolean(c.siegeUsed)).length;

  const filteredCards = cards.filter((card) => {
    if (activeTab === 'favorites' && !card.favorite) return false;
    if (activeTab === 'three_stars' && card.stars !== 3) return false;
    if (activeTab === 'siege' && !card.siegeUsed) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = card.title.toLowerCase().includes(q);
      const matchSiege = card.siegeUsed && SIEGE_DEFS[card.siegeUsed].name.toLowerCase().includes(q);
      if (!matchTitle && !matchSiege) return false;
    }
    return true;
  });

  const getModeLabel = (mode: BattlePhotoCard['mode']) => {
    switch (mode) {
      case 'war':
        return 'Klan Liqası';
      case 'campaign':
        return 'Kampaniya';
      case 'capital':
        return 'Klan Paytaxtı';
      case 'defense':
        return 'Müdafiə';
      default:
        return 'Hücum';
    }
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1).toString().padStart(2, '0')} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative flex flex-col h-full w-full bg-neutral-950 text-white overflow-hidden">
      {/* Top App Header */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-neutral-900/90 backdrop-blur-md border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-600 to-purple-800 flex items-center justify-center shadow-md">
            <Images className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                Döyüş Qalereyası
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-white/10 text-xs font-bold text-neutral-300 tabular-nums">
                {cards.length} şəkil
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Saxlanılan hücum anları, kənd dağıntıları və təkrar arxivləri
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl hover:bg-white/10 text-neutral-300 hover:text-white cursor-pointer transition-colors"
          aria-label="Qalereyanı bağla"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="px-4 sm:px-6 py-2.5 bg-neutral-900/60 border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setActiveTab('all');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
              activeTab === 'all'
                ? 'bg-fuchsia-500 text-neutral-950'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            Hamısı ({cards.length})
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setActiveTab('favorites');
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
              activeTab === 'favorites'
                ? 'bg-rose-500 text-white'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
            Sevimlilər ({favoriteCount})
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setActiveTab('three_stars');
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
              activeTab === 'three_stars'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" />3 Ulduz ({threeStarCount})
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setActiveTab('siege');
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
              activeTab === 'siege'
                ? 'bg-orange-500 text-neutral-950'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Mühasirə ({siegeCount})
          </button>
        </div>

        <div className="relative min-w-[180px] max-w-xs flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Düşmən və ya mühasirə axtar..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-neutral-950/80 border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-fuchsia-400"
          />
        </div>
      </div>

      {/* Gallery Cards Grid */}
      <div className="flex-1 overflow-y-auto thin-scroll p-4 sm:p-6">
        {filteredCards.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-neutral-900 border border-white/10 flex items-center justify-center mb-3">
              <Camera className="w-8 h-8 text-neutral-500" />
            </div>
            <h3 className="font-display text-base font-bold text-white mb-1">
              {cards.length === 0 ? 'Qalereya boşdur' : 'Axtarışa uyğun şəkil tapılmadı'}
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {cards.length === 0
                ? "Döyüş bitdikdə nəticə pəncərəsində və ya təkrar ekranında 'Qalereyaya saxla' düyməsinə toxunaraq hücum xəritələrini burada arxivləyə bilərsən."
                : 'Digər filtrləri yoxlayın və ya axtarış sorğusunu dəyişin.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCards.map((card) => {
              const destroyedCount = card.buildings.filter((b) => b.destroyed).length;
              return (
                <div
                  key={card.id}
                  onClick={() => {
                    sound.playTap();
                    setSelectedCard(card);
                  }}
                  className="group relative rounded-2xl bg-neutral-900/80 hover:bg-neutral-900 border border-white/10 hover:border-fuchsia-400/50 shadow-xl overflow-hidden transition-all duration-200 cursor-pointer flex flex-col"
                >
                  {/* Miniature Battlefield Canvas */}
                  <div
                    className="relative w-full aspect-[12/8] bg-neutral-950 overflow-hidden border-b border-white/10"
                    style={{
                      backgroundImage: `url(${RAID_BACKDROP_URL})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    <div className="absolute inset-0 bg-black/25" />

                    {/* Render Building Blocks */}
                    {card.buildings.map((b, idx) => {
                      const isTH = b.type === 'town_hall';
                      const isWall = b.type === 'wall';
                      return (
                        <div
                          key={`b-${idx}`}
                          className={`absolute transition-transform ${
                            b.destroyed ? 'opacity-40 grayscale' : 'opacity-95'
                          }`}
                          style={{
                            left: `${(b.x / GRID_COLS) * 100}%`,
                            top: `${(b.y / GRID_ROWS) * 100}%`,
                            width: `${(b.width / GRID_COLS) * 100}%`,
                            height: `${(b.height / GRID_ROWS) * 100}%`,
                          }}
                        >
                          <div
                            className={`w-full h-full rounded-[2px] ${
                              isTH
                                ? 'bg-amber-400 ring-1 ring-amber-200'
                                : isWall
                                ? 'bg-stone-400'
                                : 'bg-slate-700/80 border border-white/20'
                            }`}
                          />
                        </div>
                      );
                    })}

                    {/* Top Overlay Badges */}
                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-neutral-950/85 backdrop-blur-xs text-[10px] font-bold text-neutral-200 uppercase">
                        {getModeLabel(card.mode)}
                      </span>
                      {card.siegeUsed && (
                        <span className="px-2 py-0.5 rounded-md bg-orange-500/85 text-[10px] font-extrabold text-neutral-950">
                          {SIEGE_DEFS[card.siegeUsed].name.split(' ')[0]}
                        </span>
                      )}
                    </div>

                    {/* Favorite Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playTap();
                        onToggleFavorite(card.id);
                      }}
                      className={`absolute top-2 right-2 p-1.5 rounded-lg backdrop-blur-xs cursor-pointer transition-colors ${
                        card.favorite
                          ? 'bg-rose-500/90 text-white'
                          : 'bg-neutral-950/70 text-neutral-400 hover:text-white'
                      }`}
                      aria-label="Sevimlilərə əlavə et"
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" />
                    </button>

                    {/* Bottom Destruction Banner */}
                    <div className="absolute bottom-2 inset-x-2 flex items-center justify-between px-2 py-1 rounded-lg bg-neutral-950/85 backdrop-blur-xs text-xs font-bold tabular-nums">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${
                              card.stars >= n ? 'fill-amber-400 text-amber-300' : 'text-neutral-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-white">{card.destructionPct}%</span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-3.5 flex flex-col gap-2 flex-1 justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display text-sm font-bold text-white truncate">
                          {card.title}
                        </h4>
                        <span className="text-[10px] text-neutral-400 tabular-nums shrink-0">
                          {formatDate(card.createdAt)}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5 tabular-nums">
                        {destroyedCount}/{card.buildings.length} bina dağıdıldı
                        {card.siegeUsed ? ` · ${SIEGE_DEFS[card.siegeUsed].name}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs tabular-nums">
                      <div className="flex items-center gap-2.5">
                        <span className="flex items-center gap-1 text-amber-300 font-semibold">
                          <Coins className="w-3.5 h-3.5" />
                          +{formatNumber(card.goldEarned)}
                        </span>
                        {card.mode !== 'capital' && (
                          <span className="flex items-center gap-1 text-fuchsia-300 font-semibold">
                            <Droplet className="w-3.5 h-3.5" />
                            +{formatNumber(card.elixirEarned)}
                          </span>
                        )}
                      </div>

                      {card.replaySnapshot && onWatchReplay && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playOpenApp();
                            onWatchReplay(card.replaySnapshot!);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Təkrar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Snapshot Detail Modal */}
      {selectedCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-neutral-900 border border-white/15 p-5 shadow-2xl flex flex-col gap-4 max-h-[92vh] overflow-y-auto thin-scroll animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-fuchsia-500/25 text-fuchsia-200 text-xs font-extrabold uppercase">
                    {getModeLabel(selectedCard.mode)}
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">
                    {selectedCard.title}
                  </h3>
                </div>
                <div className="flex items-center gap-3 text-xs text-neutral-400 mt-1 tabular-nums">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(selectedCard.createdAt)}
                  </span>
                  <span>· {selectedCard.destructionPct}% dağıntı</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Bağla"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Battlefield Snapshot Preview */}
            <div
              className="relative w-full aspect-[12/8] rounded-xl overflow-hidden border border-white/15 shadow-inner"
              style={{
                backgroundImage: `url(${RAID_BACKDROP_URL})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="absolute inset-0 bg-black/20" />
              {selectedCard.buildings.map((b, idx) => (
                <div
                  key={`det-b-${idx}`}
                  className={`absolute pointer-events-none transition-opacity ${
                    b.destroyed ? 'opacity-35 grayscale' : ''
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
            </div>

            {/* Battle Stats Summary */}
            <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-neutral-950/70 border border-white/10 tabular-nums text-center">
              <div>
                <div className="text-[11px] text-neutral-400 mb-0.5">Ulduzlar</div>
                <div className="flex items-center justify-center gap-0.5">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        selectedCard.stars >= n ? 'fill-amber-400 text-amber-300' : 'text-neutral-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-neutral-400 mb-0.5">Qazanılan Qızıl</div>
                <div className="font-display text-sm font-bold text-amber-300">
                  +{formatNumber(selectedCard.goldEarned)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-neutral-400 mb-0.5">
                  {selectedCard.mode === 'capital' ? 'Hücum Medalı' : 'Kubok'}
                </div>
                <div className="font-display text-sm font-bold text-sky-300">
                  {selectedCard.mode === 'capital'
                    ? `+${selectedCard.stars * 14}`
                    : `${selectedCard.trophiesDelta >= 0 ? '+' : ''}${selectedCard.trophiesDelta}`}
                </div>
              </div>
            </div>

            {selectedCard.siegeUsed && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-orange-500/15 border border-orange-400/40 text-xs">
                <span className="text-orange-200 font-semibold">İstifadə olunan maşın:</span>
                <span className="font-bold text-amber-300">
                  {SIEGE_DEFS[selectedCard.siegeUsed].name} ({SIEGE_DEFS[selectedCard.siegeUsed].roleLabel})
                </span>
              </div>
            )}

            {/* Share feedback banner if shared */}
            {selectedCard && sharedCardIds.includes(selectedCard.id) && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 animate-pop-in">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Bu döyüş skrinşotu klan söhbətində paylaşıldı!
                </span>
                {onOpenClanChat && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCard(null);
                      sound.playOpenApp();
                      onOpenClanChat();
                    }}
                    className="text-xs font-bold text-sky-300 hover:text-sky-200 underline cursor-pointer"
                  >
                    Klan söhbətinə bax →
                  </button>
                )}
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  onToggleFavorite(selectedCard.id);
                  setSelectedCard((prev) => (prev ? { ...prev, favorite: !prev.favorite } : null));
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  selectedCard.favorite
                    ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-neutral-300'
                }`}
              >
                <Heart className={`w-4 h-4 ${selectedCard.favorite ? 'fill-current' : ''}`} />
                {selectedCard.favorite ? 'Sevimli' : 'Sevimlilərə qat'}
              </button>

              <div className="flex items-center gap-2 flex-wrap">
                {onShareToClan && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playElixir();
                      onShareToClan(selectedCard);
                      if (!sharedCardIds.includes(selectedCard.id)) {
                        setSharedCardIds((prev) => [...prev, selectedCard.id]);
                      }
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      sharedCardIds.includes(selectedCard.id)
                        ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                        : 'bg-sky-500/20 hover:bg-sky-500/30 border-sky-400/40 text-sky-200 hover:text-white'
                    }`}
                    title="Bu döyüş skrinşotunu birbaşa Klan söhbətinə göndər"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" />
                    <span>
                      {sharedCardIds.includes(selectedCard.id) ? 'Klana Paylaşıldı ✓' : 'Klana Paylaş'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onDeleteCard(selectedCard.id);
                    setSelectedCard(null);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Sil
                </button>

                {selectedCard.replaySnapshot && onWatchReplay && (
                  <button
                    type="button"
                    onClick={() => {
                      const rep = selectedCard.replaySnapshot!;
                      setSelectedCard(null);
                      sound.playOpenApp();
                      onWatchReplay(rep);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-extrabold cursor-pointer transition-colors shadow-sm"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Təkrarı izlə
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
