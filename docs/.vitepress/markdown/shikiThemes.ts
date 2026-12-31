import type { ThemeRegistration } from 'shiki'

/**
 * 工程手册自定义 Shiki 双主题（浅色「纸墨」 / 深色「夜间制图」）
 * 严格遵循单强调色原则：只使用墨阶与制图蓝，彻底杜绝红/绿/紫杂色。
 */
export const manualLightTheme: ThemeRegistration = {
  name: 'manual-light',
  type: 'light',
  colors: {
    'editor.background': '#fafbfc',
    'editor.foreground': '#242731',
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment', 'string.comment'],
      settings: { foreground: '#70737c', fontStyle: 'italic' },
    },
    {
      scope: [
        'keyword',
        'storage.type',
        'storage.modifier',
        'keyword.operator.expression',
        'keyword.operator.new',
        'keyword.control',
        'entity.name.tag',
        'support.type.property-name',
        'meta.object-literal.key',
        'entity.name.section',
      ],
      settings: { foreground: '#1f51d6' },
    },
    {
      scope: [
        'entity.name.function',
        'support.function',
        'entity.name.type',
        'entity.name.class',
        'support.class',
        'support.type',
        'entity.other.attribute-name',
        'variable.other.property',
        'constant.numeric',
        'constant.language',
        'constant.character.escape',
      ],
      settings: { foreground: '#1b3ea8' },
    },
    {
      scope: ['string', 'string.quoted', 'string.template', 'markup.inline.raw'],
      settings: { foreground: '#3b4a6b' },
    },
    {
      scope: ['punctuation', 'meta.brace', 'keyword.operator'],
      settings: { foreground: '#5c616e' },
    },
    {
      scope: ['variable', 'variable.parameter', 'variable.other'],
      settings: { foreground: '#242731' },
    },
    {
      scope: ['markup.heading', 'markup.bold'],
      settings: { foreground: '#1f51d6', fontStyle: 'bold' },
    },
    {
      scope: ['markup.italic'],
      settings: { fontStyle: 'italic' },
    },
  ],
}

export const manualDarkTheme: ThemeRegistration = {
  name: 'manual-dark',
  type: 'dark',
  colors: {
    'editor.background': '#141720',
    'editor.foreground': '#e4e7ee',
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment', 'string.comment'],
      settings: { foreground: '#8c92a2', fontStyle: 'italic' },
    },
    {
      scope: [
        'keyword',
        'storage.type',
        'storage.modifier',
        'keyword.operator.expression',
        'keyword.operator.new',
        'keyword.control',
        'entity.name.tag',
        'support.type.property-name',
        'meta.object-literal.key',
        'entity.name.section',
      ],
      settings: { foreground: '#7aa2ff' },
    },
    {
      scope: [
        'entity.name.function',
        'support.function',
        'entity.name.type',
        'entity.name.class',
        'support.class',
        'support.type',
        'entity.other.attribute-name',
        'variable.other.property',
        'constant.numeric',
        'constant.language',
        'constant.character.escape',
      ],
      settings: { foreground: '#a3c0ff' },
    },
    {
      scope: ['string', 'string.quoted', 'string.template', 'markup.inline.raw'],
      settings: { foreground: '#bac6de' },
    },
    {
      scope: ['punctuation', 'meta.brace', 'keyword.operator'],
      settings: { foreground: '#9399aa' },
    },
    {
      scope: ['variable', 'variable.parameter', 'variable.other'],
      settings: { foreground: '#e4e7ee' },
    },
    {
      scope: ['markup.heading', 'markup.bold'],
      settings: { foreground: '#7aa2ff', fontStyle: 'bold' },
    },
    {
      scope: ['markup.italic'],
      settings: { fontStyle: 'italic' },
    },
  ],
}
