import { useState, useCallback, useEffect } from 'react'
import { Copy, Check, Sparkles, RefreshCw, Zap, Lock, Gift } from 'lucide-react'

// ─── 配置 ─────────────────────────────────────────────────────────────────────
// 生产环境把这里改成你的服务器地址
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3456'

// ─── Types ────────────────────────────────────────────────────────────────────
type Style = { id: string; label: string; emoji: string; desc: string }
type TitleItem = { id: number; text: string; score: number; tags: string[] }
type Usage = { used: number; limit: number; remaining: number }

// ─── Constants ────────────────────────────────────────────────────────────────
const STYLES: Style[] = [
  { id: 'zhongcao', label: '种草安利', emoji: '💄', desc: '激发购买欲，情绪化表达' },
  { id: 'ganghuo',  label: '干货分享', emoji: '📚', desc: '数字化，专业感强' },
  { id: 'gushi',   label: '故事叙事', emoji: '✨', desc: '第一人称，亲身经历感' },
  { id: 'qinggan', label: '情感共鸣', emoji: '💕', desc: '引发共鸣，戳中痛点' },
]

const EXAMPLE_TOPICS = [
  '祛痘护肤', '减肥健身', '读书学习', '旅游攻略',
  '咖啡探店', '穿搭分享', '副业赚钱', '存钱理财',
]

// ─── CopyButton ───────────────────────────────────────────────────────────────
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={copy}
      className="flex-shrink-0 p-2 rounded-lg hover:bg-rose-50 text-gray-400 hover:text-xhs-red transition-colors"
      title="复制标题"
    >
      {copied ? <Check size={15} className="text-green-500" /> : <Copy size={15} />}
    </button>
  )
}

// ─── TitleCard ────────────────────────────────────────────────────────────────
function TitleCard({ item, index }: { item: TitleItem; index: number }) {
  const scoreColor =
    item.score >= 90 ? 'text-rose-500 bg-rose-50' :
    item.score >= 80 ? 'text-orange-500 bg-orange-50' :
    'text-yellow-600 bg-yellow-50'
  return (
    <div
      className="title-card fade-in bg-white rounded-2xl border border-gray-100 p-4 flex gap-3 items-start shadow-sm"
      style={{ animationDelay: `${index * 60}ms`, opacity: 0 }}
    >
      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-rose-100 text-xhs-red text-xs font-bold flex items-center justify-center mt-0.5">
        {index + 1}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-gray-800 font-medium leading-relaxed text-sm">{item.text}</p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {item.tags.map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 bg-rose-50 text-xhs-red rounded-full">{tag}</span>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${scoreColor}`}>{item.score}分</span>
        <CopyButton text={item.text} />
      </div>
    </div>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ count }: { count: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-3">
          <div className="shimmer w-6 h-6 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="shimmer h-4 w-full rounded" />
            <div className="shimmer h-4 w-3/4 rounded" />
            <div className="shimmer h-5 w-24 rounded-full" />
          </div>
          <div className="shimmer w-10 h-6 rounded-full" />
        </div>
      ))}
    </div>
  )
}

// ─── UsageBadge ───────────────────────────────────────────────────────────────
function UsageBadge({ usage }: { usage: Usage | null }) {
  if (!usage) return null
  const pct = (usage.used / usage.limit) * 100
  const full = usage.remaining === 0
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs ${full ? 'bg-red-50 text-red-500' : 'bg-rose-50 text-gray-600'}`}>
      <Gift size={13} className={full ? 'text-red-400' : 'text-xhs-red'} />
      <span>
        今日免费：
        <b className={full ? 'text-red-500' : 'text-xhs-red'}>{usage.remaining}</b>
        /{usage.limit} 次剩余
      </span>
      <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${full ? 'bg-red-400' : 'bg-xhs-red'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

// ─── LimitModal ───────────────────────────────────────────────────────────────
function LimitModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-7 text-center fade-in">
        <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lock size={28} className="text-xhs-red" />
        </div>
        <h2 className="text-xl font-black text-gray-900 mb-2">今日免费次数已用完</h2>
        <p className="text-gray-500 text-sm mb-1">
          每天免费生成 3 次，明天 <b>00:00</b> 自动重置。
        </p>
        <p className="text-gray-500 text-sm mb-6">
          升级到 <b className="text-xhs-red">Pro版</b>，无限生成不受限制。
        </p>

        {/* 付费按钮 — 上线后换成你的收款页面链接 */}
        <a
          href="https://afdian.com"
          target="_blank"
          rel="noreferrer"
          className="block w-full bg-gradient-to-r from-xhs-red to-pink-500 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-rose-200 mb-3 hover:opacity-90 transition-opacity"
        >
          ✨ 升级 Pro · ¥29/月，无限生成
        </a>
        <button
          onClick={onClose}
          className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          明天再来
        </button>
      </div>
    </div>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [topic, setTopic]   = useState('')
  const [style, setStyle]   = useState<Style>(STYLES[0])
  const [count, setCount]   = useState(10)
  const [titles, setTitles] = useState<TitleItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const [usage, setUsage]   = useState<Usage | null>(null)
  const [showLimit, setShowLimit] = useState(false)
  const [copiedAll, setCopiedAll] = useState(false)

  // 进页面就拉一次剩余次数
  useEffect(() => {
    fetch(`${API_BASE}/api/usage`)
      .then(r => r.json())
      .then(d => setUsage(d))
      .catch(() => {})
  }, [])

  const generate = useCallback(async () => {
    if (!topic.trim()) { setError('请输入内容主题'); return }
    setError('')
    setLoading(true)
    setTitles([])
    try {
      const resp = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim(), style: style.id, count }),
      })
      const data = await resp.json()

      if (resp.status === 429) {
        setShowLimit(true)
        setUsage({ used: data.limit, limit: data.limit, remaining: 0 })
        return
      }
      if (!resp.ok) {
        setError(data.error || '生成失败，请重试')
        return
      }

      setTitles(data.titles)
      if (data.usage) setUsage(data.usage)
    } catch {
      setError('网络错误，请检查连接后重试')
    } finally {
      setLoading(false)
    }
  }, [topic, style, count])

  const copyAll = () => {
    const text = titles.map((t, i) => `${i + 1}. ${t.text}`).join('\n')
    navigator.clipboard.writeText(text)
    setCopiedAll(true)
    setTimeout(() => setCopiedAll(false), 2000)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generate()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-pink-50">
      {showLimit && <LimitModal onClose={() => setShowLimit(false)} />}

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-rose-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-xhs-red to-pink-500 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-rose-200">
              ✨
            </div>
            <div>
              <h1 className="text-base font-black text-gray-900 leading-none">小红书爆款标题生成器</h1>
              <p className="text-xs text-gray-400 mt-0.5">AI驱动 · 免费每日3次</p>
            </div>
          </div>
          <UsageBadge usage={usage} />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">

        {/* Input Card */}
        <div className="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm">

          {/* Topic */}
          <div className="mb-4">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
              内容主题
            </label>
            <textarea
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={handleKey}
              placeholder="描述你的内容主题，越具体越好&#10;例如：亲测有效的快速祛痘方法，3天淡化红印"
              rows={3}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder-gray-300 focus:outline-none focus:border-xhs-red focus:ring-2 focus:ring-rose-100 resize-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {EXAMPLE_TOPICS.map(ex => (
                <button
                  key={ex}
                  onClick={() => setTopic(ex)}
                  className="text-xs px-2.5 py-1 bg-rose-50 text-xhs-red rounded-full hover:bg-rose-100 transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Style */}
          <div className="mb-4">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
              内容风格
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STYLES.map(s => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s)}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${
                    style.id === s.id
                      ? 'border-xhs-red bg-rose-50 shadow-md shadow-rose-100'
                      : 'border-gray-100 hover:border-rose-200'
                  }`}
                >
                  <div className="text-xl mb-1">{s.emoji}</div>
                  <div className={`text-xs font-bold ${style.id === s.id ? 'text-xhs-red' : 'text-gray-700'}`}>
                    {s.label}
                  </div>
                  <div className="text-gray-400 text-xs mt-0.5 leading-tight">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Count + Generate */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-gray-500 flex-shrink-0">
              <span>数量</span>
              {[5, 10, 15].map(n => (
                <button
                  key={n}
                  onClick={() => setCount(n)}
                  className={`w-8 h-8 rounded-lg font-bold transition-all ${
                    count === n
                      ? 'bg-xhs-red text-white shadow-md shadow-rose-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-rose-50'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <button
              onClick={generate}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-xhs-red to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-rose-200 disabled:opacity-60 disabled:cursor-not-allowed transition-all hover:shadow-xl active:scale-95 text-sm"
            >
              {loading
                ? <><RefreshCw size={16} className="animate-spin" />AI 生成中…</>
                : <><Sparkles size={16} />一键生成爆款标题</>
              }
            </button>
          </div>

          {error && (
            <div className="mt-3 text-sm text-red-500 bg-red-50 rounded-xl px-4 py-3">
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* Results */}
        {(loading || titles.length > 0) && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-800 flex items-center gap-2">
                <Zap size={16} className="text-xhs-red" />
                {loading ? 'AI 思考中…' : `生成结果（${titles.length}个）`}
              </h2>
              {titles.length > 0 && !loading && (
                <button
                  onClick={copyAll}
                  className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-xhs-red px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  {copiedAll ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                  {copiedAll ? '已复制全部' : '复制全部'}
                </button>
              )}
            </div>
            {loading ? (
              <Skeleton count={count} />
            ) : (
              <div className="space-y-3">
                {titles.map((item, i) => <TitleCard key={item.id} item={item} index={i} />)}
              </div>
            )}
          </div>
        )}

        {/* Tips */}
        {titles.length === 0 && !loading && (
          <div className="bg-white/60 rounded-2xl border border-rose-100 p-5">
            <h3 className="font-bold text-gray-700 mb-3 text-sm">💡 爆款标题的秘密</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['数字化', '用"3个""7天"增加可信度'],
                ['情绪词', '绝了/爱了/封神/真香'],
                ['疑问句', '你真的会用XX吗？'],
                ['对比感', 'XX vs XX，差距太大了'],
                ['福利感', '免费/白嫖/自用推荐'],
                ['悬念感', '没想到/终于/后悔没早用'],
              ].map(([t, d]) => (
                <div key={t} className="bg-rose-50/60 rounded-xl p-3">
                  <div className="text-xs font-bold text-xhs-red mb-0.5">{t}</div>
                  <div className="text-xs text-gray-500">{d}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upgrade Banner */}
        <div className="bg-gradient-to-r from-xhs-red to-pink-500 rounded-2xl p-4 flex items-center justify-between shadow-lg shadow-rose-200">
          <div className="text-white">
            <div className="font-black text-sm">🚀 升级 Pro，无限生成</div>
            <div className="text-white/80 text-xs mt-0.5">不限次数 · 优先响应 · 更多风格</div>
          </div>
          <a
            href="https://afdian.com"
            target="_blank"
            rel="noreferrer"
            className="flex-shrink-0 bg-white text-xhs-red font-bold text-sm px-4 py-2 rounded-xl hover:bg-rose-50 transition-colors shadow-md"
          >
            ¥29/月 →
          </a>
        </div>

        <footer className="text-center text-xs text-gray-400 pb-6">
          Powered by DeepSeek AI · 标题仅供参考，请根据实际内容调整
        </footer>
      </main>
    </div>
  )
}
