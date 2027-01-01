const fs = require('node:fs')
const path = require('node:path')
if (process.argv[2] === 'minify') {
  const {transformSync} = require('esbuild')
  const dir = '_site/assets/js'
  for (const file of fs.readdirSync(dir, {recursive:true})) {
    if (!file.endsWith('.js')) continue
    const target = path.join(dir, file)
    const {code} = transformSync(fs.readFileSync(target, 'utf8'), {minify:true, format:'esm', target:'es2020'})
    fs.writeFileSync(target, code)
  }
} else {
  function stage(source, target) {
    fs.mkdirSync(path.dirname('assets/' + target), {recursive:true})
    fs.cpSync('node_modules/' + source, 'assets/' + target, {recursive:true})
  }
  for (const name of ['inter','space-grotesk','source-serif-4','jetbrains-mono']) {
    const pkg = '@fontsource-variable/' + name
    stage(pkg + '/files/' + name + '-latin-wght-normal.woff2', 'fonts/' + name + '.woff2')
    stage(pkg + '/LICENSE', 'fonts/' + name + '-LICENSE.txt')
  }
  for (const item of ['katex.min.css','katex.min.js','fonts']) stage('katex/dist/' + item, 'lib/' + item)
  stage('fuse.js/dist/fuse.mjs', 'lib/fuse.mjs')
  for (const pkg of ['fuse.js','katex']) stage(pkg + '/LICENSE', 'lib/' + pkg + '-LICENSE.txt')
}
