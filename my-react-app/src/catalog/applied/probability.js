export function countStarDraws(stars, tokens, draws, random = Math.random) {
  let observed = 0
  for (let i = 0; i < draws; i++) {
    if (Math.floor(random() * tokens) < stars) observed++
  }
  return observed
}

export function probabilityPractice(random = Math.random) {
  const stars = 1 + Math.floor(random() * 3)
  return [{ stars:0,tokens:5 }, { stars,tokens:5 }, { stars:5,tokens:5 },
    { stars:5-stars,tokens:5 }]
}
