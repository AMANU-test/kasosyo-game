// Copies the site's wording from the project's content/ folder (the single source of truth,
// one level above this repo) into src/content/. Runs before dev and build. On GitHub, where
// ../content doesn't exist, the committed copy in src/content/ is used as is.
import { copyFileSync, existsSync } from 'node:fs'

for (const file of ['site.json', 'syllabus.json', 'syllabus-tl.json']) {
  // The game version has its own wording (content-game/), so changes here never reach the clean site.
  // The course itself is shared.
  // syllabus-tl.json (Taglish lesson text) is game-only too.
  const folder = file === 'syllabus.json' ? 'content' : 'content-game'
  const src = new URL(`../../${folder}/${file}`, import.meta.url)
  const dest = new URL(`../src/content/${file}`, import.meta.url)
  if (existsSync(src)) {
    copyFileSync(src, dest)
    console.log(`content: copied ../${folder}/${file} into src/content/`)
  } else {
    console.log(`content: ../${folder}/${file} not found, using the committed copy`)
  }
}
