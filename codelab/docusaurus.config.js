// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'LLM Council Codelab',
  tagline: 'Build a multi-LLM council web app on Azure AI Foundry',
  favicon: 'img/favicon.ico',

  // Set the production url of your site here
  url: 'https://abpatramsft.github.io',
  baseUrl: '/llm-council-codelabs/',

  // GitHub pages deployment config
  organizationName: 'abpatramsft', // GitHub org/user
  projectName: 'llm-council-codelabs', // repo name
  deploymentBranch: 'gh-pages',
  trailingSlash: false,

  onBrokenLinks: 'warn',

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/', // serve docs at site root
          sidebarPath: './sidebars.js',
          editUrl: undefined, // hide "edit this page"
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: 'light',
        respectPrefersColorScheme: true,
      },
      navbar: {
        title: 'LLM Council Codelab',
        logo: {
          alt: 'LLM Council',
          src: 'img/logo.svg',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'codelabSidebar',
            position: 'left',
            label: 'Codelab',
          },
          {
            href: 'https://github.com/your-github-username/llm-council-codelab',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        copyright: `Built with Docusaurus. LLM Council Codelab.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        additionalLanguages: ['bash', 'json', 'python', 'jsx', 'bicep', 'powershell'],
      },
      docs: {
        sidebar: {
          hideable: true,
          autoCollapseCategories: false,
        },
      },
    }),
};

export default config;
