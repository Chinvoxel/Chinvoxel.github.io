import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: "Chinvoxel's Blog",
  description: '前端架构、工程效率、UI/UX 与 AI Agent 实战知识花园',
  cleanUrls: true,
  lastUpdated: true,
  appearance: true,

  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    ['meta', { name: 'theme-color', content: '#ffffff' }],
    [
      'script',
      {},
      "try{if(!localStorage.getItem('vitepress-theme-appearance')){localStorage.setItem('vitepress-theme-appearance','light');}}catch(e){}",
    ],
  ],

  markdown: {
    lineNumbers: false,
  },

  themeConfig: {
    logo: '/logo.png',
    siteTitle: "Chinvoxel's Blog",

    nav: [
      { text: '主页', link: '/' },
      { text: '研发与排障', link: '/dev/', activeMatch: '/dev/' },
      { text: 'AI 与 Agent', link: '/ai/', activeMatch: '/ai/' },
      {
        text: '提示词工程',
        activeMatch: '/prompts/',
        items: [
          { text: '总览导航', link: '/prompts/' },
          { text: '研发全流程', link: '/prompts/workflow/frontend-workflow' },
          { text: 'UI 与设计系统', link: '/prompts/ui/salesmartly-admin' },
          { text: '通用工程与效率', link: '/prompts/engineering/project-onboarding' },
        ],
      },
      { text: '独立开发', link: '/indie/', activeMatch: '/indie/' },
    ],

    sidebar: {
      '/dev/': [
        {
          text: '研发与排障',
          items: [
            { text: '专栏概览', link: '/dev/' },
            { text: '编码规范与术语', link: '/dev/coding-standards' },
            { text: '常用命令与速查', link: '/dev/common-commands' },
            { text: '线上排障：Chrome Override', link: '/dev/chrome-override' },
            { text: 'Python 速查', link: '/dev/python-cheatsheet' },
          ],
        },
      ],
      '/ai/': [
        {
          text: 'AI 与 Agent 工程',
          items: [
            { text: '专栏概览', link: '/ai/' },
            { text: 'UI 设计 Skill：Impeccable', link: '/ai/impeccable-skill' },
            { text: '前端转 Agent 开发学习路线', link: '/ai/agent-roadmap' },
            { text: 'Agent 框架与参考资料', link: '/ai/agent-frameworks' },
            { text: '大模型 HTTP API 调用示例', link: '/ai/llm-http-api' },
          ],
        },
      ],
      '/prompts/': [
        {
          text: '提示词工程总览',
          items: [{ text: '使用说明与场景路由', link: '/prompts/' }],
        },
        {
          text: '研发全流程',
          collapsed: false,
          items: [
            { text: 'frontend-workflow 调用模板', link: '/prompts/workflow/frontend-workflow' },
            { text: '高频短指令与审查汇编', link: '/prompts/workflow/quick-commands' },
            { text: '研发专业术语速查', link: '/prompts/workflow/glossary' },
          ],
        },
        {
          text: 'UI 与设计系统',
          collapsed: false,
          items: [
            { text: 'SaleSmartly 风格后台设计', link: '/prompts/ui/salesmartly-admin' },
            { text: 'UI 专项排查与去噪', link: '/prompts/ui/ui-audit-denoise' },
            { text: 'UI 优化关键词库', link: '/prompts/ui/ui-keywords' },
            { text: '网页 UI/UX 设计术语全景', link: '/prompts/ui/ui-ux-glossary' },
          ],
        },
        {
          text: '通用工程与效率',
          collapsed: false,
          items: [
            { text: '项目接手分析提示词', link: '/prompts/engineering/project-onboarding' },
            { text: '浏览器回归与排查', link: '/prompts/engineering/browser-regression' },
            { text: '提示词结构化优化模板', link: '/prompts/engineering/prompt-optimizer' },
          ],
        },
      ],
      '/indie/': [
        {
          text: '独立开发与产品调研',
          items: [
            { text: '专栏概览', link: '/indie/' },
            { text: '出海小游戏品类与美术风格调研', link: '/indie/minigame-research' },
          ],
        },
      ],
    },

    outline: {
      level: [2, 3],
      label: '本页目录',
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档',
          },
          modal: {
            noResultsText: '未找到相关内容',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/Chinvoxel' },
    ],

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    lastUpdated: {
      text: '最后更新于',
    },

    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',

    footer: {
      message: '逝者如斯夫，不舍昼夜。',
      copyright: 'Copyright © Chinvoxel',
    },
  },
})
