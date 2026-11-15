const hits = new Map<string, { count: number; resetAt: number }>()

export default function rateLimit(key: string): boolean {
    const now = Date.now()
    const entry = hits.get(key)

    if (!entry || now >= entry.resetAt) {
        hits.set(key, { count: 1, resetAt: now + 60000 })
        return true
    }

    entry.count++
    return entry.count <= 5
}
