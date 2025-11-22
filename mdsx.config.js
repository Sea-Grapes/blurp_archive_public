import { rehypeCustomHighlight } from '@mdsx/rehype-custom-highlighter'
import { defineConfig } from 'mdsx'
import { createCssVariablesTheme, createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import { visit } from 'unist-util-visit'
import { sep } from 'path'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'

const jsEngine = createJavaScriptRegexEngine()
let highlighter

const cssVarTheme = createCssVariablesTheme({
  name: 'css-variables',
  variablePrefix: '--shiki-',
  variableDefaults: {},
  fontStyle: true
})

const highlighterPromise = createHighlighterCore({
  themes: [
    {
      name: 'custom',
      type: 'dark',
      colors: {
        'editor.background': '#20293a',
        'editor.foreground': '#a2aab1'
      },
      tokenColors: [
        {
          scope: 'comment',
          settings: { foreground: '#6f7a7d', fontStyle: 'italic' }
        },
        { scope: 'string', settings: { foreground: '#f472b6' } },
        { scope: 'constant.numeric', settings: { foreground: '#f472b6' } },
        // { scope: 'keyword', settings: { foreground: '#419fff' } },
        // { scope: 'storage.type', settings: { foreground: '#419fff' } },
        { scope: 'entity.name.function', settings: { foreground: '#419fff' } },
        { scope: 'entity.name.tag', settings: { foreground: '#419fff' } },
        { scope: 'variable', settings: { foreground: '#7dd3fc' } },
        { scope: 'entity.name.type', settings: { foreground: '#7dd3fc' } },
        { scope: 'punctuation', settings: { foreground: '#64748b' } },
        { scope: 'operator', settings: { foreground: '#64748b' } }
      ]
    },
    import('@shikijs/themes/catppuccin-frappe'),
    import('@shikijs/themes/github-light-default')
  ],
  langs: [
    import('@shikijs/langs/javascript'),
    import('@shikijs/langs/typescript'),
    import('@shikijs/langs/svelte'),
    import('@shikijs/langs/css'),
    import('@shikijs/langs/html'),
    import('@shikijs/langs/json'),
    import('@shikijs/langs/markdown')
  ],
  engine: jsEngine
})

const highlightOptions = {
  highlight: async ({ value, lang }) => {
    if (!lang) return value
    if (!highlighter) {
      highlighter = await highlighterPromise
    }
    return highlighter.codeToHtml(value, { lang, theme: 'custom' })
  }
}

function escapeHtmlAttribute(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function resolvePath(path) {
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('$') ||
    path.startsWith('@') ||
    path.startsWith(`.${sep}`) ||
    path.startsWith(`..${sep}`)
  ) {
    return path
  } else {
    return `.${sep}${path}`
  }
}

function remarkEnhancedImages() {
  return function (tree) {
    visit(tree, 'image', (node, index, parent) => {
      if (node.url.startsWith('http://') || node.url.startsWith('https://')) {
        return
      }

      const url = resolvePath(node.url)

      node.type = 'html'
      let imgHtml = `<enhanced:img src="${url}"`

      if (node.alt !== null) {
        imgHtml += ` alt="${escapeHtmlAttribute(node.alt)}"`
      }

      if (node.title !== null && node.title !== undefined && node.title !== '') {
        imgHtml += ` title="${escapeHtmlAttribute(node.title)}"`
      }

      imgHtml += ` />`

      node.value = imgHtml
    })
  }
}

export const mdsxConfig = defineConfig({
  extensions: ['.md'],
  rehypePlugins: [
    [rehypeCustomHighlight, highlightOptions],
    rehypeSlug,
    [rehypeAutolinkHeadings, { behavior: 'wrap' }]
  ],
  remarkPlugins: [remarkEnhancedImages],
  blueprints: {
    default: {
      path: 'src/Markdown/Blog.svelte'
    }
  }
})
