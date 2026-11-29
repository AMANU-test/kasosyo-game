// Copies the site's wording from the project's content/ folder (the single source of truth,
// one level above this repo) into src/content/. Runs before dev and build. On GitHub, where
// ../content doesn't exist, the committed copy in src/content/ is used as is.
import { copyFileSync, existsSync } from 'node:fs'

for (const file of ['site.json', 'syllabus.json']) {
  const src = new URL(`../../content/${file}`, import.meta.url)
  const dest = new URL(`../src/content/${file}`, import.meta.url)
  if (existsSync(src)) {
    copyFileSync(src, dest)
    console.log(`content: copied ../content/${file} into src/content/`)
  } else {
    console.log(`content: ../content/${file} not found, using the committed copy`)
  }
}
