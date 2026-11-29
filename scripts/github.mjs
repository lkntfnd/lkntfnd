// Reads the account's numbers and contribution calendar from the GitHub GraphQL API.

const QUERY = `query($login: String!) {
  user(login: $login) {
    createdAt
    followers { totalCount }
    following { totalCount }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100, orderBy: { field: STARGAZERS, direction: DESC }) {
      totalCount
      nodes { stargazerCount }
    }
    contributionsCollection {
      contributionCalendar {
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`

const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 }

/**
 * @returns {Promise<{login: string, createdAt: string, followers: number, following: number,
 *   repos: number, stars: number, days: {date: string, count: number, level: number}[]}>}
 */
export async function fetchStats(login, token) {
  if (!token) throw new Error('Set GITHUB_TOKEN, or pass --fixture <file> to render from saved data.')
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-readme-render' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  })
  const json = await res.json()
  if (!res.ok || json.errors || !json.data?.user) {
    throw new Error(`GitHub answered ${res.status}: ${JSON.stringify(json.errors ?? json.message ?? json)}`)
  }
  const u = json.data.user
  return {
    login,
    createdAt: u.createdAt,
    followers: u.followers.totalCount,
    following: u.following.totalCount,
    repos: u.repositories.totalCount,
    stars: u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0),
    days: u.contributionsCollection.contributionCalendar.weeks
      .flatMap((w) => w.contributionDays)
      .map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
  }
}
