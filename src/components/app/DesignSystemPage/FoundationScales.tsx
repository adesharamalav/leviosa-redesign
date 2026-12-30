import { tokens } from '@/theme/tokens'

export function TypographyScale() {
  return (
    <div className="grid gap-4">
      {tokens.typeScale.map((type) => (
        <div
          key={type.name}
          className="grid items-baseline gap-2 border-b border-dashed border-border pb-4 sm:grid-cols-[200px_1fr]"
        >
          <div className="text-sm">
            <p className="font-semibold">{type.name}</p>
            <p className="text-ink-muted">{type.size}</p>
          </div>
          <p className={type.className}>Sjúkraskrá og tímabókanir: þ ð æ ö á</p>
        </div>
      ))}
      <p className="text-sm text-ink-muted">
        Fonts: <code>{tokens.font.serif}</code> and <code>{tokens.font.sans}</code>, the same faces as leviosa.is,
        loaded from leviosa.is with <code>font-display: swap</code> and metric-matched fallbacks. Both include Icelandic
        glyphs (þ ð æ ö, checked with fontkit). Only weights 400/500 exist, so <code>font-semibold</code>/
        <code>font-bold</code> map to 500 in <code>@theme</code> to avoid faux-bold.
      </p>
    </div>
  )
}

export function SpacingScale() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <h3 className="mb-3 font-semibold">Spacing (4px base)</h3>
        <ul className="grid gap-2">
          {tokens.space.map((px) => (
            <li key={px} className="flex items-center gap-3 text-sm">
              <span className="w-24 font-mono text-ink-muted">
                {px}px · {px / 4}
              </span>
              <span className="h-3 rounded-sm bg-primary" style={{ width: px * 2 }} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink-muted">
          Tailwind's default scale already uses 4px steps: <code>p-4</code> = 16px, <code>gap-6</code> = 24px.
        </p>
      </div>
      <div>
        <h3 className="mb-3 font-semibold">Radius and elevation</h3>
        <div className="flex flex-wrap gap-4">
          {Object.entries(tokens.radius).map(([name, px]) => (
            <div
              key={name}
              className="grid size-24 place-items-center border-2 border-primary bg-primary-soft text-sm"
              style={{ borderRadius: px }}
            >
              <span>
                rounded-{name}
                <br />
                <span className="text-ink-muted">{px}px</span>
              </span>
            </div>
          ))}
          <div className="grid size-24 place-items-center rounded-lg bg-white text-sm shadow-card">shadow-card</div>
        </div>
      </div>
    </div>
  )
}
