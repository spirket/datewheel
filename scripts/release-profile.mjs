// Run only in the disposable release checkout, before creating the npm tarball.
import { readFileSync, writeFileSync } from 'node:fs'
const {name} = JSON.parse(readFileSync('package.json', 'utf8'))
const url = 'https://www.npmjs.com/package/' + name
const badges = [
  '[![npm version](https://img.shields.io/npm/v/' + name + ')](' + url + ')',
  '[![Monthly downloads](https://img.shields.io/npm/dm/' + name + ')](' + url + ')',
].join(' ')
const readme = readFileSync('README.md', 'utf8')
  .replace(/^!\[Preview\].*$/m, badges)
  .replace('Install the preview from Spirket', 'Install `' + name + '`')
  .replace(/https:\/\/spirket\.github\.io\/[^\s`]+\.tgz/g, name)
if (!readme.includes('npm install ' + name) || !readme.includes(badges))
  throw new Error('Review the package install table and npm badges')
writeFileSync('README.md', readme)
