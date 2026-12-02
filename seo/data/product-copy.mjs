/**
 * Feature / product page copy (EN + ZH).
 * Keys are page slugs. Prefer concrete steps and product facts over marketing filler.
 */

function section(id, heading, paragraphs = [], list = null, listOrdered = false, table = null) {
  return { id, heading, paragraphs, list, listOrdered, table };
}

function link(href, label) {
  return { href, label };
}

/** Map Chinese feature slugs to the English content key when structure is shared. */
const ALIAS = {
  'export-ai-chat': 'export-chatgpt-conversation',
  'video-summary': 'youtube-video-summarizer',
  'continue-in-another-ai': 'continue-chat-in-another-ai',
  'ai-memory': 'ai-chat-memory',
};

const COPY = {
  'how-to-use': {
    en: {
      eyebrow: 'Setup guide',
      leadHeading: 'From install to your first multi-AI question',
      lead: [
        'ModelAny is a free Chrome and Edge extension. It does not create a new AI account. You stay signed in to ChatGPT, Claude, Gemini, DeepSeek and the other sites you already use; ModelAny fills prompts, opens tabs, and adds export, memory and attachment tools those sites omit.',
        'Nothing is routed through a ModelAny server. Prompts go only to the AI websites you select. Drafts, settings, history and the memory library stay in your browser.',
      ],
      sections: [
        section('install', '1. Install and pin the extension', [
          'Install from the official store for your browser, then pin ModelAny so the icon stays on the toolbar.',
        ], [
          'Chrome: Chrome Web Store listing for ModelAny',
          'Microsoft Edge: Edge Add-ons listing for ModelAny',
          'After install, open chrome://extensions or edge://extensions only if you need to confirm the extension is enabled',
        ]),
        section('sign-in', '2. Sign in to the AI sites you use', [
          'Open each site in a normal tab and sign in as usual (free or paid). ModelAny does not replace those logins and does not ask for an API key.',
        ], [
          'ChatGPT, Claude, Gemini, DeepSeek and Grok for international workflows',
          'Kimi, Qwen, Doubao, GLM, Tencent Yuanbao and Wenxiaoyan when you work in Chinese',
        ]),
        section('ask', '3. Ask once and compare answers', [
          'Click the ModelAny icon, or press Ctrl+Shift+Y (⌘+Shift+Y on Mac). Enter one question, select the models, then send. ModelAny opens each official site, fills the prompt, and can submit it for you.',
          'Open the comparison view to read answers side by side, export a Markdown report, or save the thread into local memory.',
        ]),
        section('recipes', '4. Common follow-ups', [], [
          'Export: on any supported AI page, open the ModelAny edge tab → Markdown / Word / PDF',
          'Video: on YouTube or Bilibili, open the popup → Attach transcript → send a summary prompt',
          'Continue elsewhere: on an AI chat page → Continue in another AI → pick another model',
          'Prompts: save a template once, then insert it from the popup or inside a supported AI site',
        ]),
        section('limits', 'What to expect', [
          'Each AI site still enforces its own rate limits, region rules and plan quotas. If a site changes its layout, use the built-in diagnostics or point ModelAny at the input box manually.',
        ]),
      ],
      related: [
        link('/ai-chat-comparison/', 'AI chat & model comparison hub'),
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once'),
        link('/export-chatgpt-conversation/', 'Export chats to PDF, Word or Markdown'),
        link('/youtube-video-summarizer/', 'Attach YouTube or Bilibili transcripts'),
        link('/continue-chat-in-another-ai/', 'Continue my conversation with AI'),
        link('/chatgpt-usage-limit-workaround/', 'Bypass ChatGPT message limit'),
        link('/ai-chat-memory/', 'Local AI chat memory'),
        link('/ai-browser-extension/', 'ChatGPT Chrome extension overview'),
      ],
      faqs: [
        {
          q: 'Do I need an API key?',
          a: 'No. ModelAny uses the web apps you already sign into. Free accounts work; paid plans keep their normal limits.',
        },
        {
          q: 'Where is my data stored?',
          a: 'Drafts, settings, send history and the memory library stay in browser extension storage on your device. Prompts are sent only to the AI sites you choose—not to a ModelAny backend.',
        },
        {
          q: 'Which browsers are supported?',
          a: 'Google Chrome and Microsoft Edge via their official extension stores. Other Chromium browsers may work if they can install from those stores, but they are not the primary tested targets.',
        },
      ],
      ctaHeading: 'Install ModelAny',
      ctaBody: 'Free on the Chrome Web Store and Microsoft Edge Add-ons. No ModelAny account, subscription or credits.',
    },
    zh: {
      eyebrow: '使用说明',
      leadHeading: '从安装到第一次同时问多个 AI',
      lead: [
        'ModelAny 是免费的 Chrome / Edge 浏览器扩展。它不会另开一套 AI 账号：你继续登录自己的 ChatGPT、DeepSeek、Kimi、豆包等官网；扩展负责填入问题、打开标签页，并补上导出、记忆库、附上字幕等这些网站本身缺少的能力。',
        '没有 ModelAny 自有服务器中转。提示词只发给你勾选的 AI 官网；草稿、设置、发送记录与记忆库都留在本机浏览器里。',
      ],
      sections: [
        section('install', '1. 安装并固定扩展图标', [
          '从当前浏览器对应的官方商店安装，然后把 ModelAny 固定到工具栏，方便随时点开。',
        ], [
          'Chrome：Chrome 网上应用店中的 ModelAny',
          'Microsoft Edge：Edge 加载项中的 ModelAny',
          '若图标未出现，可在扩展管理页确认已启用',
        ]),
        section('sign-in', '2. 登录你常用的 AI 网站', [
          '在普通标签页打开各官网并照常登录（免费或付费均可）。ModelAny 不替代这些登录，也不要求 API Key。',
        ], [
          '国内常用：DeepSeek、Kimi、豆包、通义千问、智谱 GLM、腾讯元宝、文小言',
          '国际常用：ChatGPT、Claude、Gemini、Grok',
        ]),
        section('ask', '3. 一次提问，并排对比', [
          '点击扩展图标，或按 Ctrl+Shift+Y（Mac 为 ⌘+Shift+Y）。输入一个问题，勾选模型后发送。扩展会打开各官网、填入提示词，并可代为提交。',
          '在对比页并排阅读回答，可导出 Markdown 报告，或把整段对话存入本地记忆库。',
        ]),
        section('recipes', '4. 常用后续操作', [], [
          '导出：在支持的 AI 页面点右侧 ModelAny 小标签 → Markdown / Word / PDF',
          '视频：打开 B 站或 YouTube → 弹出窗「附上字幕」→ 发送总结类问题',
          '换模型继续：在 AI 对话页 →「换个模型继续」→ 选择另一个模型',
          '提示词：模板保存一次后，可从弹出窗或 AI 页面内插入',
        ]),
        section('limits', '使用时请注意', [
          '各 AI 网站仍按各自规则限制次数、地区与套餐额度。若某网站改版导致填入失败，可用扩展内诊断，或手动指定输入框位置。',
        ]),
      ],
      related: [
        link('/zh/ask-multiple-ai-at-once/', '同时问多个 AI'),
        link('/zh/export-ai-chat/', '导出对话为 PDF / Word / Markdown'),
        link('/zh/export-chatgpt-conversation-to-pdf/', 'ChatGPT 对话导出 PDF'),
        link('/zh/chatgpt-usage-limit-workaround/', 'ChatGPT 次数限制解决'),
        link('/zh/video-summary/', '附上 B 站 / YouTube 字幕'),
        link('/zh/continue-in-another-ai/', '换个 AI 继续聊'),
        link('/zh/ai-memory/', '本地 AI 记忆库'),
        link('/zh/compare-ai-models/', '同一提示词对比大模型'),
      ],
      faqs: [
        {
          q: '需要 API Key 吗？',
          a: '不需要。ModelAny 使用你已登录的 AI 网页版。免费账号可用；付费套餐仍按官网原有额度计算。',
        },
        {
          q: '数据存在哪里？',
          a: '草稿、设置、发送记录与记忆库保存在本机扩展存储中。提示词只发送到你选择的 AI 官网，不会经过 ModelAny 后端。',
        },
        {
          q: '支持哪些浏览器？',
          a: '官方支持 Google Chrome 与 Microsoft Edge。其他基于 Chromium、且能安装上述商店扩展的浏览器或可使用，但不作为主要测试目标。',
        },
      ],
      ctaHeading: '安装 ModelAny',
      ctaBody: '可在 Chrome 网上应用店与 Microsoft Edge 加载项免费获取。无需 ModelAny 账号，不卖积分。',
    },
  },

  'export-chatgpt-conversation': {
    en: {
      eyebrow: 'Export guide',
      leadHeading: 'Every working way to export a ChatGPT conversation',
      lead: [
        'ChatGPT keeps conversations in your account history, but it never hands you a file per chat. This guide collects the routes that actually work—export the open conversation to PDF, Word or Markdown from the page, copy the thread to your clipboard, download a file, or request OpenAI’s account-wide data export—with what each route keeps, loses, and costs.',
        'The ModelAny routes use the same toolbar on ChatGPT, Claude, Gemini, DeepSeek, Grok, Kimi, Qwen, Doubao, GLM, Tencent Yuanbao and Wenxiaoyan. Files are generated in your browser and saved locally—ModelAny does not upload the chat to its own servers.',
      ],
      sections: [
        section('routes', 'The four routes, at a glance', [], [
          'PDF from the page — one click, fixed layout; best for records, email and printing',
          'Markdown from the page — clean headings, lists and code blocks for Notion, Obsidian and Git repos',
          'Copy the thread — fastest when you are pasting straight into another tool',
          'Download a file or OpenAI’s data export — per-chat files for archives, or a ZIP of your whole account history',
        ], true),
        section('formats', 'Which format fits which job', [
          'PDF fixes the layout, so use it when the chat is finished: receipts of what was said, printouts, attachments. Word (.docx) is the format for a document someone will edit next. Markdown is the format for tools that ingest plain text, and it is the only one of the three that keeps diffs readable in a repository.',
          'If you need the conversation back as context for another model rather than as a document, saving it to a searchable local library beats any file format—the library can re-insert the thread into a new chat.',
        ]),
        section('official', 'ChatGPT’s own export options', [
          'Per chat, ChatGPT offers a Share link that renders a read-only copy—handy, but it lives on OpenAI’s servers and depends on the link. At the account level, Settings → Data controls → Export data emails you a ZIP of your history; it is complete but arrives as data files, not formatted documents, and can take time to arrive.',
          'Neither official route produces a per-chat PDF or Markdown file on demand. That gap is what the page-level routes below fill.',
        ]),
        section('privacy', 'Privacy notes', [
          'Export and copy read the conversation already rendered on that page, and only after you click. Generation runs locally in your browser. Clearing the extension’s browser data, or removing the extension, also removes its local storage.',
        ]),
      ],
      related: [
        link('/export-chatgpt-conversation-to-pdf/', 'Export a ChatGPT conversation to PDF'),
        link('/export-chatgpt-conversation-to-markdown/', 'Export a ChatGPT conversation to Markdown'),
        link('/download-chatgpt-conversation/', 'Download a ChatGPT conversation'),
        link('/copy-chatgpt-conversation/', 'Copy a ChatGPT conversation'),
        link('/save-chatgpt-conversation/', 'Save a ChatGPT conversation'),
        link('/ai-chat-memory/', 'Back up chats to a local library'),
      ],
      faqs: [
        {
          q: 'What is the fastest way to export a ChatGPT conversation?',
          a: 'If you just need the text: open the conversation, click the ModelAny tab on the right edge, and pick Markdown, Word or PDF. The file is generated in your browser and downloads immediately. OpenAI’s own account export is more complete but delivers a data archive, not a formatted document.',
        },
        {
          q: 'Can I export ChatGPT Plus or Team chats?',
          a: 'Yes, if the conversation is open in the ChatGPT web app in your browser. ModelAny exports what is on the page; it does not call OpenAI’s export API.',
        },
        {
          q: 'Does export include images or file uploads?',
          a: 'Text turns are the primary export. Rich attachments may be omitted or represented as placeholders, depending on what the page exposes in the DOM.',
        },
        {
          q: 'Do these routes work on Claude, Gemini or DeepSeek too?',
          a: 'Yes. The same toolbar pattern works on every site ModelAny supports, so chats scattered across several AI apps can be exported with one habit.',
        },
      ],
      ctaHeading: 'Export chats without leaving the AI site',
      ctaBody: 'Install ModelAny, open any supported chat, and use the edge toolbar. Free; no API key.',
    },
    zh: {
      eyebrow: '导出说明',
      leadHeading: '把当前 AI 对话保存为本地文档',
      lead: [
        '在支持的 AI 网站上，页面右侧会出现 ModelAny 小标签。点开后可将当前对话导出为 Markdown、Word（.docx）或 PDF，也可复制为 Markdown。文件在浏览器本地生成并下载，不会上传到 ModelAny 自有服务器。',
        'ChatGPT、DeepSeek、Kimi、豆包、通义千问、智谱 GLM、腾讯元宝、文小言，以及 Claude、Gemini、Grok 等站点使用同一套工具条。',
      ],
      sections: [
        section('steps', '导出步骤', [], [
          '在支持的 AI 网站打开一段对话',
          '点击页面右侧的 ModelAny 小标签',
          '选择 Markdown、Word、PDF，或「复制为 Markdown」',
          '按浏览器提示保存文件，或粘贴剪贴板内容',
        ], true),
        section('formats', '格式怎么选', [
          'Markdown 适合笔记、仓库与纯文本工具；Word 适合协作修改；PDF 适合固定版式与打印；复制为 Markdown 则便于贴进 Notion、Obsidian 或编辑器。',
        ]),
        section('official', 'ChatGPT 官方的导出方式', [
          '单条对话：ChatGPT 提供「分享」链接，可生成只读副本——方便，但存放在 OpenAI 服务器上，且依赖链接有效。账号级：设置 → 数据控制 → 导出数据，会把全部历史打包为 ZIP 发到邮箱；内容完整，但到手的是数据文件而非排版文档，也可能需要等待。',
          '这两种官方途径都无法按需生成单条对话的 PDF 或 Markdown 文件。页面级导出正好补上这个空档。',
        ]),
        section('privacy', '隐私说明', [
          '仅在你点击导出后，读取当前页面上已渲染的对话，并在本地生成文件。清除该扩展的浏览器数据或卸载扩展，会一并清除其本地存储。',
        ]),
        section('tips', '实用建议', [], [
          '长对话离开前先导出，避免之后难以找回',
          '若还要全文检索，可同时「存入记忆库」',
          '若看不到小标签，刷新页面并确认扩展已对该站点启用',
        ]),
      ],
      related: [
        link('/zh/export-chatgpt-conversation-to-pdf/', 'ChatGPT 对话导出 PDF'),
        link('/zh/how-to-use/', 'ModelAny 使用教程'),
        link('/zh/ai-memory/', '本地 AI 记忆库'),
        link('/zh/continue-in-another-ai/', '换个 AI 继续聊'),
        link('/zh/ask-multiple-ai-at-once/', '同时问多个 AI'),
      ],
      faqs: [
        {
          q: '能导出 ChatGPT 付费版对话吗？',
          a: '可以，只要对话在浏览器里的 ChatGPT 网页中打开。ModelAny 导出的是页面上可见的内容，并不调用 OpenAI 官方导出接口。',
        },
        {
          q: '图片或上传的文件会一并导出吗？',
          a: '以文本轮次为主。图片与附件是否出现，取决于页面 DOM 能否提供对应内容，部分情况会省略或仅保留占位说明。',
        },
        {
          q: 'PDF 是在服务器上生成的吗？',
          a: '不是。PDF、Word 与 Markdown 均在浏览器本地生成并下载。',
        },
      ],
      ctaHeading: '在 AI 页面直接导出对话',
      ctaBody: '安装 ModelAny 后，打开任意支持的对话页即可使用右侧工具条。免费，无需 API Key。',
    },
  },

  'export-chatgpt-conversation-to-pdf': {
    en: {
      eyebrow: 'Export & print to PDF',
      leadHeading: 'ChatGPT to PDF: export, download or print a clean conversation',
      lead: [
        'Whether you search for “ChatGPT to PDF”, want to download a ChatGPT chat as PDF for records, or need to know how to print a ChatGPT conversation to PDF on desktop or Android without cutting off half the thread, ChatGPT itself still has no native per-chat PDF download button. Pressing Ctrl+P directly on chatgpt.com often clips the chat to a single visible screen because the thread lives inside a scrollable container.',
        'With ModelAny installed on Chrome or Edge, open the conversation on ChatGPT, click the tab on the right edge of the page, and choose PDF. The file is generated locally in your browser and downloads immediately—no upload, no share link left on a server. Below are all working routes, including extension-free printing and Android export.',
      ],
      sections: [
        section('chatgpt-to-pdf', 'ChatGPT to PDF: three working routes compared', [
          'Pick the route that matches your device and privacy requirement. Only Route 1 produces a clean, paginated document straight from the open conversation without creating a public link.',
        ], null, false, {
          caption: 'Three ways to turn a ChatGPT conversation into a PDF',
          head: ['Route', 'Works on', 'Formatting & code blocks', 'Privacy / upload'],
          rows: [
            ['1. ModelAny right-edge toolbar → PDF', 'Desktop Chrome & Edge (free & Plus)', 'Clean A4/Letter pagination, speaker labels, monospaced code blocks, zero sidebar noise', '100% local in browser; nothing uploaded'],
            ['2. Share link → Browser Print → Save as PDF', 'Desktop & Android / iOS browsers (no extension)', 'Full thread prints (unlike raw chatgpt.com), but includes web header and can split tables awkwardly', 'Creates a read-only link on OpenAI servers until you delete it'],
            ['3. OpenAI Settings → Data controls → Export data', 'All accounts (email queue)', 'Arrives as ZIP of JSON/HTML data files—not a per-chat formatted PDF', 'Sent by OpenAI to your account email'],
          ],
        }),
        section('toolbar', 'Route 1: download ChatGPT chat as PDF in one click (desktop)', [
          'If your goal is to download a ChatGPT chat as PDF onto your computer so it survives even if you delete the online thread, the on-page toolbar is the fastest route:',
        ], [
          'Open the conversation in the ChatGPT web app and scroll to the top once so every turn is rendered in the page DOM',
          'Click the slim ModelAny tab on the right edge of the page',
          'Select PDF — your browser builds the paginated file locally and saves it straight to your Downloads folder',
          'Need an editable file or notes format too? Pick Word (.docx) or Markdown from the exact same menu; the same toolbar also works on Claude, Gemini, DeepSeek and Kimi',
        ], true),
        section('print-to-pdf', 'How to print a ChatGPT conversation to PDF (and why Ctrl+P cuts off)', [
          'If you press Ctrl+P (⌘+P on Mac) directly inside an open ChatGPT tab, Chrome and Safari often print only the 1–2 messages currently visible on screen. That happens because ChatGPT wraps messages inside an inner scroll container rather than letting the document body grow.',
          'To print a ChatGPT conversation to PDF without installing an extension, flatten the layout through a temporary share page first:',
        ], [
          'Inside the conversation, click Share (top-right) → Create link',
          'Open that shared URL in a new tab—the shared view renders as a normal vertical web page without the app’s inner scroll lock',
          'Press Ctrl+P (Windows/Linux) or ⌘+P (Mac), set Destination to Save as PDF, uncheck Headers and footers, and click Save',
          'Return to ChatGPT Settings → Data controls → Shared links and delete the link if the chat contains private work',
        ], true),
        section('android', 'Export ChatGPT conversation to PDF on Android (no app required)', [
          'Browser extensions like ModelAny run on desktop Chrome and Edge, and the ChatGPT Android app does not have a native “Export to PDF” button. To export a ChatGPT conversation to PDF on Android cleanly, use Android Chrome’s built-in print spooler on a shared link:',
        ], [
          'In the ChatGPT Android app (or chatgpt.com in mobile Chrome), open the chat, tap the three-dot menu or Share icon, and tap Share link → Copy link',
          'Paste and open that link in Chrome on Android so the entire conversation renders on a single scrollable page',
          'Tap Chrome’s three-dot menu (top-right) → Share… → Print',
          'At the top printer dropdown, select Save as PDF, choose paper size (Letter or ISO A4), and tap the yellow PDF download circle to save it to your Android Downloads folder (remember to revoke the shared link afterward if private)',
        ], true),
        section('artifact', 'What the exported PDF keeps—and what it leaves out', [
          'A ModelAny PDF includes a header block (conversation title, source site, export date), every rendered turn in speaker order (You / ChatGPT), headings, lists and monospaced code blocks that survive copy-paste. Images and uploaded attachments appear only when exposed in the page DOM; otherwise a clean placeholder notes the omission.',
          'For account-wide disaster recovery of hundreds of threads at once, use OpenAI’s Settings → Data controls → Export data ZIP alongside per-chat PDFs for the conversations you actually reference or share.',
        ]),
      ],
      related: [
        link('/export-chatgpt-conversation/', 'All ways to export a ChatGPT conversation'),
        link('/download-chatgpt-conversation/', 'Download a ChatGPT conversation as a file'),
        link('/export-chatgpt-conversation-to-markdown/', 'Export ChatGPT to Markdown instead'),
        link('/save-chatgpt-conversation/', 'Save the chat to a searchable library'),
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once'),
      ],
      faqs: [
        {
          q: 'How do I export a ChatGPT conversation to PDF for free?',
          a: 'Both main routes are free. On desktop Chrome or Edge, install ModelAny, open the chat, click the right-edge tab and choose PDF—generated locally with no upload. Without an extension, use Share → Create link, open the link and print it to PDF.',
        },
        {
          q: 'How do I print a ChatGPT conversation to PDF without it cutting off after page 1?',
          a: 'Do not press Ctrl+P directly on the live chatgpt.com workspace, which clips to the inner scroll container. Either click PDF on the ModelAny right-edge toolbar for a clean multi-page export, or create a Share link, open that link in a tab, and press Ctrl+P → Save as PDF.',
        },
        {
          q: 'How can I export a ChatGPT conversation to PDF on Android?',
          a: 'Copy a Share link for the chat from the ChatGPT Android app or mobile web, open that link in Chrome for Android, tap Menu (⋮) → Share → Print, select Save as PDF in the printer list, and tap the PDF download icon. Delete the shared link afterward if the thread is sensitive.',
        },
        {
          q: 'How do I download a single ChatGPT chat as PDF instead of my whole history?',
          a: 'Open that specific conversation and click PDF on the ModelAny right-edge toolbar. OpenAI’s built-in Export data under Settings → Data controls is account-wide only and emails a ZIP of raw JSON/HTML files rather than a single PDF.',
        },
        {
          q: 'Does the PDF keep code blocks, equations and speaker labels?',
          a: 'Yes—speaker order (You / ChatGPT), headings, numbered/bulleted lists and monospaced code blocks are preserved without sidebar clutter.',
        },
        {
          q: 'Does this PDF export work on Claude, Gemini and DeepSeek too?',
          a: 'Yes. The identical right-edge PDF button works on ChatGPT, Claude, Gemini, DeepSeek, Kimi, Qwen, Doubao, GLM and every other site ModelAny supports.',
        },
      ],
      ctaHeading: 'Export the open chat to PDF in one click',
      ctaBody: 'Install ModelAny from the official store, open any supported conversation, and pick PDF on the right edge. Free; no API key; nothing uploaded.',
    },
    zh: {
      eyebrow: '导出与打印 PDF',
      leadHeading: '把 ChatGPT 对话导出为干净的 PDF（桌面端一键生成 + 安卓保存法）',
      lead: [
        'ChatGPT 网页版和手机 App 至今没有提供「单条对话直接下载为 PDF」的按钮；如果你直接在 chatgpt.com 页面按 Ctrl+P 打印，往往只会截出当前屏幕可见的一页半内容（因为对话被包在局部滚动容器里）。',
        '在桌面端 Chrome 或 Edge 安装免费的 ModelAny 后，打开任意对话，点击页面右侧边缘的 ModelAny 小标签并选 PDF，浏览器就会在本地生成带说话人标记与代码块排版的分页 PDF——不经过任何服务器，也不会生成公开链接。下面同时给出免插件打印法与 Android 手机保存 PDF 的完整步骤。',
      ],
      sections: [
        section('routes', 'ChatGPT 转 PDF 的三种路径对照', [
          '根据你当前的设备（电脑或手机）与隐私要求选择对应方案：',
        ], null, false, {
          caption: '三种把 ChatGPT 对话变成 PDF 的方法对比',
          head: ['方式', '适用设备', '排版与代码块效果', '隐私与数据路径'],
          rows: [
            ['1. ModelAny 右侧工具条 → PDF', '桌面端 Chrome / Edge（免费及会员账号通用）', '自动 A4 分页、保留提问/回答角色与等宽代码块、无网页侧栏杂讯', '100% 浏览器本地生成，零上传'],
            ['2. 分享链接 → 浏览器打印 → 另存为 PDF', '电脑及 Android / iOS 浏览器（免装扩展）', '可打完整段长对话，但带网页头尾，长表格偶有跨页截断', '会在 OpenAI 生成只读链接，用完需手动撤销'],
            ['3. OpenAI 设置 → 数据控制 → 导出数据', '全平台（邮件排队）', '收到全账号历史 ZIP 数据包（JSON/HTML），不是单聊排版 PDF', 'OpenAI 官方发往绑定邮箱'],
          ],
        }),
        section('desktop', '方式一：桌面端一键下载单条 ChatGPT 对话为 PDF（推荐）', [], [
          '在浏览器打开要保存的 ChatGPT 对话，先向上滚动一次确认较早的历史轮次已加载进页面',
          '点击页面右侧边缘的 ModelAny 小标签',
          '点击 PDF——文件直接在浏览器本地排版生成并存入下载文件夹',
          '若后续还要继续编辑或放进 Obsidian / Notion，可在同一菜单选 Word（.docx）或 Markdown；这套按钮在 Claude、Gemini、DeepSeek、Kimi、豆包上完全通用',
        ], true),
        section('print', '方式二：怎么用浏览器把 ChatGPT 对话打印成 PDF（解决只打出一页）', [
          '在没有安装扩展的电脑上，切勿直接在聊天主界面按 Ctrl+P（Mac 为 ⌘+P），否则局部滚动框会导致长对话被截断。正确步骤是先借用只读分享页展开全文：',
        ], [
          '在对话右上角点「分享（Share）」→「创建链接（Create link）」',
          '在新标签页打开该分享链接（分享页是普通纵向网页，没有滚动锁）',
          '按 Ctrl+P / ⌘+P 打开打印面板，目标打印机选「另存为 PDF」，取消勾选「页眉和页脚」后保存',
          '若对话涉及工作或私人内容，保存后回到 ChatGPT「设置 → 数据控制 → 已分享链接」把刚才的链接删掉',
        ], true),
        section('android', '方式三：在 Android 安卓手机上把 ChatGPT 对话导出为 PDF', [
          '桌面扩展无法装进手机浏览器，而 ChatGPT 安卓客户端也没有导出 PDF 按钮。安卓端最稳妥的原生做法是配合 Chrome 的系统打印服务：',
        ], [
          '在 ChatGPT 安卓 App（或手机网页版）打开目标对话，点右上角菜单 →「分享链接」并复制链接',
          '打开手机上的 Chrome 浏览器，粘贴并访问该链接，等待整段对话加载完毕',
          '点 Chrome 右上角三个点菜单 →「分享…」→ 选择「打印（Print）」',
          '在顶部打印机下拉框里选择「另存为 PDF（Save as PDF）」，点黄色 PDF 下载图标即可存进手机 Download 文件夹（涉密对话用完记得回原账号撤销分享链接）',
        ], true),
      ],
      related: [
        link('/zh/export-ai-chat/', '导出 AI 对话全格式指南（PDF / Word / Markdown）'),
        link('/zh/chatgpt-usage-limit-workaround/', 'ChatGPT 达到次数限制怎么办'),
        link('/zh/continue-in-another-ai/', '带着上下文换个 AI 继续聊'),
        link('/zh/ai-memory/', '把对话存入本地可搜索记忆库'),
        link('/zh/ask-multiple-ai-at-once/', '一次提问同时问多个 AI'),
      ],
      faqs: [
        {
          q: '为什么在 ChatGPT 网页直接按 Ctrl+P 打印成 PDF 只有一页？',
          a: '因为 ChatGPT 聊天区放在固定高度的内部滚动容器里，浏览器直接打印时只认当前视口。用 ModelAny 右侧工具条点 PDF，或先生成分享链接再打开打印，就能完整导出多页长对话。',
        },
        {
          q: 'ModelAny 导出 PDF 会把我的对话上传到服务器吗？',
          a: '不会。PDF 完全在你的本机浏览器内读取当前页面并生成文件，ModelAny 没有接收对话内容的后端服务器。',
        },
        {
          q: '安卓手机怎么把 ChatGPT 聊天记录转成 PDF？',
          a: '先在 ChatGPT 里复制该对话的分享链接，用安卓 Chrome 打开后依次点「右上角菜单 → 分享 → 打印 → 另存为 PDF」即可免费存到手机本地；用完后建议在设置里删除分享链接。',
        },
        {
          q: 'DeepSeek、Kimi、Claude 的对话也能这样导出 PDF 吗？',
          a: '可以。ModelAny 在 11 个支持的 AI 官网右侧提供完全一致的导出标签，操作步骤相同。',
        },
      ],
      ctaHeading: '在对话页右侧一键生成干净 PDF',
      ctaBody: '在 Chrome 或 Edge 免费安装 ModelAny，打开 ChatGPT、DeepSeek、Kimi 等任意对话即可本地导出 PDF / Word / Markdown。',
    },
  },

  'export-chatgpt-conversation-to-markdown': {
    en: {
      eyebrow: 'Export to Markdown',
      leadHeading: 'Clean .md you can paste into Notion, Obsidian or a repo',
      lead: [
        'Markdown is the right export format whenever the chat is going into a tool that ingests plain text: Notion pages, Obsidian vaults, Git repositories, static-site drafts. Headings, lists and code blocks survive the trip, quotes stay quoted, and the file diffs cleanly if you commit it.',
        'With ModelAny, open the conversation on ChatGPT, click the tab on the right edge and choose Markdown to download a .md file—or Copy as Markdown to put the same text on your clipboard for a straight paste. Both work on Claude, Gemini, DeepSeek and other supported sites too.',
      ],
      sections: [
        section('steps', 'Export or copy, depending on where it is going', [], [
          'Into a notes app you will keep editing: choose Markdown and save the .md file',
          'Straight into an editor or chat box: use Copy as Markdown and paste',
          'Into a Git repo: save the .md file next to your project and commit it—the diff shows what the model actually changed between sessions',
        ], true),
        section('survives', 'What survives the trip', [
          'Speaker turns, headings, ordered and unordered lists, inline code and fenced code blocks are carried into the Markdown structure. Images and uploaded attachments may be omitted or become placeholders. Very long threads should be scrolled fully into view before exporting, because the export covers the turns rendered on the page.',
        ]),
        section('manual', 'The manual fallback, and why it disappoints', [
          'Selecting the whole thread and pressing Ctrl+C copies what the browser shows: it usually flattens headings, keeps or drops formatting unpredictably, and pastes differently into every target app. It is fine for one answer—the per-answer copy button on ChatGPT messages exists for exactly that—but for whole threads the structured export is faster to clean up.',
        ]),
        section('wordings', '“Export chatgpt to markdown”, “chatgpt to markdown”, “markdown for chatgpt”', [
          'Searches for “export chatgpt to markdown”, “chatgpt to markdown”, “save chatgpt conversation as markdown” and “markdown for chatgpt” all describe the same two outcomes: a .md file on disk, or Markdown text on the clipboard. This page covers both—choose Markdown for the file, Copy as Markdown for the clipboard.',
          'The usual reason people want Markdown rather than PDF is what happens next: Markdown is the format that every notes app, static-site generator and code repository can read, edit and diff. If the conversation is going somewhere you will keep working in, Markdown is the format that does not need cleaning up first.',
        ], [
          'Into Obsidian, Notion or a repo → save the .md file (headings become structure, code stays fenced)',
          'Straight into an editor or chat box → Copy as Markdown and paste, no intermediate file',
          'Into a document someone else will edit → use Word (.docx) instead; Markdown pasted into Word arrives as plain text',
          'Into a fixed record for printing or email → use PDF instead; Markdown does not preserve layout',
        ]),
        section('privacy', 'Privacy notes', [
          'The Markdown file is generated in your browser and saved locally. Copy as Markdown touches your clipboard only. Neither route uploads the conversation anywhere.',
        ]),
      ],
      related: [
        link('/export-chatgpt-conversation/', 'All ways to export a ChatGPT conversation'),
        link('/export-chatgpt-conversation-to-pdf/', 'Export to PDF instead'),
        link('/copy-chatgpt-conversation/', 'Copy a conversation without the file'),
        link('/ai-chat-memory/', 'Back up chats to a searchable library'),
      ],
      faqs: [
        {
          q: 'Does the exported Markdown keep code blocks?',
          a: 'Yes—code is written into fenced code blocks so syntax highlighting in Notion, Obsidian or GitHub keeps working. Inline code keeps its backticks.',
        },
        {
          q: 'Can I get a .md file instead of copying to the clipboard?',
          a: 'Yes. Choose Markdown in the edge toolbar and the browser downloads a .md file; use Copy as Markdown only when you are pasting directly into another tool.',
        },
        {
          q: 'How do I move a ChatGPT chat into Obsidian or Notion?',
          a: 'Export the conversation to Markdown, then drop the .md file into your Obsidian vault or import it into Notion. Headings become note structure and code blocks stay intact, so cleanup is usually minimal.',
        },
      ],
      ctaHeading: 'Export chats as clean Markdown',
      ctaBody: 'Install ModelAny, open a supported chat, and pick Markdown or Copy as Markdown on the right edge. Free; no API key.',
    },
  },

  'download-chatgpt-conversation': {
    en: {
      eyebrow: 'Download guide',
      leadHeading: 'Get the chat off the website and onto your disk',
      lead: [
        'Downloading a ChatGPT conversation means ending up with a file you control: a PDF for records, a Word document for editing, a Markdown file for notes tools. ChatGPT’s interface does not offer a per-chat download button, so the practical routes are a browser extension that generates the file from the open page, or OpenAI’s account-wide data export.',
        'ModelAny handles the per-chat case: open the conversation, click the tab on the right edge of the page, and download the chat as PDF, Word or Markdown. The file is generated in your browser and saved to your download folder—nothing passes through a ModelAny server.',
      ],
      sections: [
        section('routes', 'Three ways to download a chat', [], [
          'Per-chat file: ModelAny edge tab → PDF / Word / Markdown (works on Claude, Gemini, DeepSeek and other supported sites too)',
          'Per-chat via share link: Share → Create link, open it, print to PDF—no extension needed, but it is a print rendering',
          'Whole account: ChatGPT Settings → Data controls → Export data sends a ZIP of all chats to your email as data files',
        ], true),
        section('where', 'Where the file ends up', [
          'Browser downloads go to your default download folder (often ~/Downloads), named after the conversation. From there it is an ordinary file: move it into your archive, attach it, or commit it. The download is a copy—deleting the chat on ChatGPT afterwards does not touch your file, and vice versa.',
        ]),
        section('choose', 'File format vs account archive', [
          'The two routes answer different needs. A per-chat file is immediate, formatted and shareable; the account archive is complete but asynchronous, arrives as JSON/HTML data files, and includes more than chats. Most people use per-chat exports as they work and run an account export occasionally as a disaster-recovery net.',
        ]),
        section('wordings', '“Download chatgpt chat”, “save as markdown”, “how to download a conversation as PDF”', [
          'Downloading a ChatGPT conversation is searched as “download chatgpt chat”, “download chatgpt conversation as pdf”, “save chatgpt conversation as markdown”, and “chatgpt chat downloader”. All of them want the same outcome: a file on your own disk. Pick the format by what comes next—PDF for records, Word for editing, Markdown for notes tools and repositories.',
          'If you only need the text to paste somewhere, copying is faster than downloading. If you want the conversation back later as working context, saving it to the local library beats a file. Download when the file itself is the deliverable.',
        ], [
          '“Download chatgpt chat” — open the chat, use the right-edge toolbar, pick a format',
          '“Download chatgpt conversation as PDF” — same menu, PDF option; a clean paginated file, not a print rendering',
          '“Save chatgpt conversation as markdown” — the Markdown option writes a .md file you can drop into Obsidian or a repo',
          '“Download chatgpt conversations” (plural) — per-chat downloads are one at a time; the plural intent is served by OpenAI’s account export',
        ]),
        section('privacy', 'Privacy notes', [
          'The extension-generated download is produced locally after you click. The share-link route stores a copy on OpenAI’s servers until you delete the link. The official export goes from OpenAI to your email inbox.',
        ]),
      ],
      related: [
        link('/export-chatgpt-conversation/', 'All ways to export a ChatGPT conversation'),
        link('/export-chatgpt-conversation-to-pdf/', 'Download the chat as a PDF'),
        link('/export-chatgpt-conversation-to-markdown/', 'Download the chat as Markdown'),
        link('/ai-chat-memory/', 'Back up chats to a searchable library'),
      ],
      faqs: [
        {
          q: 'Can I download all my ChatGPT conversations at once?',
          a: 'Only through OpenAI’s own export: Settings → Data controls → Export data. It emails a ZIP containing your account history. ModelAny’s downloads are per chat, done deliberately, one conversation at a time.',
        },
        {
          q: 'Is the downloaded file the same as what is on screen?',
          a: 'It is a structured copy of the conversation turns—speaker order, lists and code blocks included. Page styling and images may differ from the live page; for an exact visual copy use the share-link print route.',
        },
        {
          q: 'Does downloading a chat require ChatGPT Plus?',
          a: 'No. Both the extension route and OpenAI’s data export work on free accounts.',
        },
        {
          q: 'Can I download a ChatGPT chat as Markdown instead of PDF?',
          a: 'Yes. Open the conversation, click the ModelAny tab on the right edge and choose Markdown. You get a .md file with headings, lists and fenced code blocks intact—ready for Obsidian, Notion or a Git repository—rather than a fixed-layout PDF.',
        },
      ],
      ctaHeading: 'Download any supported AI chat as a file',
      ctaBody: 'Install ModelAny and download PDF, Word or Markdown straight from the conversation page. Free; no API key.',
    },
  },

  'copy-chatgpt-conversation': {
    en: {
      eyebrow: 'Copy guide',
      leadHeading: 'Copy the whole thread without wrecking the formatting',
      lead: [
        'Copying a ChatGPT conversation sounds trivial until you try it: selecting the page and pressing Ctrl+C grabs chat bubbles, buttons and sidebar noise, and pastes as a flattened wall of text. The fix is to copy structured text—each answer through its own copy button, or the entire thread as Markdown in one action.',
        'ModelAny adds Copy as Markdown to the page edge tab on ChatGPT, Claude, Gemini, DeepSeek and other supported sites, so the pasted result keeps turns, lists and code blocks instead of losing them.',
      ],
      sections: [
        section('scopes', 'How much do you need?', [], [
          'One answer: use the copy button on that message—fastest, no tools needed',
          'A run of turns: copy each answer, or grab the thread as Markdown and delete what you do not need',
          'The whole conversation: Copy as Markdown from the edge toolbar, then paste into the target app',
        ], true),
        section('wordings', '“ChatGPT chat copy”, “copy ChatGPT chat”, “how can I copy a conversation”', [
          'People search for this task in several ways, and they all describe the same three jobs: copy one answer, copy the whole chat, or copy a conversation with its formatting intact. This page covers all three—there is no separate copy for “chat” and “conversation”, and no need to open a different page for each phrasing.',
          'The short answer: use the per-message copy button for a single reply; for anything longer, copy the thread as Markdown so headings, lists and code blocks survive the paste. Selecting the page and pressing Ctrl+C is the one approach that reliably loses the structure.',
        ], [
          '“ChatGPT chat copy” / “copy ChatGPT chat” — the same action described with the word “chat”; copy the thread as Markdown from the edge toolbar',
          '“How can I copy a ChatGPT conversation?” — open the conversation, click the ModelAny tab on the right edge, choose Copy as Markdown',
          '“How to copy and paste an entire ChatGPT conversation” — Copy as Markdown, then paste; the whole thread arrives in order with speaker turns marked',
          '“Copy and paste from GPT without the buttons” — this is what structured copying fixes; a raw page selection is what drags the UI text along',
        ]),
        section('targets', 'Pasting into Word, email, Notion or an issue tracker', [
          'Word and email clients accept the pasted Markdown as text; run it through a Markdown-to-rich-text converter, or export to Word (.docx) directly instead if the document must look right on arrival. Notion, Obsidian, GitHub issues and most developer tools accept pasted Markdown natively—this is the case where Copy as Markdown shines.',
        ]),
        section('limits', 'Where copy stops and export starts', [
          'Copy gives you text on a clipboard—no file, no speaker labels beyond the Markdown structure, nothing to attach. When the recipient needs a document (PDF, .docx), use the export routes instead. When you need the conversation back as working context for another model, saving it to the local library is the better move.',
        ]),
      ],
      related: [
        link('/export-chatgpt-conversation/', 'All ways to export a ChatGPT conversation'),
        link('/export-chatgpt-conversation-to-markdown/', 'Export to Markdown as a file'),
        link('/continue-chat-in-another-ai/', 'Paste the thread into another AI with one click'),
        link('/save-chatgpt-conversation/', 'Save the thread instead of copying it'),
      ],
      faqs: [
        {
          q: 'Why does my pasted ChatGPT conversation look broken in Word?',
          a: 'A raw page selection copies visual layout, not structure. Either paste into a Markdown-aware tool, convert the Markdown to rich text first, or export the conversation to Word (.docx) directly so the document arrives formatted.',
        },
        {
          q: 'Can I copy a conversation with speaker labels (You / ChatGPT)?',
          a: 'The Markdown export marks each turn, so the pasted text keeps who said what. A plain selection often loses the labels along with the structure.',
        },
        {
          q: 'What is the difference between copying and exporting?',
          a: 'Copy puts text on your clipboard for immediate pasting; export writes a file (PDF, Word or Markdown) to your disk. Use copy for quick handoffs and export for anything you need to keep or attach.',
        },
        {
          q: 'How can I copy a ChatGPT chat or conversation in one step?',
          a: 'Open the conversation, click the ModelAny tab on the right edge of the page and choose Copy as Markdown. One action copies every turn in order with the speaker labels, lists and code blocks kept as structure—no dragging the mouse across the page and no UI text in the paste.',
        },
        {
          q: 'Should I copy the chat or the conversation—are they different?',
          a: 'They are the same thing. “Copy ChatGPT chat”, “copy ChatGPT conversation” and “copy the whole thread” all describe copying the full exchange; the steps on this page work no matter which wording you used to search.',
        },
      ],
      ctaHeading: 'Copy whole AI conversations as clean Markdown',
      ctaBody: 'Install ModelAny and use Copy as Markdown from the page edge on ChatGPT, Claude, Gemini and more. Free; no API key.',
    },
  },

  'save-chatgpt-conversation': {
    en: {
      eyebrow: 'Save guide',
      leadHeading: 'Save the conversation before it is gone',
      lead: [
        'ChatGPT saves conversations to your account history automatically—but that history is a server-side list that you can search only from the ChatGPT interface, that disappears if you delete it, and that mixes with everything else you have ever asked. Saving a conversation properly means making a copy you control: a searchable local library entry or a file on your disk.',
        'ModelAny does both from the page edge tab: Save to memory puts the chat into a full-text-searchable library in your browser; Markdown, Word or PDF writes a file you can archive. Both work on Claude, Gemini, DeepSeek and other supported sites, so one habit covers every AI you use.',
      ],
      sections: [
        section('options', 'Your three storage options, honestly compared', [], [
          'ChatGPT chat history: automatic, complete, but locked to the ChatGPT interface and gone if you or a policy deletes it',
          'Local library (ModelAny): searchable by keyword across every AI site you use, with tags and notes—stays in your browser',
          'File export: PDF/Word/Markdown in your download folder—portable, attachable, immune to account problems',
        ], true),
        section('steps', 'Save a chat in two clicks', [], [
          'Open the conversation on a supported AI site',
          'Click the ModelAny tab on the right edge → Save to memory (add a tag while you are there)',
          'For an off-browser copy, pick Markdown, Word or PDF in the same menu',
        ], true),
        section('reuse', 'Getting the conversation back', [
          'Open the Memory page from the extension popup, search by keyword or filter by tag, then bring a saved thread into the model you are about to use as context. This is how a chat survives moving between machines, models, or after clearing site data.',
        ]),
        section('where-to-find', 'Saving the chat somewhere you can search later', [
          'Saving is only half the job; the other half is finding it again. ChatGPT’s own history is searchable, but only inside ChatGPT, and only while the chat stays in the account—delete it, or lose access to the account, and the conversation goes with it. ModelAny’s local library keeps the same chats searchable by keyword across every AI site you use, with tags and notes, on your own machine.',
          'Both routes are worth having. Save to the local library when you may want to reopen or reuse the thread; export to Markdown, Word or PDF when you need a file you can hand to someone else or archive outside the browser.',
        ]),
        section('privacy', 'Privacy notes', [
          'The library and exports are generated and stored locally in your browser; ModelAny does not operate a server that receives them. Clearing the extension’s data or uninstalling it removes the library—export important chats to files if you also want copies outside the browser.',
        ]),
      ],
      related: [
        link('/ai-chat-memory/', 'Back up ChatGPT chats to a local library'),
        link('/export-chatgpt-conversation/', 'Export the chat as a file instead'),
        link('/download-chatgpt-conversation/', 'Download a conversation to your computer'),
        link('/continue-chat-in-another-ai/', 'Continue a saved chat in another AI'),
      ],
      faqs: [
        {
          q: 'Does ChatGPT save conversations automatically?',
          a: 'Yes, to your account’s chat history, unless you have turned history off or the chat was deleted. But that history is only manageable inside ChatGPT—no file, no cross-AI search, no local copy. For conversations that matter, make a local copy.',
        },
        {
          q: 'How do I save a ChatGPT conversation as a file?',
          a: 'Open the chat, click the ModelAny tab on the right edge, and choose Markdown, Word or PDF. The file is generated in your browser and saved to your download folder.',
        },
        {
          q: 'Can I search all my saved AI chats at once?',
          a: 'Yes—chats saved from any supported AI site land in the same local library, searchable by keyword in English and Chinese, filterable by tag.',
        },
        {
          q: 'What happens if I deleted a chat on ChatGPT?',
          a: 'If you saved it to the ModelAny library or exported a file beforehand, that copy is untouched—deleting on the site does not reach your local data.',
        },
      ],
      ctaHeading: 'Save AI chats where you can find them again',
      ctaBody: 'Install ModelAny and save any supported conversation to a local, searchable library. Free; no API key.',
    },
  },

  'ask-multiple-ai-at-once': {
    en: {
      eyebrow: 'Multi-AI workflow',
      leadHeading: 'Ask multiple AI at once: one prompt box, 11 official models',
      lead: [
        'To ask multiple AI at once means typing your prompt a single time and sending that exact text simultaneously to ChatGPT, Claude, Gemini, DeepSeek, Grok, Kimi, Qwen, Doubao, GLM, Tencent Yuanbao and Wenxiaoyan—instead of juggling eleven browser tabs, re-pasting edits, and losing track of which model caught a mistake.',
        'ModelAny is a free, local-first Chrome and Edge extension built for this exact workflow: open the popup with Ctrl+Shift+Y (⌘+Shift+Y on Mac), type once, tick the models you want, and send. Every official site answers under the free or paid account you already use—no API key, no credit pack, and no middleman server.',
      ],
      sections: [
        section('routes', 'Three ways people ask multiple AIs at once—and the trade-offs', [
          'Not every multi-chat tool works the same way under the hood. Check where your prompt goes and whose quota pays for it before picking a daily setup:',
        ], null, false, {
          caption: 'Comparing the three ways to ask multiple AI models one question',
          head: ['Approach', 'Cost & accounts', 'Model versions', 'Data path'],
          rows: [
            ['Browser extension on official web apps (ModelAny)', 'Free extension; uses your existing free or Plus/Pro logins', 'Exact live web UI models (including Projects/web search)', 'Direct from your browser to each AI site you select'],
            ['API aggregator / credit-pack sidebar', 'Monthly subscription or per-token credits', 'API endpoints only (often lags web-app features)', 'Routed through the aggregator’s backend server'],
            ['Manual copy-paste across tabs', 'Free, zero install', 'Live web UI models', 'Direct, but slow and prone to prompt wording drift'],
          ],
        }),
        section('steps', 'How to ask several AIs one question in 30 seconds', [], [
          'Install ModelAny from the Chrome Web Store or Microsoft Edge Add-ons and pin the toolbar icon',
          'Sign in once to whichever official AI websites you plan to query (free accounts work; paid accounts keep their higher caps)',
          'Click ModelAny (or press Ctrl+Shift+Y), write your prompt once—optionally attaching a YouTube/Bilibili transcript, web article or local PDF—and tick 2 to 11 models',
          'Send and open the side-by-side comparison view to spot consensus, contradictions and hallucinations immediately',
        ], true),
        section('when', 'High-value tasks where asking multiple AIs pays off immediately', [], [
          'Debugging & code review: send one stack trace or PR diff to Claude, ChatGPT and DeepSeek at once—merge the minimal patch that compiles instead of debugging one model’s blind spot',
          'Fact-checking & research: when three independent models disagree on a citation, date or formula, you catch the hallucination before it enters your doc',
          'Bilingual & high-stakes writing: compare tone and edit cost across Claude, ChatGPT, Kimi and Qwen on the exact same brief',
          'Surviving rate limits: if one tab hits a cap mid-project, keep going with Continue in another AI without re-explaining context',
        ]),
        section('wordings', '“Ask multiple AI at once”, “ask many AI”, “query several LLMs simultaneously”', [
          'Whether you call it asking multiple AI at once, asking many AI, or sending one prompt to multiple chatbots, fairness depends on one rule: zero wording drift between tabs. Sending identical input from one composer is what turns casual tab-hopping into a repeatable check.',
        ]),
      ],
      related: [
        link('/ai-chat-comparison/', 'AI chat & model comparison: 11-model benchmark hub'),
        link('/side-by-side-ai-comparison/', 'Side-by-side AI comparison scoring rubric'),
        link('/chatgpt-vs-claude-vs-gemini-same-prompt/', 'ChatGPT vs Claude vs Gemini on the same prompt'),
        link('/chatgpt-usage-limit-workaround/', 'How to bypass the ChatGPT message limit'),
        link('/continue-chat-in-another-ai/', 'Continue my conversation with AI'),
        link('/how-to-use/', 'How to use ModelAny'),
      ],
      faqs: [
        {
          q: 'How can I ask multiple AI at once for free?',
          a: 'Install ModelAny free on Chrome or Edge, stay signed in to the official AI sites you already use (free tiers on ChatGPT, Claude, Gemini, DeepSeek, Kimi, etc. all work), type your question once in the popup, select your models, and click send.',
        },
        {
          q: 'Do I need API keys or a paid subscription to ask multiple AIs simultaneously?',
          a: 'No. ModelAny drives the official web interfaces you are already logged into. There are no API keys, credit packs or ModelAny subscriptions.',
        },
        {
          q: 'Which 11 AI models can I ask at the same time?',
          a: 'ChatGPT, Claude, Gemini, DeepSeek, Grok, Kimi, Qwen (Tongyi Qianwen), Doubao, GLM (ChatGLM), Tencent Yuanbao and Wenxiaoyan (ERNIE).',
        },
        {
          q: 'Will asking multiple AI websites one question risk my accounts?',
          a: 'ModelAny only automates your own manual action—open tab, fill prompt, submit—once per selected site when you click send. It never sends bulk background traffic or bypasses security checks.',
        },
      ],
      ctaHeading: 'Ask up to 11 AIs the same question in one send',
      ctaBody: 'Install ModelAny free on Chrome or Edge and read answers from ChatGPT, Claude, Gemini, DeepSeek and more side by side.',
    },
    zh: {
      eyebrow: '一问多答工作流',
      leadHeading: '同时问多个 AI：输入一次问题，11 个官方大模型并排作答',
      lead: [
        '「同时问多个 AI」解决的是每天最耗精力的重复劳动：同一个报错、同一段文案或同一个方案，不再需要手动打开五六个标签页逐一粘贴、来回切换对比，最后还记不清哪句结论是谁说的。',
        'ModelAny 是免费的 Chrome 与 Edge 浏览器扩展：按 Ctrl+Shift+Y（Mac 为 ⌘+Shift+Y）唤出输入框，写一次问题，勾选 DeepSeek、Kimi、豆包、通义千问、智谱 GLM、ChatGPT、Claude、Gemini 等模型并发送。所有回答直接在你已登录的官方网站生成，并汇总到一屏并排阅读——无需 API Key、不卖积分、也没有中间服务器。',
      ],
      sections: [
        section('routes', '三种「同时问多个大模型」方案对比', [
          '市面上的多模型工具底层路径完全不同，选型前先看清费用结构与数据去向：',
        ], null, false, {
          caption: '三种一问多答方式的核心差异',
          head: ['方式', '费用与账号', '可用模型能力', '隐私与数据路径'],
          rows: [
            ['浏览器扩展直连官网（ModelAny）', '扩展完全免费；复用你现有的各官网免费或会员账号', '11 个官网最新线上网页版（保留联网/长文档特性）', '浏览器直发所选官网，零中间服务器'],
            ['积分制聚合站 / API 客户端', '按月订阅、买积分包或自备多家 API Key', '仅限接口开放版本，常缺少网页版专属能力', '提示词经第三方聚合服务器转发（或自行管 Key）'],
            ['手动开多个标签页复制粘贴', '免费、免安装', '官网网页版', '直连官网，但操作繁琐且易因顺手改字导致测试失真'],
          ],
        }),
        section('steps', '30 秒上手：一次提问发给多个 AI', [], [
          '从 Chrome 网上应用店或 Microsoft Edge 加载项免费安装 ModelAny，并将图标固定在工具栏',
          '在普通标签页登录你常用的 AI 官网（国内如 DeepSeek、Kimi、豆包、通义、GLM；国际如 ChatGPT、Claude、Gemini）',
          '点击图标或按 Ctrl+Shift+Y，输入一次问题（也可一键附上 B 站/YouTube 字幕、网页正文或本地 PDF），勾选 2–11 个模型后点发送',
          '打开并排对比视图，一眼看清多家模型的共识、分歧与潜在编造，好结果可一键导出 Markdown / PDF 或存入本地记忆库',
        ], true),
        section('scenarios', '最值得「同时问多个 AI」的四类高频任务', [], [
          '代码排错与方案选型：把报错贴给 DeepSeek、Claude 与 ChatGPT 同时诊断，直接挑改动最小且能跑通的补丁',
          '事实交叉核验：遇到政策细节、历史数据或陌生领域概念，三家模型放在一起看，谁在「一本正经编造」立刻现形',
          '中英双语写作与润色：同一份需求同时交给国产模型（Kimi / 豆包 / 通义）与国际模型（Claude / ChatGPT），取中文最自然、逻辑最严密的一版',
          '防限额中断：单个平台遇到对话次数上限时，直接在页内点「换个模型继续」无缝接力',
        ]),
      ],
      related: [
        link('/zh/compare/', '全部中文大模型公开评测对比'),
        link('/zh/compare-ai-models/', '对比大模型：11 模型同题实测工作表'),
        link('/zh/chatgpt-usage-limit-workaround/', 'ChatGPT 达到次数限制怎么办'),
        link('/zh/continue-in-another-ai/', '带着上下文换个 AI 继续聊'),
        link('/zh/free-ai-no-login/', '免登录免费 AI 网站实测'),
        link('/zh/how-to-use/', 'ModelAny 安装与使用教程'),
      ],
      faqs: [
        {
          q: '同时问多个 AI 需要收费或买积分吗？',
          a: '不需要。ModelAny 完全免费、无内购、不卖积分，直接使用你在各 AI 官方网站已有的免费或会员额度。',
        },
        {
          q: '目前支持同时向哪些大模型提问？',
          a: '支持 11 个官方网站：DeepSeek、Kimi、豆包、通义千问、智谱 GLM、腾讯元宝、文小言，以及 ChatGPT、Claude、Gemini、Grok。',
        },
        {
          q: '需要自己申请 API Key 吗？',
          a: '不需要。你在浏览器里照常登录哪几个 AI 网页版，就能勾选哪几个模型直接发送。',
        },
        {
          q: '同时发给多个网站会导致账号风控吗？',
          a: 'ModelAny 只在你主动点击发送时，替你执行「打开网页、填入问题、点击发送」这三步，每次每个站点仅发送你当前这一条提问，不做后台批量请求，也不绕过验证码或限额。',
        },
      ],
      ctaHeading: '告别在五六个标签页之间来回粘贴',
      ctaBody: '在 Chrome 或 Edge 免费安装 ModelAny，一次输入，让 ChatGPT、DeepSeek、Kimi、豆包同时为你作答。',
    },
  },

  'ai-chat-comparison': {
    en: {
      eyebrow: 'AI chat comparison',
      faqs: [
        {
          q: 'Which AI chat is best right now?',
          a: 'There is no single answer: the honest ranking changes by task and by model version. The public test tables on this page show measured results with dates and sources, and the same-prompt method shows you how to settle it for your own task in minutes.',
        },
        {
          q: 'How do I compare AI chatbots fairly?',
          a: 'Freeze one prompt, send the identical text to every model you care about, and score the answers against success criteria you wrote before reading them—accuracy, completeness, edit cost. Comparing answers to differently-worded prompts tells you about prompts, not models.',
        },
        {
          q: 'Which models can I compare with ModelAny?',
          a: 'Eleven official sites: ChatGPT, Claude, Gemini, DeepSeek, Grok, Kimi, Qwen, Doubao, GLM (ChatGLM), Tencent Yuanbao and Wenxiaoyan (ERNIE)—side by side, from one prompt box.',
        },
        {
          q: 'Is there a free AI chat comparison tool?',
          a: 'ModelAny is free with no subscription or credits: it sends one prompt to the official sites under the accounts you already have. The benchmark tables on this page are also free to read, with sources linked.',
        },
        {
          q: 'What does the comparison table on this page measure?',
          a: 'Public, third-party test results—Arena preference votes, SWE-bench Verified issue fixing, LiveBench task scores—shown per category with the exact model version, retrieval date and a link to the original leaderboard. They are measurements under stated conditions, not a universal ranking.',
        },
      ],
      ctaHeading: 'Run this comparison on your own prompts',
      ctaBody: 'Install ModelAny free on Chrome or Edge, ask once, and read answers from 11 AI sites side by side.',
    },
  },

  'youtube-video-summarizer': {
    en: {
      eyebrow: 'Video & page guide',
      leadHeading: 'Attach a transcript, then ask the AI you already use',
      lead: [
        'On a YouTube or Bilibili watch page, open ModelAny and choose Attach transcript. Captions are requested from that video site in your current session—not scraped through a ModelAny proxy. Segments keep timestamps (about 30 seconds each) so answers can cite moments in the video.',
        'The same popup can Attach text on ordinary articles (navigation and ads stripped) or attach a local PDF / TXT / Markdown / HTML file parsed in the browser. After attaching, send a ready-made prompt—Key points, Chapters, Quotes, action items, find flaws, translate—or write your own.',
      ],
      sections: [
        section('video-steps', 'Summarize a video', [], [
          'Open the video on YouTube or Bilibili and wait until the player is ready',
          'Open ModelAny → Attach transcript (Chinese or English captions when available)',
          'Pick a one-tap prompt such as Key points or Chapters, or type your own question',
          'Choose one or more AI sites and send; review answers with timestamp references',
        ], true),
        section('other', 'Articles and local files', [
          'Attach text works on typical article pages. Local PDFs and text files are parsed on your device; the file is not uploaded to ModelAny. Length limits still apply on each AI website—trim or ask for a section-by-section summary when the source is very long.',
        ]),
        section('limits', 'Accuracy and limits', [
          'Quality depends on the captions or article text the site provides. Auto-generated captions can mishear names and jargon. ModelAny does not invent a transcript when the video has none.',
        ]),
      ],
      related: [
        link('/how-to-use/', 'How to use ModelAny'),
        link('/export-chatgpt-conversation/', 'Export AI chats'),
        link('/ai-chat-memory/', 'Save summaries to local memory'),
        link('/ai-chat-comparison/', 'Compare AI models on the same brief'),
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once'),
      ],
      faqs: [
        {
          q: 'Does this work without a YouTube premium plan?',
          a: 'Yes. It uses captions the watch page already exposes to your browser session. Availability depends on the video having captions, not on a ModelAny subscription.',
        },
        {
          q: 'Are captions sent to ModelAny servers?',
          a: 'No. Captions are read in-page from YouTube or Bilibili. They leave your machine only when you send a prompt to an AI site you select.',
        },
        {
          q: 'Can I summarize Bilibili videos?',
          a: 'Yes. Bilibili is supported the same way as YouTube: Attach transcript on the watch page, then ask your chosen models.',
        },
      ],
      ctaHeading: 'Summarize videos with your own AI accounts',
      ctaBody: 'Install ModelAny, attach a transcript on YouTube or Bilibili, and send. No API key, no ModelAny credits.',
    },
    zh: {
      eyebrow: '视频与网页',
      leadHeading: '先附上字幕或正文，再用你已有的 AI 提问',
      lead: [
        '在 YouTube 或哔哩哔哩播放页打开 ModelAny，选择「附上字幕」。字幕由当前视频网站、在你已有登录状态的页面内提供，不经 ModelAny 代理抓取。内容按约 30 秒分段并保留时间点，便于回答引用具体位置。',
        '同一弹出窗也可在普通文章页「附上正文」（去掉导航与广告），或附上本机 PDF / TXT / Markdown / HTML（浏览器内解析）。附上后可一键发送：总结要点、章节时间线、金句、行动项、找漏洞、翻译，也可自写问题。',
      ],
      sections: [
        section('video-steps', '总结视频', [], [
          '在 B 站或 YouTube 打开视频，等待播放器就绪',
          '打开 ModelAny →「附上字幕」（有中英字幕时会按可用项选择）',
          '选择「总结要点」「章节时间线」等预设，或输入自己的问题',
          '勾选一个或多个 AI 网站发送，对照带时间点的回答',
        ], true),
        section('uses', '常见的使用场景', [], [
          '课程与讲座：先要「章节时间线」建立框架，再针对某一章深入追问',
          '访谈与播客：要「金句 + 行动项」，直接整理成笔记结构',
          '技术教程：要求「按步骤列出操作，并指出视频里跳过或含糊的环节」',
          '外语视频：翻译要点时保留时间点，便于回看原片段核对',
        ]),
        section('other', '文章与本地文件', [
          '「附上正文」适用于常见文章页。本地 PDF 与文本在设备上解析，不会上传到 ModelAny。各 AI 网站仍有长度限制；材料很长时，可分段提问或要求按章节总结。',
        ]),
        section('limits', '效果与边界', [
          '质量取决于网站提供的字幕或正文。自动字幕可能听错专有名词。若视频没有字幕，ModelAny 不会凭空生成一份。',
        ]),
      ],
      related: [
        link('/zh/how-to-use/', 'ModelAny 使用教程'),
        link('/zh/export-ai-chat/', '导出 AI 对话'),
        link('/zh/ai-memory/', '把总结存进本地记忆库'),
        link('/zh/compare-ai-models/', '同一任务对比多个模型'),
      ],
      faqs: [
        {
          q: '没有会员也能用吗？',
          a: '可以。扩展读取的是播放页已向当前浏览器会话提供的字幕。能否附上取决于该视频是否有字幕，而不是 ModelAny 是否收费。',
        },
        {
          q: '字幕会传到 ModelAny 服务器吗？',
          a: '不会。字幕在 YouTube / B 站页面内读取；只有当你向所选 AI 官网发送提示词时，相关内容才会发往该官网。',
        },
        {
          q: '支持哔哩哔哩吗？',
          a: '支持。与 YouTube 相同：在播放页「附上字幕」，再发给你选择的模型。',
        },
      ],
      ctaHeading: '用自己的 AI 账号总结视频',
      ctaBody: '安装 ModelAny，在 B 站或 YouTube 附上字幕后发送即可。无需 API Key，不卖积分。',
    },
  },

  'continue-chat-in-another-ai': {
    en: {
      eyebrow: 'Cross-AI continuation',
      leadHeading: 'Continue my conversation with AI—without starting over from scratch',
      lead: [
        'When you think “I just want to continue my conversation with AI” after hitting a rate cap, opening a read-only shared link, or needing a sharper model mid-task, re-explaining twenty turns of background in a blank chat wastes time and drops subtle constraints. On any supported chat page, ModelAny’s Continue in another AI packs the visible turns into a structured context block and opens Claude, ChatGPT, Gemini, DeepSeek, Kimi or another official AI ready for your next message.',
        'Long threads automatically keep the most recent turns so the hand-off fits standard web-app input limits. Everything runs locally in your browser under the accounts you already use—no API key and no ModelAny server in between.',
      ],
      sections: [
        section('scenarios', 'Which “continue conversation” problem are you solving?', [
          'Searchers land here from four distinct situations—moving across providers, picking up a shared link, switching accounts, or resuming a saved thread. Here is the fastest working route for each:',
        ], null, false, {
          caption: 'Four ways to continue an AI conversation without losing context',
          head: ['Situation', 'Why native UI blocks you', 'Working 1-step route'],
          rows: [
            ['Hit a ChatGPT or Claude message limit mid-task', 'Account/model window is locked until reset', 'Click ModelAny → Continue in another AI → pick Claude, ChatGPT, Gemini or DeepSeek'],
            ['Continue a shared Claude chat (or shared ChatGPT link)', 'Public share pages are read-only snapshots with no input box in your account', 'Open the shared URL so turns render → Continue in another AI → pick Claude (or any AI) to fork into your own account'],
            ['Continue Claude chat in another account', 'Anthropic threads do not transfer directly between work and personal logins', 'Export or save to local memory in Account A, switch profile/account, and inject the saved thread into Account B'],
            ['Resume an old conversation weeks later', 'Thread is buried in sidebar history or deleted', 'Save important threads to ModelAny’s searchable local memory and bring them into any model on demand'],
          ],
        }),
        section('steps', 'How to continue your conversation in another AI (step by step)', [], [
          'Stay on the open AI conversation (or shared chat page) so the messages you need are rendered on screen',
          'Click the slim ModelAny tab on the right edge (or open the toolbar popup) and select Continue in another AI',
          'Choose the destination model—Claude, ChatGPT, Gemini, DeepSeek, Grok, Kimi, Qwen, Doubao or GLM',
          'Skim the pre-filled context block in the new tab, pin any early non-negotiable rule (output format, tech stack, word count) at the top of your prompt, and send “Continue from here:” with your next instruction',
        ], true),
        section('shared-claude', 'How to continue a shared Claude chat (or shared ChatGPT link)', [
          'If a teammate sends you a link and you search how to continue a shared Claude chat, you run into the same wall on both Claude and ChatGPT: shared links render a read-only transcript, and modern share pages often omit a native “fork into my chat” button depending on workspace settings.',
          'To continue that shared Claude chat under your own login, open the shared URL in Chrome or Edge so all turns are visible on the page, click ModelAny → Continue in another AI, and select Claude (to stay on Claude) or ChatGPT / DeepSeek (to get a second opinion). ModelAny extracts the visible speaker turns locally and pre-fills them into a fresh chat in your own account.',
        ]),
        section('another-account', 'How to continue a Claude chat in another account', [
          'Need to continue a Claude chat in another account—for example when your personal Pro window hits its 5-hour cap, or when moving a prototype from a personal account into a team Chrome profile? Because logins are session-bound within one browser profile, use one of two clean hand-offs:',
        ], [
          'Same browser profile, different AI provider: click Continue in another AI and send the Claude thread straight to ChatGPT, Gemini or DeepSeek in one click—zero account switching needed',
          'Different Claude account (Profile A → Profile B): click the ModelAny right-edge tab → Copy as Markdown (or export .md), switch to the Chrome/Edge profile signed into your second Claude account, paste the structured transcript, and add your next prompt at the bottom',
        ]),
        section('limits', 'What transfers—and what stays behind', [
          'Speaker labels and visible text turns (including code blocks and lists) transfer cleanly. Provider-specific state—Claude Artifacts versions, Projects knowledge files, custom GPT instructions, or hidden system prompts—cannot be read from the DOM. Re-attach any critical reference file once in the new tab.',
        ]),
      ],
      related: [
        link('/chatgpt-usage-limit-workaround/', 'How to bypass the ChatGPT message limit (3 safe ways)'),
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once'),
        link('/compare/chatgpt-vs-claude/', 'ChatGPT vs Claude: shared public benchmarks'),
        link('/compare/deepseek-vs-claude/', 'DeepSeek vs Claude: shared public benchmarks'),
        link('/ai-chat-memory/', 'Save threads to a searchable local memory library'),
        link('/copy-chatgpt-conversation/', 'Copy a conversation as clean Markdown'),
      ],
      faqs: [
        {
          q: 'How can I continue my conversation with AI when one model hits its limit?',
          a: 'Open the ModelAny tab on the right edge of the locked chat page, click Continue in another AI, and choose another official site you are signed into—such as Claude, Gemini, DeepSeek or ChatGPT. Recent turns are carried over automatically so you do not start from zero.',
        },
        {
          q: 'How do I continue a shared Claude chat in my own account?',
          a: 'Open the shared Claude link in Chrome or Edge so the full transcript renders on the page, then click ModelAny → Continue in another AI and choose Claude (or another model). ModelAny reads the visible turns into a context block and opens claude.ai under your own account ready for your next question.',
        },
        {
          q: 'Can I continue a Claude chat in another Claude account?',
          a: 'Yes. If the second Claude account lives in another browser profile, click the ModelAny right-edge tab → Copy as Markdown on the original chat, paste that clean transcript into a new chat in the second profile, and continue. If you just need uninterrupted work during a Claude cap, Continue in another AI moves the thread to ChatGPT, Gemini or DeepSeek in the same profile in one click.',
        },
        {
          q: 'Will the destination AI see my entire account history?',
          a: 'No. Only the visible turns from the single conversation page you clicked on (trimmed to recent turns on very long threads) are placed in the new composer—and nothing is sent until you review and submit.',
        },
        {
          q: 'Does continuing a chat work in both directions—ChatGPT to Claude and Claude to ChatGPT?',
          a: 'Yes. Continue in another AI works in any direction across all 11 supported AI websites, including ChatGPT, Claude, Gemini, DeepSeek, Grok and Kimi.',
        },
      ],
      ctaHeading: 'Continue your AI conversation without starting over',
      ctaBody: 'Install ModelAny free on Chrome or Edge and hand off live or shared threads across Claude, ChatGPT, Gemini and DeepSeek in one click.',
    },
    zh: {
      eyebrow: '跨模型续聊',
      leadHeading: '带着上下文继续你的 AI 对话，无需从头重讲背景',
      lead: [
        '不管是聊到一半触发消息上限、收到别人发来的只读分享链接，还是想在 Claude、ChatGPT、DeepSeek 之间换个模型听第二意见，最痛苦的都是把前二十轮背景和约束重新敲一遍。在当前对话页点开 ModelAny 的「换个模型继续」，扩展会把近期对话整理成结构化上下文块，直接填入目标官网的新对话里。',
        '超长对话会自动保留最近若干轮以适配网页版输入框长度。全程在你本机浏览器和自有官方账号下完成——无需 API Key，也没有中间服务器。',
      ],
      sections: [
        section('steps', '四步把当前对话无缝接到另一个 AI', [], [
          '停留在已有讨论的 AI 对话页（或已展开轮次的分享页）',
          '打开右侧 ModelAny 小标签或工具栏弹窗 → 点击「换个模型继续」',
          '选择接力的目标模型（如 Claude、DeepSeek、Kimi、Gemini、豆包或 ChatGPT）',
          '在新标签页扫一眼自动填好的上下文块，把最关键的硬约束（格式、字数、技术栈）补在最后一句指令里直接发送',
        ], true),
        section('shared-chat', '收到 Claude 或 ChatGPT 分享链接，怎么在自己账号里接着聊', [
          '公开分享链接默认是只读快照：你能看完整段问答，但页面上没有属于你账号的输入框。想接着往下问，只需在 Chrome / Edge 打开该分享页让全部轮次渲染出来，点击右侧 ModelAny 小标签 →「换个模型继续」，选 Claude（留在同模型继续深挖）或选 DeepSeek / Kimi / ChatGPT（交叉验证），即可把可见轮次一键搬进你自己的账号。',
        ]),
        section('another-account', 'Claude 换账号继续聊（工作号 / 个人号切换）怎么做', [
          '如果 Claude 某个账号到了 5 小时窗口上限，或者需要把个人号里的草稿挪到团队号浏览器配置里继续：同一浏览器下可直接点「换个模型继续」切去 ChatGPT、Gemini 或 DeepSeek 零等待接力；若必须换到另一个 Claude 账号，在原对话页点右侧 ModelAny →「复制为 Markdown」，切到登录了第二个账号的浏览器窗口粘贴即可保留完整角色与代码块结构。',
        ]),
        section('limits', '哪些会带过去，哪些不会', [
          '页面上可见的提问与回答顺序、列表和代码块都会保留；平台私有的项目知识库文件、Claude Artifacts 历史版本或自定义 GPT 隐藏指令无法从网页直接读取，换页后如有核心参考附件请重新挂一次。',
        ]),
      ],
      related: [
        link('/zh/chatgpt-usage-limit-workaround/', 'ChatGPT 达到次数限制怎么办（3 条可行路径）'),
        link('/zh/ask-multiple-ai-at-once/', '一次提问同时问多个 AI'),
        link('/zh/export-ai-chat/', '先导出原对话为 Markdown / PDF'),
        link('/zh/ai-memory/', '存入本地可检索记忆库'),
        link('/zh/how-to-use/', 'ModelAny 使用教程'),
      ],
      faqs: [
        {
          q: '换到另一个 AI 时，对方能看到我原账号里的其他聊天记录吗？',
          a: '完全看不到。扩展只提取你当前打开的这一页对话的近期轮次填入输入框，且在你手动点发送前不会发出任何内容。',
        },
        {
          q: '别人发给我的 Claude / ChatGPT 分享链接可以直接接着聊吗？',
          a: '可以。在浏览器打开分享链接等对话显示完整后，用 ModelAny「换个模型继续」选目标官网，就能在你自己的账号里接着这轮上下文往下问。',
        },
        {
          q: '支持从 Claude 转去 DeepSeek，或者从 DeepSeek 转回 ChatGPT 吗？',
          a: '支持。11 个支持的 AI 官方网站之间可以任意双向接力，仅受你在目标站点的登录状态和该站点自身额度约束。',
        },
      ],
      ctaHeading: '换模型，不丢上下文',
      ctaBody: '在 Chrome 或 Edge 免费安装 ModelAny，在任意支持的对话页一键带着上下文换 AI 继续聊。',
    },
  },

  'ai-chat-memory': {
    en: {
      eyebrow: 'Back up chats',
      leadHeading: 'Back up ChatGPT chats to a library that never leaves your browser',
      lead: [
        'A ChatGPT conversation only exists on chatgpt.com until you back it up somewhere. ModelAny gives you two local copies: save the chat into a searchable memory library in your browser (full-text search, tags, notes), or export it as a Markdown, Word or PDF file for a folder backup. Nothing is uploaded to a ModelAny server.',
        'The same save-and-back-up loop works on Claude, Gemini, DeepSeek, Grok, Kimi, Qwen, Doubao, GLM and other supported sites, so conversations scattered across several AI apps end up in one place.',
      ],
      sections: [
        section('save', 'Save a chat', [], [
          'Open the conversation on a supported AI site',
          'Use the ModelAny edge tab → Save to memory (or save from the comparison view after a multi-AI send)',
          'Optional: add tags or a short note so you can filter later',
        ], true),
        section('backup', 'Back up as a file', [
          'For a backup you control outside the browser, export the conversation to Markdown (best for Notion, Obsidian, Git repos), Word (shared docs) or PDF (fixed layout). Files are generated in your browser and saved wherever you keep local archives.',
        ]),
        section('reuse', 'Search and reuse', [
          'Open the Memory page from the popup. Search by keyword, filter by tag, open an entry, then bring it into the model you are about to use as context. You can delete individual entries or clear the library from that page; uninstalling the extension removes the data with it.',
        ]),
        section('privacy', 'Local by design', [
          'Memory is not synced to a ModelAny cloud. Device backups or sync products you configure yourself (for example browser profile sync) are outside ModelAny’s control—turn those off for the extension if you need a strict local-only setup.',
        ]),
      ],
      related: [
        link('/save-chatgpt-conversation/', 'Save a ChatGPT conversation'),
        link('/export-chatgpt-conversation/', 'Export a chat as PDF, Word or Markdown'),
        link('/continue-chat-in-another-ai/', 'Continue in another AI'),
        link('/how-to-use/', 'How to use ModelAny'),
        link('/privacy.html', 'Privacy policy'),
      ],
      faqs: [
        {
          q: 'How do I save a ChatGPT conversation?',
          a: 'Open the conversation on chatgpt.com, click the ModelAny tab on the right edge, and choose Save to memory (searchable library) or Markdown / Word / PDF (a file backup). Both copies stay on your machine.',
        },
        {
          q: 'Can I back up my whole chat history?',
          a: 'ModelAny saves the conversations you deliberately save, one chat at a time—unlike OpenAI’s account-level data export. Save important threads when you finish them; the library stays searchable on your device.',
        },
        {
          q: 'Is memory uploaded for “AI sync”?',
          a: 'No. ModelAny does not operate a sync server for memory. Data stays in local extension storage unless you export it yourself.',
        },
        {
          q: 'Does search work for Chinese?',
          a: 'Yes. Full-text search is intended for both Chinese and English content in saved entries.',
        },
      ],
      ctaHeading: 'Keep useful AI chats on your machine',
      ctaBody: 'Install ModelAny and save from the on-page toolbar or comparison view. Free and local-first.',
    },
    zh: {
      eyebrow: '本地记忆库',
      leadHeading: '可搜索的对话库，默认不离开你的浏览器',
      lead: [
        '把各支持站点上的对话存进 ModelAny 记忆库。条目保存在本机扩展存储中，支持中英文全文检索，可加标签与备注，并在之后把某条记忆作为上下文带入任意支持的模型。',
        '适合回答散落在 ChatGPT、DeepSeek、Kimi、豆包等各处、又希望先在本地集中查找、而不是默认粘贴到云端文档的场景。',
      ],
      sections: [
        section('save', '保存对话', [], [
          '在支持的 AI 网站打开对话',
          '通过右侧 ModelAny 小标签「存入记忆库」（多模型发送后也可在对比页保存）',
          '可选：添加标签或简短备注，便于日后筛选',
        ], true),
        section('backup', '导出为文件备份', [
          '若需要在浏览器之外留一份副本，可把当前对话导出为 Markdown（适合 Notion、Obsidian 与 Git 仓库）、Word（协作修改）或 PDF（固定版式）。文件在浏览器本地生成，存放到你习惯的本地归档位置即可。先存入记忆库、再按需导出文件，两层副本互不冲突。',
        ]),
        section('reuse', '检索与再次使用', [
          '从弹出窗打开记忆库页面，按关键词搜索或按标签筛选，打开条目后可带入即将使用的模型。可在该页删除单条或清空全部；卸载扩展会一并删除这些数据。',
        ]),
        section('privacy', '本地优先', [
          '记忆库不会同步到 ModelAny 云端。若你自行启用了浏览器配置同步等能力，其行为由浏览器决定——若要求严格仅本机，请勿对扩展开启此类同步。',
        ]),
      ],
      related: [
        link('/zh/how-to-use/', 'ModelAny 使用教程'),
        link('/zh/export-ai-chat/', '导出为本地文件'),
        link('/zh/continue-in-another-ai/', '换个 AI 继续聊'),
        link('/zh/privacy.html', '隐私政策'),
      ],
      faqs: [
        {
          q: '怎样保存 ChatGPT 对话？',
          a: '在 chatgpt.com 打开对话，点右侧 ModelAny 小标签，选择「存入记忆库」（可检索的库）或 Markdown / Word / PDF（文件备份）。两种副本都保存在你的设备上。',
        },
        {
          q: '记忆库会上传做「云同步」吗？',
          a: '不会。ModelAny 不为记忆库提供同步服务器。数据留在本地扩展存储中，除非你自行导出。',
        },
        {
          q: '可以备份吗？',
          a: '可使用产品内提供的导出/备份能力（如 Markdown 或 JSON 等形式，以扩展内实际选项为准），重要对话也可先导出为文件再清理数据。',
        },
        {
          q: '中文能搜到吗？',
          a: '可以。全文检索面向已保存条目中的中英文内容。',
        },
      ],
      ctaHeading: '把有用的 AI 对话留在本机',
      ctaBody: '安装 ModelAny，从页面工具条或对比页保存即可。免费，本地优先。',
    },
  },

  'compare-ai-models': {
    en: {
      eyebrow: 'Comparison workflow',
      leadHeading: 'Same task, same prompt, several official sites',
      lead: [
        'This page is a worksheet, not a completed 11-model test. Public rankings are useful context, not a verdict for your document, codebase or customer email. A fair check fixes the task and success criteria first, then sends one prompt to multiple web apps you already use.',
        'ModelAny opens ChatGPT, Claude, Gemini, DeepSeek and other supported sites in parallel, fills the same text, and collects answers for side-by-side review. Fill the blank table after you run it; you can also export a Markdown report or save the run to local memory.',
      ],
      sections: [
        section('workflow', 'Suggested workflow', [], [
          'Write the real task, inputs and what “good” means (accuracy, tone, length, constraints)',
          'In ModelAny, select two to four models that fit the job—not every model every time',
          'Send one prompt; avoid editing it per tab if you want a clean comparison',
          'Score answers against your criteria; note edits you still need and each site’s usage limits',
        ], true),
        section('fair', 'Keep the comparison fair', [
          'Do not treat answers from different prompts as comparable. Prefer models you can actually continue using (login, language, price). Public benchmark tables on this site show shared categories only—they do not crown an overall winner.',
        ]),
        section('test-sheet', 'Blank 11-model worksheet — fill in your own results', [
          'This table is empty on purpose. ModelAny has not pre-filled scores for these eleven sites. Copy the prompt, run it yourself, and record the version, date and account tier the site actually served you. Public leaderboards below are someone else’s tasks; this log is yours.',
          'The prompt is deliberately narrow. It asks for one verifiable check and one stated assumption, which are exactly the two things models bluff most often.',
        ], [
          'Copy the prompt verbatim; do not reword it per site, even to “help” a model',
          'Open the model picker in each site and record the exact version string it shows—that is the variable that invalidates most comparisons later',
          'Fill one row before opening the next answer',
          'Re-run on a second task type before you draw any conclusion',
        ], 1, {
          caption: 'Blank same-prompt worksheet — fill these cells after you run the prompt',
          prompt: 'In 150 words or fewer: why can a database index make some queries slower? Name one case where adding an index hurts, give me one check I can run to see the effect, and end with the single assumption your answer depends on.',
          head: ['Model / site', 'Version shown in the UI', 'Date tested', 'Account tier', 'Factual accuracy (1-5)', 'Instruction compliance (1-5)', 'Edit cost (1-5)', 'Time (s)', 'Notes: what it invented, hedged or skipped'],
          rows: [
            ['ChatGPT', '', '', '', '', '', '', '', ''],
            ['Claude', '', '', '', '', '', '', '', ''],
            ['Gemini', '', '', '', '', '', '', '', ''],
            ['DeepSeek', '', '', '', '', '', '', '', ''],
            ['Grok', '', '', '', '', '', '', '', ''],
            ['Kimi', '', '', '', '', '', '', '', ''],
            ['Qwen', '', '', '', '', '', '', '', ''],
            ['Doubao', '', '', '', '', '', '', '', ''],
            ['GLM (ChatGLM)', '', '', '', '', '', '', '', ''],
            ['Tencent Yuanbao', '', '', '', '', '', '', '', ''],
            ['Wenxiaoyan (ERNIE)', '', '', '', '', '', '', '', ''],
          ],
        }),
      ],
      related: [
        link('/ai-chat-comparison/', 'AI chat & model comparison hub'),
        link('/side-by-side-ai-comparison/', 'Side-by-side comparison pattern'),
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once'),
        link('/ai-browser-extension/', 'Browser extension overview'),
        link('/how-to-use/', 'Install and first send'),
        link('/benchmarks/', 'Benchmark snapshots'),
        link('/chatgpt-usage-limit-workaround/', 'How to bypass the ChatGPT message limit'),
      ],
      faqs: [
        {
          q: 'Is this an API router?',
          a: 'No. ModelAny drives the official websites in your browser. Billing and rate limits stay with each provider.',
        },
        {
          q: 'How many models can I send to?',
          a: 'Up to the models listed in the launcher (currently eleven sites). For serious evaluation, fewer models with a clear rubric usually beats selecting all of them.',
        },
      ],
      ctaHeading: 'Run a same-prompt comparison',
      ctaBody: 'Install ModelAny for Chrome or Edge, sign in to the sites you use, and send one prompt to several models.',
      includeEvidence: true,
    },
    zh: {
      eyebrow: '对比方法',
      leadHeading: '同一任务、同一提示词，打开多个官网',
      lead: [
        '本页是空白工作表，不是已经填好的 11 模型实测。公开竞技场榜单可以作参考，但不能直接当作业、代码或客户邮件的结论。较稳妥的做法是先固定任务与成功标准，再把同一提示词发给多个你已在用的网页版模型。',
        'ModelAny 会并行打开 ChatGPT、DeepSeek、Kimi、豆包等支持的站点，填入同一段文字，并收集回答供并排查看。请在实测后填写空白表格；也可导出 Markdown 报告，或将本轮结果存入本地记忆库。',
      ],
      sections: [
        section('workflow', '建议步骤', [], [
          '写清真实任务、输入材料，以及何为合格（事实、语气、篇幅、约束）',
          '在 ModelAny 中只勾选 2–4 个与任务匹配的模型，不必每次全选',
          '发送同一提示词；若要公平对比，避免在各标签页里改成不同版本',
          '按标准打分，记录仍需修改之处，并留意各站点的用量限制',
        ], true),
        section('fair', '如何比得公平', [
          '不同提示词下的回答不宜直接横向比较。优先选择你之后还能继续用的模型（登录、语言、费用）。本站公开评测表只展示模型共同出现的类别，并不产生「全面第一」的结论。',
        ]),
        section('test-sheet', '空白 11 模型工作表——请自行填写实测结果', [
          '这张表刻意留空。ModelAny 没有预填这 11 个站点的得分。请你自己复制提示词、实测后再记下站点当时给出的版本、日期与账号档位。下方公开评测是别人的任务；这张表是你的实测记录。',
          '下面这条提示词刻意写得窄：既要一条可核查的验证方法，也要模型自己说明结论依赖的假设——这两件事恰好是模型最常含糊过去的地方。',
        ], [
          '提示词原样复制，不要为任何一家网站改写——哪怕你是好意',
          '在站点里打开模型选择器，记下它显示的准确版本号——这是日后回看结论是否失效的关键变量',
          '每读一个模型就填一行，不要先看完再回头补',
          '换第二类任务再跑一轮，再下结论',
        ], 1, {
          caption: '空白同题工作表——请在实测后填写这些单元格',
          prompt: '请用不超过 150 字回答：为什么数据库索引有时反而会让查询变慢？举一个"加了索引之后变慢"的具体情形，给出一个我能亲手跑一遍的验证方法，最后用一句话说明你的回答依赖于哪个前提。',
          head: ['模型 / 站点', '界面显示的版本', '测试日期', '账号档位', '事实准确（1-5）', '指令遵循（1-5）', '修改成本（1-5）', '耗时（秒）', '备注：哪里编造、含糊或漏答'],
          rows: [
            ['ChatGPT', '', '', '', '', '', '', '', ''],
            ['Claude', '', '', '', '', '', '', '', ''],
            ['Gemini', '', '', '', '', '', '', '', ''],
            ['DeepSeek', '', '', '', '', '', '', '', ''],
            ['Grok', '', '', '', '', '', '', '', ''],
            ['Kimi', '', '', '', '', '', '', '', ''],
            ['通义千问', '', '', '', '', '', '', '', ''],
            ['豆包', '', '', '', '', '', '', '', ''],
            ['GLM 智谱清言', '', '', '', '', '', '', '', ''],
            ['腾讯元宝', '', '', '', '', '', '', '', ''],
            ['文小言（文心）', '', '', '', '', '', '', '', ''],
          ],
        }),
      ],
      related: [
        link('/zh/ai-browser-extension/', 'AI 浏览器插件说明'),
        link('/zh/how-to-use/', '安装与第一次发送'),
        link('/zh/benchmarks/', '公开评测数据'),
        link('/zh/compare/kimi-vs-chatgpt/', 'Kimi vs ChatGPT 评测摘录'),
        link('/zh/compare/doubao-vs-chatgpt/', '豆包 vs ChatGPT：哪个更好用'),
        link('/zh/free-ai-no-login/', '免登录的免费 AI 哪些真能用'),
      ],
      faqs: [
        {
          q: '这是 API 聚合路由吗？',
          a: '不是。ModelAny 在你的浏览器里操作各官方网站。计费与次数限制仍由各服务商决定。',
        },
        {
          q: '一次最多发给几个模型？',
          a: '不超过启动列表中的站点数量（目前为 11 个）。认真评估时，用清晰标准少选几个模型，通常比全选更有用。',
        },
      ],
      ctaHeading: '做一次同题对比',
      ctaBody: '在 Chrome 或 Edge 安装 ModelAny，登录常用官网，把同一提示词发给多个模型。',
      includeEvidence: true,
    },
  },

  'ai-browser-extension': {
    en: {
      eyebrow: 'Extension overview',
      leadHeading: 'A Chrome and Edge add-on for the AI sites you already use',
      lead: [
        'ModelAny installs from the Chrome Web Store or Microsoft Edge Add-ons. It is not a new chatbot. It sits on top of ChatGPT, Claude, Gemini, DeepSeek and other supported web apps so you can send one prompt to several of them, export chats, attach video transcripts, continue elsewhere and keep a local memory library.',
        'There is no ModelAny account, credit pack or API key. You use whatever free or paid plan you already have on each site. Drafts and history remain in the browser; prompts go only to the sites you select.',
      ],
      sections: [
        section('install', 'Install', [], [
          'Open the Chrome Web Store or Edge Add-ons page for ModelAny',
          'Add the extension, then pin it to the toolbar',
          'Sign in to the AI websites you rely on',
          'Press Ctrl+Shift+Y (⌘+Shift+Y on Mac) for the first send',
        ], true),
        section('abilities', 'What you can do once it is installed', [], [
          'Same-prompt comparison: type once, send to several official sites, and read the answers side by side',
          'Export and save: export any supported conversation to PDF, Word or Markdown, or keep it in the local memory library',
          'Video summaries: attach YouTube or Bilibili captions on the watch page, then ask for key points or a chapter timeline',
          'Continue elsewhere: when one site hits a limit or you want a second opinion, carry the conversation into another supported site',
        ]),
        section('compare', 'Extension, API client, or manual tabs?', [
          'The three paths differ in what they control. A browser extension drives the web UI under your existing logins. An API client calls each vendor’s API with its own key. Manual tabs are exactly what you do today—no install, no automation.',
          'Pick by constraint: if you already rely on the web UI features (projects, memory, attachment handling) and want to keep using the plan you pay for, the extension path matches that. If you need programmatic access, logging, or a single bill, an API route is the right tool and ModelAny is not trying to replace it.',
        ], [
          'Browser extension (ModelAny): uses the AI sites’ own web interfaces, no API key, no ModelAny account. Each site still enforces its own quotas and terms.',
          'API client or SDK: needs a key and billing per vendor, but gives you request-level control, reproducibility and server-side scheduling.',
          'Manual tabs: zero setup, but the prompt gets re-pasted and the comparison drifts as you retype.',
          'Standalone aggregator apps: convenient when you accept a third-party account and data path; check where prompts are stored before using one for sensitive work.',
        ]),
        section('fit', 'When an extension helps', [
          'Choose an extension when your work already happens in the browser and you refuse to re-paste the same brief across tabs. If you need server-side orchestration or a single vendor API bill, use that vendor’s API instead—ModelAny intentionally stays on the web UI path.',
        ]),
      ],
      related: [
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once'),
        link('/ai-chat-comparison/', 'AI chat & model comparison hub'),
        link('/chatgpt-usage-limit-workaround/', 'Bypass ChatGPT message limit'),
        link('/how-to-use/', 'Step-by-step setup'),
        link('/export-chatgpt-conversation/', 'Export ChatGPT and other chats'),
        link('/privacy.html', 'Privacy policy'),
      ],
      faqs: [
        {
          q: 'Is ModelAny free?',
          a: 'The extension is free. AI websites may still require their own paid plans for higher limits or models.',
        },
        {
          q: 'Does it work on Edge?',
          a: 'Yes. Install from Microsoft Edge Add-ons. Behavior matches the Chrome build for supported sites.',
        },
      ],
      ctaHeading: 'Add ModelAny to your browser',
      ctaBody: 'Available on the Chrome Web Store and Microsoft Edge Add-ons. Local-first; no ModelAny server in the prompt path.',
      includeEvidence: true,
    },
    zh: {
      eyebrow: '扩展说明',
      leadHeading: '装在 Chrome / Edge 上，服务你已在用的 AI 官网',
      lead: [
        'ModelAny 通过 Chrome 网上应用店或 Microsoft Edge 加载项安装。它不是又一个聊天机器人，而是叠加在 ChatGPT、DeepSeek、Kimi、豆包等网页版之上：同一提示词发给多个站点、导出对话、附上视频字幕、换模型继续，以及本地记忆库。',
        '没有 ModelAny 账号、积分包或 API Key。各站点免费或付费套餐仍按原样使用。草稿与历史留在浏览器；提示词只发往你勾选的官网。',
      ],
      sections: [
        section('install', '安装', [], [
          '打开 Chrome 网上应用店或 Edge 加载项中的 ModelAny 页面',
          '添加扩展，并固定到工具栏',
          '登录你常用的 AI 网站',
          '按 Ctrl+Shift+Y（Mac 为 ⌘+Shift+Y）完成第一次发送',
        ], true),
        section('abilities', '装好之后能做什么', [], [
          '同题对比：一次输入，发送到多个官网，并排阅读答案',
          '导出与保存：把任意支持的对话导出为 PDF / Word / Markdown，或存入本地记忆库',
          '视频总结：在 B 站或 YouTube 播放页附上字幕，发给你的模型总结要点与章节',
          '换个模型继续：达到限额或想要第二意见时，带着上下文转到另一个官网',
        ]),
        section('compare', '扩展、API 客户端，还是手动切标签页？', [
          '三条路径控制的东西不同。浏览器扩展驱动的是你已登录的网页版界面；API 客户端用各自的 Key 调用厂商接口；手动标签页就是今天的做法——不装任何东西，也没有自动化。',
          '按约束选：如果你依赖网页版的功能（项目、记忆、附件处理），又想继续用已付费的套餐，扩展路径与之匹配。若你需要程序化访问、日志或统一账单，应走 API 路径，ModelAny 并不打算替代它。',
        ], [
          '浏览器扩展（ModelAny）：使用各 AI 官网自己的网页界面，无需 API Key，也没有 ModelAny 账号。额度与条款仍由各站点执行。',
          'API 客户端或 SDK：需要 Key 与按厂商计费，但换来请求级控制、可复现与服务端调度。',
          '手动标签页：零配置，但要反复粘贴提示词，随着手动改写，对比条件会漂移。',
          '独立聚合应用：接受第三方账号与数据路径时很方便；用于敏感工作前，请先确认提示词存在哪里。',
        ]),
        section('fit', '什么时候适合用扩展', [
          '若工作已在浏览器里完成、又不想在多个标签页重复粘贴同一段需求，扩展很合适。若你需要服务端编排或统一的厂商 API 账单，应直接使用该厂商 API——ModelAny 有意停留在网页操作路径。',
        ]),
      ],
      related: [
        link('/zh/how-to-use/', '分步安装与使用'),
        link('/zh/compare-ai-models/', '同一提示词对比'),
        link('/zh/export-ai-chat/', '导出对话'),
        link('/zh/privacy.html', '隐私政策'),
      ],
      faqs: [
        {
          q: 'ModelAny 收费吗？',
          a: '扩展本身免费。各 AI 网站若提供付费套餐，额度与模型仍由该网站计费。',
        },
        {
          q: 'Edge 能用吗？',
          a: '能。从 Microsoft Edge 加载项安装即可，支持站点上的行为与 Chrome 版一致。',
        },
      ],
      ctaHeading: '把 ModelAny 加到浏览器',
      ctaBody: '可在 Chrome 网上应用店与 Microsoft Edge 加载项获取。本地优先；提示词路径上没有 ModelAny 服务器。',
      includeEvidence: true,
    },
  },

  'side-by-side-ai-comparison': {
    en: {
      eyebrow: 'Comparison pattern',
      leadHeading: 'Compare AI answers side by side against one brief',
      lead: [
        'Comparing AI answers side by side means one task definition, one frozen prompt, and several answers read together against the same criteria—not screenshots from unrelated chats. ModelAny’s comparison view is built for that loop: send once, collect every answer, skim agreements and gaps, then export or save.',
        'The comparison is only as good as the criteria you read with. Most real decisions come down to four questions: is it factually right, is it complete, how much editing does it need, and can you verify the claims it makes.',
      ],
      sections: [
        section('criteria', 'What to judge, in order', [], [
          'Facts first: can every claim, number and citation be checked against a source you trust?',
          'Completeness: does it cover the constraints you actually stated (length, tone, framework, region)?',
          'Edit cost: count the minutes from raw answer to usable result—that number decides the workflow',
          'Failure style: which answer fails safely (says “I don’t know”, flags risk) versus fails confidently?',
        ], true),
        section('practice', 'Practice checklist', [], [
          'Freeze the prompt before the first send—no per-tab edits if you want a clean read',
          'Limit the set to models you might actually adopt',
          'Score with a short rubric (facts, structure, risks, edit cost) instead of a gut verdict',
          'Record which answer you used and why, so the next run is faster',
        ], true),
        section('report', 'Turn the run into a record', [
          'After a send, export the comparison as a Markdown report or save it to local memory. A dated record of prompt, models and scores turns a one-off check into evidence you can re-run when a new model version ships.',
        ]),
        section('compare-answers', '“Compare AI answers”: what actually gets compared', [
          'People search for “compare ai answers”, “compare answers” and “compare ai answers side by side” meaning the same thing: put the responses to one question next to each other and judge them. Three things have to line up or the comparison measures nothing—one prompt, one set of criteria, and answers read at the same time rather than in sequence.',
          'What you get from a side-by-side read that a single chat cannot give you: you notice when one model invents a number the others do not, when one hedges where another commits, and when three answers agree because the task was easy rather than because any of them is right. The disagreements are the useful part.',
        ], [
          'Same prompt everywhere — retyping per tab introduces drift that looks like a quality difference but is your own wording changing',
          'One criteria list written before you read — otherwise the answer you read first becomes the standard',
          'More than one task type before deciding — a single prompt is a data point, not a pattern',
          'A dated record — model versions change under you, and so does any conclusion you drew last month',
        ]),
      ],
      related: [
        link('/ai-chat-comparison/', 'AI chat & model comparison hub'),
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once'),
        link('/chatgpt-vs-claude-vs-gemini-same-prompt/', 'ChatGPT vs Claude vs Gemini on the same prompt'),
        link('/how-to-use/', 'How to use ModelAny'),
        link('/compare/chatgpt-vs-gemini/', 'ChatGPT vs Gemini benchmarks'),
      ],
      faqs: [
        {
          q: 'Why not paste into each tab manually?',
          a: 'You can, but small edits creep in and timing differs. A single send reduces accidental prompt drift and puts every answer in one place.',
        },
        {
          q: 'How many answers should I compare at once?',
          a: 'Two to four. With more columns, attention per answer drops and the rubric stops being applied honestly.',
        },
      ],
      ctaHeading: 'Compare answers in one pass',
      ctaBody: 'Install ModelAny, send one prompt to several official AI sites, and review them side by side.',
      includeEvidence: true,
    },
    zh: {
      eyebrow: '对比方式',
      leadHeading: '对照同一份需求，并排比较多份回答',
      lead: [
        '并排对比指：先固定任务与提示词，再把多份回答放在一起、按同一套标准阅读——而不是把互不相关的截图拼在一起。ModelAny 的对比页服务这条路径：一次发送、汇总回答、查看一致与分歧，再导出或存档。',
        '对比的价值取决于你用什么标准去读。多数真实决策归结为四个问题：事实对不对、覆盖全不全、还要改多久、结论可不可验证。',
      ],
      sections: [
        section('criteria', '按什么顺序判断', [], [
          '先看事实：每条结论、数字与引用能否在你信任的来源里核对？',
          '再看覆盖：是否满足你真实提出的约束（篇幅、语气、框架、地区）？',
          '再看修改成本：从原始回答到可用结果要花多少分钟——这个数字决定工作流',
          '再看失败方式：哪份回答失败得“安全”（会承认不知道、会提示风险），哪份失败得很自信？',
        ], true),
        section('practice', '操作清单', [], [
          '第一次发送前锁定提示词，各标签页不做微调',
          '只选你之后真可能采用的模型',
          '用简短标准打分（事实、结构、风险、修改成本），不凭感觉',
          '记下采用了哪份回答及原因，方便下次更快决策',
        ], true),
        section('report', '把对比变成记录', [
          '发送结束后，把对比结果导出为 Markdown 报告，或存入本地记忆库。带日期的记录（提示词、模型、评分）让一次性检查变成可复验的证据——新版本发布时可以重跑一遍。',
        ]),
      ],
      related: [
        link('/zh/compare-ai-models/', '同一提示词工作流'),
        link('/zh/how-to-use/', 'ModelAny 使用教程'),
        link('/zh/benchmarks/', '公开评测汇总'),
      ],
      faqs: [
        {
          q: '为什么不手动往每个标签页粘贴？',
          a: '可以，但容易出现细微改写与时间差。一次发送能减少提示词被无意改掉的情况，并让所有回答集中在一处。',
        },
        {
          q: '一次对比几份回答合适？',
          a: '两到四份。列数越多，每份回答分到的注意力越少，评分标准就越难如实执行。',
        },
      ],
      ctaHeading: '一次看完多份回答',
      ctaBody: '安装 ModelAny，把同一提示词发给多个 AI 官网，并在对比页并排审阅。',
      includeEvidence: true,
    },
  },

  'chatgpt-vs-claude-vs-gemini-same-prompt': {
    en: {
      eyebrow: 'Three-way comparison',
      leadHeading: 'One prompt, three official sites, three answers',
      lead: [
        'Pairwise scores cannot tell you what matters for your task: whether ChatGPT, Claude or Gemini writes the answer you would actually ship. The honest test is the same prompt into all three official sites, then reading the three answers side by side against your own criteria.',
        'ModelAny sends that one prompt to chatgpt.com, claude.ai and gemini.google.com in parallel—your own accounts, no API key—and collects the three answers in one comparison view.',
      ],
      sections: [
        section('method', 'The five-minute method', [], [
          'Pick one real task from this week’s work—something you can judge, not a trivia question',
          'Write the prompt once with its constraints (length, format, audience) and freeze it',
          'Send it to ChatGPT, Claude and Gemini in one ModelAny send',
          'Score the three answers on the rubric below while they are fresh',
          'Note which answer you used and what you edited—that note is the real verdict',
        ], true),
        section('pack', 'A reusable prompt pack', [
          'One prompt per capability you are actually choosing between. Copy them, replace the bracketed part, and keep the wording identical across the three sites.',
        ], [
          'Reasoning: “Here is our situation: [describe]. List the three decisions we must make first, and for each, what evidence would change your recommendation.”',
          'Writing: “Rewrite this paragraph for a skeptical [audience]: [paste]. Keep it under 120 words and do not invent facts.”',
          'Coding: “This test fails: [paste test + error]. Name the most likely cause, then the smallest fix, then what you would check next.”',
          'Summarizing: “Summarize the attached transcript into at most 8 bullet points with timestamps, then flag any claim you could not verify.”',
          'Refactoring: “Refactor this function for readability only—no behavior change: [paste]. List every assumption you made.”',
        ]),
        section('rubric', 'Score the three answers on this rubric', [], [
          'Verifiability: are claims checkable, and does the model flag what it could not check?',
          'Constraint-keeping: did it respect length, format and audience without being reminded?',
          'Edit distance: minutes from raw answer to usable result',
          'Risk handling: does it surface trade-offs and failure modes, or only the happy path?',
        ], true),
        section('benchmarks', 'Where public benchmarks fit', [
          'Public benchmark tables (the shared ones are rendered below) are useful context for capability ranges—SWE-bench Verified for real-issue code fixing, Arena preference votes for chat quality. They do not test your prompt. Use them to sanity-check what you saw; use your run to decide.',
        ]),
      ],
      related: [
        link('/side-by-side-ai-comparison/', 'How to compare answers side by side'),
        link('/ai-chat-comparison/', 'AI chat & model comparison hub'),
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once'),
        link('/compare/chatgpt-vs-claude/', 'ChatGPT vs Claude benchmarks'),
        link('/compare/chatgpt-vs-gemini/', 'ChatGPT vs Gemini benchmarks'),
        link('/compare/claude-vs-gemini/', 'Claude vs Gemini benchmarks'),
      ],
      faqs: [
        {
          q: 'Why the same prompt instead of reading benchmark tables?',
          a: 'Benchmarks measure tasks you do not have, on versions chosen by the tester. A same-prompt run measures your task on today’s live versions—the thing you are actually deciding about.',
        },
        {
          q: 'Can I include DeepSeek, Grok or Chinese models in the same send?',
          a: 'Yes. The launcher supports up to eleven sites; three-way is just the common case. Chinese models such as DeepSeek, Kimi and GLM join the same comparison with the same prompt.',
        },
        {
          q: 'Do free accounts work for this?',
          a: 'Yes. Each site runs under the plan you already have there; free quotas apply. ModelAny itself is free and needs no API key.',
        },
      ],
      ctaHeading: 'Run the same prompt on all three',
      ctaBody: 'Install ModelAny for Chrome or Edge, sign in to ChatGPT, Claude and Gemini, and send one prompt to all three at once.',
      includeEvidence: true,
    },
    zh: {
      eyebrow: '三方对比',
      leadHeading: '同一个提示词，三个官网，三份回答',
      lead: [
        '两两对比的分数无法回答真正的问题：同一条任务，ChatGPT、Claude、Gemini 谁写的答案你真的愿意用。诚实的测法是把同一提示词发给三个官网，再按你自己的标准并排阅读三份回答。',
        'ModelAny 把这一条提示词并行发到 chatgpt.com、claude.ai 和 gemini.google.com——用你自己的账号，无需 API Key——并把三份回答收进同一个对比页。',
      ],
      sections: [
        section('method', '五分钟做法', [], [
          '从本周工作里挑一个真实任务——你能判断好坏的那种，不是冷知识问答',
          '把提示词连同约束（篇幅、格式、受众）写一遍并锁定',
          '在 ModelAny 里一次发送给 ChatGPT、Claude 和 Gemini',
          '趁新鲜按下面的评分表给三份回答打分',
          '记下你实际采用了哪份、改了什么——这条记录才是真正的结论',
        ], true),
        section('rubric', '评分表', [], [
          '可验证性：结论能否核对？模型是否标注了自己无法核实的内容？',
          '守约束：篇幅、格式、受众是否第一次就遵守？',
          '修改距离：从原始回答到可用结果需要多少分钟',
          '风险处理：是否主动给出取舍与失败情形，还是只报喜？',
        ], true),
        section('benchmarks', '公开评测的用法', [
          '下方渲染的公开评测（三方共有的类别）可以说明能力区间，但不能代替你的提示词。用它们校验你的观察，用你自己的运行做决定。',
        ]),
      ],
      related: [
        link('/side-by-side-ai-comparison/', '如何并排比较回答'),
        link('/compare/chatgpt-vs-claude/', 'ChatGPT vs Claude 公开评测'),
        link('/compare/chatgpt-vs-gemini/', 'ChatGPT vs Gemini 公开评测'),
        link('/compare/claude-vs-gemini/', 'Claude vs Gemini 公开评测'),
      ],
      faqs: [
        {
          q: '为什么要用同一提示词，而不只看榜单？',
          a: '榜单测的是别人的任务与所选版本；同题运行测的是你的任务在今天的线上版本上的表现——这才是你真正要决定的事。',
        },
        {
          q: '免费账号能用吗？',
          a: '可以。各站点按你已有的套餐运行，免费额度照常适用。ModelAny 本身免费且不需要 API Key。',
        },
      ],
      ctaHeading: '把同一条提示词发给三家',
      ctaBody: '在 Chrome 或 Edge 安装 ModelAny，登录 ChatGPT、Claude 与 Gemini，一次发送、并排对比。',
      includeEvidence: true,
    },
  },

  'chatgpt-usage-limit-workaround': {
    en: {
      eyebrow: 'ChatGPT limit bypass guide',
      leadHeading: 'How to bypass the ChatGPT message limit: 3 ways that actually work',
      lead: [
        'If you are searching for how to bypass ChatGPT message limit, looking for a working ChatGPT limit bypass, or trying to bypass ChatGPT limit mid-project without losing twenty turns of work, start with one honest fact: OpenAI enforces message caps on their servers per account, model and rolling window, so no script, cookie wipe or VPN trick raises that server counter.',
        'What actually works as a practical ChatGPT limit bypass is routing around the locked model window immediately. Below are the three executable paths—waiting out the rolling reset, switching models inside ChatGPT, and asking multiple AIs in parallel (or handing the live thread off to Claude, Gemini or DeepSeek via ModelAny)—with an explicit statement of what each route can and cannot do.',
      ],
      sections: [
        section('three-ways', 'At a glance: the 3 working ways to bypass a ChatGPT limit', [
          'Compare the three safe routes before spending more quota or starting your conversation over from scratch:',
        ], null, false, {
          caption: 'Three executable routes when you hit a ChatGPT message or usage limit',
          head: ['Route', 'Time to resume', 'What it can do', 'What it cannot do'],
          rows: [
            ['1. Rolling-window reset & prompt batching', 'Wait until timestamp shown in banner (typically 3–5 hrs)', 'Restores your exact flagship ChatGPT model and custom GPT / Project state at $0', 'Cannot let you send urgent messages right now while the timer is active'],
            ['2. Switch models inside ChatGPT', 'Immediate (0 sec)', 'Lets you keep typing in the same ChatGPT thread on a lighter/faster model tier', 'Cannot unlock the capped flagship/reasoning model or bypass file-upload cooldowns'],
            ['3. Ask multiple AIs in parallel / Continue in another AI', 'Immediate (one click via ModelAny)', 'Carries your current ChatGPT context into Claude, Gemini, DeepSeek or Kimi—or splits prompts across 11 AIs so one cap never stalls you', 'Cannot execute OpenAI-only custom GPT actions or alter OpenAI’s server-side quota'],
          ],
        }),
        section('route-1', 'Path 1: Time the rolling reset (and stop burning turns early)', [
          'ChatGPT caps run on a rolling window starting from your first message in that burst—not a midnight clock reset. Read the exact unlock timestamp printed in the limit banner, batch your follow-up edits into one structured prompt instead of five one-line nudges, and start a fresh chat whenever you change topics.',
          'What it can do: Restore full access to the exact flagship or reasoning model inside your existing ChatGPT thread without changing tools or paying extra. What it cannot do: Give you an immediate reply before the rolling window expires, or recover turns wasted on short “fix typo” follow-ups.',
        ]),
        section('route-2', 'Path 2: Switch models inside ChatGPT', [
          'When one model tier (such as a heavy reasoning model or flagship GPT tier) hits its cap, open the model picker at the top of ChatGPT—or click the fallback option in the limit notice—to drop down to a lighter, faster model for drafting, formatting and routine edits.',
          'What it can do: Keep your work moving immediately inside the same ChatGPT conversation history and workspace. What it cannot do: Match top-tier multi-step reasoning on hard code/math bugs, or lift account-wide image/file upload cooldowns once those separate buckets are empty.',
        ]),
        section('route-3', 'Path 3: Ask multiple AIs in parallel—or continue the chat in Claude, Gemini or DeepSeek', [
          'The fastest real-world way to bypass a ChatGPT limit mid-deadline is to stop relying on a single provider’s quota. With the free ModelAny browser extension installed on Chrome or Edge, you have two immediate moves: click Continue in another AI on the locked ChatGPT page to pack the visible turns into Claude, Gemini, DeepSeek or Kimi and keep working without re-explaining; or use Ask Multiple AI at Once to send one prompt to several official AI accounts in parallel so a single cap never blocks delivery.',
          'What it can do: Let you finish the exact task in seconds on frontier models (Claude, Gemini, DeepSeek, Kimi) with your conversation context carried over automatically under your own free or paid accounts. What it cannot do: Reset OpenAI’s server counter, migrate proprietary Custom GPT backend actions, or bypass any provider’s terms of service.',
        ]),
        section('avoid', 'Why “hack” ChatGPT limit bypass tricks fail (and risk your account)', [
          'Most viral “bypass ChatGPT usage limit” tricks—clearing browser cache, incognito tabs, VPN IP rotation, shared session cookies, or scripted human-pace bots—either drop you onto an even stricter logged-out guest tier or violate OpenAI’s Terms of Use. Because quota tracking is tied to your authenticated account ID on OpenAI’s backend, client-side tricks never add messages to your plan.',
        ]),
      ],
      related: [
        link('/continue-chat-in-another-ai/', 'Continue my conversation with AI (keep context)'),
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once from one prompt box'),
        link('/ai-chat-comparison/', 'AI chat & model comparison: 11-model benchmark hub'),
        link('/alternatives/free-chatgpt/', 'Free ChatGPT tier vs free alternatives'),
        link('/export-chatgpt-conversation-to-pdf/', 'Export the ChatGPT conversation to PDF before switching'),
        link('/ai-chat-memory/', 'Save the thread to a searchable local memory library'),
      ],
      faqs: [
        {
          q: 'How do I bypass the ChatGPT message limit right now?',
          a: 'You cannot erase OpenAI’s server-side cap, but you can bypass the bottleneck immediately in two safe ways: switch to a lighter model in the ChatGPT model picker for routine turns, or click ModelAny → Continue in another AI on the page to carry your conversation context straight into Claude, Gemini or DeepSeek and finish the task there.',
        },
        {
          q: 'Does clearing cookies, incognito mode or a VPN bypass the ChatGPT limit?',
          a: 'No. Usage caps are tracked on OpenAI’s servers per account and rolling time window, not in browser cookies or IP addresses. Logging out into incognito actually gives you a smaller guest model with tighter caps and no saved history.',
        },
        {
          q: 'When does the ChatGPT usage limit reset?',
          a: 'ChatGPT message caps refresh on a rolling window (commonly every 3 to 5 hours for flagship tiers, or weekly for certain deep-reasoning tiers) rather than at midnight. The exact unlock time for your account is shown inside the limit banner.',
        },
        {
          q: 'Does ModelAny hack or violate ChatGPT’s usage limits?',
          a: 'Never. ModelAny does not tamper with quotas, captchas or rate limits on any site. It helps you continue your conversation in other official AI accounts you already use—or ask multiple AIs in parallel—using normal browser actions you trigger yourself.',
        },
        {
          q: 'How do I stop hitting the ChatGPT limit so fast?',
          a: 'Combine edits and constraints into one clear prompt instead of sending rapid one-line follow-ups, use fast models for rough drafting, start a new chat when switching topics, and split comparison tasks across multiple AIs at once so ChatGPT only handles the steps it does best.',
        },
      ],
      ctaHeading: 'Hit a ChatGPT cap? Keep going in Claude or DeepSeek in one click',
      ctaBody: 'Install ModelAny free on Chrome or Edge to carry context into another AI or ask up to 11 models at once—local-first, no API key.',
    },
    zh: {
      eyebrow: '用量上限应对指南',
      leadHeading: 'ChatGPT 达到消息/次数限制怎么办？3 条实测可行的接续路径',
      lead: [
        '当页面弹出 ChatGPT 用量上限（usage limit / message cap）提示时，很多人第一反应是搜「怎么绕过 ChatGPT 次数限制」。先把客观事实说透：OpenAI 的额度按账号 ID、模型档位和滚动时间窗在服务端记账，清缓存、开无痕窗口或换节点都不会把服务端计数器清零。',
        '真正能让手头工作立刻继续推进的，是绕开当前被锁死的单一模型窗口。下面给出三条立刻可执行的路径——等滚动窗口重置、站内切换轻量模型、以及多模型并行提问/带上下文换 AI 接力——并逐条写清「能做什么、不能做什么」。',
      ],
      sections: [
        section('three-ways', '三条可行路径速查对比', [
          '先看清每条路径的恢复速度与能力边界，按任务紧急程度选：',
        ], null, false, {
          caption: '遇到 ChatGPT 次数限制时的三条正规路径对比',
          head: ['路径', '恢复耗时', '能做什么', '不能做什么'],
          rows: [
            ['1. 等待滚动重置 + 合并追问', '按横幅提示等待（常见 3–5 小时）', '零成本恢复原对话里的旗舰/推理模型与项目上下文', '倒计时结束前无法发出急件消息'],
            ['2. 在 ChatGPT 站内切换轻量模型', '立即（0 秒）', '留在当前对话线程里继续改写、润色、整理格式', '无法解锁已触顶的重推理模型，也解不开文件/图片上传冷却'],
            ['3. 多模型并行提问 / 带上下文换 AI 继续', '立即（ModelAny 一键接力）', '把当前对话上下文一键带去 Claude、Gemini、DeepSeek、Kimi 接着做，或一问多答分摊额度', '不能运行 OpenAI 专属自定义 GPT 动作，也不修改 OpenAI 服务端配额'],
          ],
        }),
        section('route-1', '路径一：卡准滚动重置时间（并减少无效追问消耗）', [
          'ChatGPT 的消息上限按滚动时间窗刷新（从该窗口第一条消息算起），而不是每天零点统一清零。记下提示条里显示的解锁时间，后续把零散的「改短一点」「换个语气」合并成一条完整指令再发，换话题时直接新开对话。',
          '能做什么：不换工具、不额外花钱，在倒计时结束后原封不动回到同一条旗舰模型对话。不能做什么：无法在锁定期内立刻拿到回复，也追不回此前因碎句追问浪费掉的轮次。',
        ]),
        section('route-2', '路径二：在 ChatGPT 站内切换到轻量/快速模型', [
          '通常是旗舰模型或深度推理模型先触顶，而轻量模型的剩余额度往往宽裕得多。点顶部模型选择器（或限额提示里的切换入口），把初稿润色、翻译、提取表格等子任务切给轻量模型，把珍贵的旗舰额度留给核心架构或排错步骤。',
          '能做什么：零等待留在同一个 ChatGPT 窗口和历史记录里把常规任务收尾。不能做什么：在复杂多步推理或疑难 Bug 上难以完全替代顶配推理模型，且无法绕过独立计数的附件上传上限。',
        ]),
        section('route-3', '路径三：多模型并行提问，或带上下文一键换到 Claude / DeepSeek 继续', [
          '赶截止时间最稳的做法，是不把所有鸡蛋放在单一账号配额里。安装免费的 Chrome / Edge 扩展 ModelAny 后有两种用法：一是在触顶的 ChatGPT 页面点右侧「换个模型继续」，把可见对话轮次自动打包带进 Claude、Gemini、DeepSeek 或 Kimi 接着聊，不用重头解释背景；二是平时就用「同时问多个 AI」把问题并行发给多家官网，一家限流完全不耽误看其他家的结果。',
          '能做什么：几秒内带着前文上下文在 Claude、DeepSeek、Kimi 等第一梯队模型上无缝做完当前任务，复用你已有的各家免费或会员账号。不能做什么：不会破解或篡改 OpenAI 的服务端限额，也不会迁移自定义 GPT 的私有后台接口。',
        ]),
        section('avoid', '为什么网上流传的「破解限额偏方」没用且伤号', [
          '清理 Cookie、开无痕模式、频繁切 IP 或用脚本模拟请求，要么直接退化成模型更弱且不存记录的未登录访客模式，要么触发平台风控导致封号。额度绑定在服务端账号上，正规分流与跨模型接力才是长期可持续的工作流。',
        ]),
      ],
      related: [
        link('/zh/continue-in-another-ai/', '带着上下文换个 AI 继续聊'),
        link('/zh/ask-multiple-ai-at-once/', '一次提问同时问多个 AI'),
        link('/zh/export-chatgpt-conversation-to-pdf/', '切换前先把 ChatGPT 对话导出为 PDF'),
        link('/zh/free-ai-no-login/', '免登录免费 AI 网站实测'),
        link('/zh/ai-memory/', '把重要对话存入本地记忆库'),
      ],
      faqs: [
        {
          q: '清浏览器缓存或开无痕窗口能解除 ChatGPT 次数限制吗？',
          a: '不能。限额按账号在 OpenAI 服务器端统计；退出登录开无痕只会变成访客状态，不仅模型档位更低、上下文更短，聊完关掉窗口记录也没了。',
        },
        {
          q: 'ChatGPT 用量上限多久恢复？',
          a: '按滚动时间窗恢复（常见旗舰档为 3–5 小时滚动窗口，部分深度推理模型按周计），具体可继续提问的时刻会直接写在输入框上方的提示横幅里。',
        },
        {
          q: 'ModelAny 会破解限制导致封号吗？',
          a: '绝不会。ModelAny 不破解任何网站的配额、验证码或安全机制；它只是在你点击时帮你把当前页面可见的对话整理好、带去你已登录的另一个官方 AI 网站继续工作。',
        },
      ],
      ctaHeading: 'ChatGPT 到上限？一键带上下文去 DeepSeek 或 Claude 接着聊',
      ctaBody: '在 Chrome 或 Edge 免费安装 ModelAny，支持跨 11 个 AI 官网无缝接力与一问多答，本地优先、无需 API Key。',
    },
  },

  'chatgpt-exporter': {
    en: {
      eyebrow: 'Exporter guide',
      leadHeading: 'A ChatGPT exporter is only good if it still works next month',
      lead: [
        '“ChatGPT exporter” covers two very different things: tools that read a live conversation on the page you are looking at, and tools that request a bulk archive through OpenAI’s account settings. They fail in different ways, and most buying advice blurs the two.',
        'This page sets out what to check before you install anything—what gets captured, where the file is built, which formats come out, and whether the tool reaches the other AI sites you use. Then it shows the on-page route with ModelAny, which reads the conversation you already have open and builds the file in your browser.',
      ],
      sections: [
        section('two-kinds', 'Two kinds of exporter, two failure modes', [
          'Knowing which category a tool belongs to predicts almost everything else about it—its speed, its privacy profile, and how it breaks.',
        ], [
          'On-page exporters read the rendered conversation and write a file. They are immediate and work on the chat you are looking at, but they depend on the site’s current HTML—when ChatGPT changes its layout, an unmaintained exporter stops capturing turns until it is updated.',
          'Account-data exporters ask the provider for everything at once. They survive layout changes because they use a documented data path, but they are slow (often a queue), they arrive as raw data rather than a formatted document, and they cover only the provider you requested.',
          'A third, weaker category is the screenshot or print route: it always works and always looks wrong—page chrome, split tables, and no selectable structure.',
        ]),
        section('checklist', 'What to check before you install one', [], [
          'What it captures: the whole thread, or only the turns currently rendered? Scroll to the top of a long chat before trusting an exporter.',
          'Where the file is built: in your browser (nothing leaves the machine) or on the vendor’s server (your conversation is uploaded).',
          'Formats: PDF and Word for sharing and archiving, Markdown for Notion/Obsidian/Git. A tool that only offers one format will not cover a whole workflow.',
          'Speaker labels and code blocks: without them a transcript is not reusable, and code that lost its monospace formatting is worse than a screenshot.',
          'Maintenance signal: when was it last updated, and does it publish a changelog? ChatGPT ships UI changes regularly.',
          'Reach: if you also use Claude, Gemini or DeepSeek, check whether the same tool covers them or whether you need a second extension.',
        ]),
        section('modelany', 'The on-page route with ModelAny', [
          'ModelAny adds a slim tab to the right edge of every supported AI site. Open the conversation, click the tab, and choose PDF, Word, Markdown or Copy. The file is generated in your browser and saved straight to your downloads folder—there is no ModelAny server in the path.',
          'Because it reads the page you are on, it works the same way on ChatGPT, Claude, Gemini, DeepSeek, Kimi, Doubao, Qwen, GLM, Tencent Yuanbao and Wenxiaoyan. One tool, one workflow, every site in your rotation.',
        ], [
          'Open the conversation and scroll to the top so the full thread has rendered',
          'Click the ModelAny tab on the right edge of the page',
          'Pick PDF, Word or Markdown—or Copy as Markdown for a straight paste',
          'The file downloads locally; nothing is uploaded',
        ], true),
        section('limits', 'What no on-page exporter can do', [
          'An on-page exporter can only read what the page exposes. Images and file attachments may be omitted or replaced with a placeholder. Very long threads may need two passes. And because it renders the live page, a conversation you deleted from your account is not recoverable this way.',
          'For the complete history of every chat in one request, use OpenAI’s own data export (Settings → Data controls → Export data). It is slower and arrives as data files, but it is the only route that covers everything at once.',
        ]),
        section('privacy', 'Privacy: where the file is made matters', [
          'A browser-generated file never sends your conversation anywhere new—it moves from the page to your disk. A server-side exporter uploads the thread to a third party you did not originally share it with. If the conversation contains client material, credentials or personal data, that difference is the whole decision.',
        ]),
      ],
      related: [
        link('/export-chatgpt-conversation/', 'All ways to export a ChatGPT conversation'),
        link('/export-chatgpt-conversation-to-pdf/', 'Export a conversation to PDF'),
        link('/export-chatgpt-conversation-to-markdown/', 'Export a conversation to Markdown'),
        link('/ai-exporter/', 'One exporter for every AI site'),
      ],
      faqs: [
        {
          q: 'Is a ChatGPT exporter the same as ChatGPT’s official data export?',
          a: 'No. An on-page exporter reads the conversation you have open and produces a formatted file immediately. OpenAI’s Export data (Settings → Data controls) emails you a ZIP of your whole history, arrives as raw data rather than a formatted document, and can take time to process.',
        },
        {
          q: 'Why does an exporter sometimes miss part of a long conversation?',
          a: 'Most on-page exporters read the turns that have rendered in the page. In a long thread that has not been scrolled to the top, older turns may not exist in the DOM yet. Scroll through the whole conversation before exporting.',
        },
        {
          q: 'Does ModelAny upload my conversations to export them?',
          a: 'No. The file is generated in your browser from the page you are viewing and saved to your downloads folder. Nothing is sent to a ModelAny server—ModelAny has no server that receives conversation content.',
        },
        {
          q: 'Can one exporter handle Claude, Gemini and DeepSeek too?',
          a: 'Some can. ModelAny uses the same right-edge toolbar across every supported AI site, so the steps do not change when you switch providers.',
        },
      ],
      ctaHeading: 'Export the conversation you already have open',
      ctaBody: 'Install ModelAny, open any supported AI conversation, and pick a format from the right-edge tab. Free, local-first, no API key.',
    },
  },

  'gemini-exporter': {
    en: {
      eyebrow: 'Gemini export',
      leadHeading: 'Saving a Gemini conversation as a file you can keep',
      lead: [
        'Gemini has no per-conversation download button. “Save to Drive” keeps a Docs copy inside Google’s ecosystem; sharing a link keeps it online; and Google Takeout exports everything at once as data. None of those gives you a formatted PDF or Markdown file for the thread on your screen.',
        'ModelAny adds that missing button. Open the Gemini conversation, click the tab on the right edge of the page, and choose PDF, Word or Markdown. The file is built in your browser and saved locally.',
      ],
      sections: [
        section('routes', 'The routes that exist, and what each one gives you', [], [
          'ModelAny right-edge tab — PDF, Word or Markdown from the open conversation; generated locally in your browser; works on ChatGPT, Claude and DeepSeek with the same steps.',
          'Copy and paste — select the conversation text and paste it into a document. Free and instant, but you lose speaker labels, lists and code formatting, and long threads are painful to select cleanly.',
          'Google Takeout — exports your Gemini activity in bulk as data files. Complete, but not a formatted document, and not per-conversation.',
          'Share link — creates a live URL. Useful for sending to someone, but it is not a file you own, and it stops working if you revoke it or the conversation is deleted.',
        ]),
        section('how', 'Export a Gemini conversation step by step', [], [
          'Open the conversation on gemini.google.com and scroll to the top so the whole thread has rendered',
          'Click the ModelAny tab on the right edge of the page',
          'Choose PDF for a shareable, printable file; Word if it is going into a document workflow; Markdown for Notion, Obsidian or a repository',
          'The file downloads to your computer—no upload, no share link to revoke later',
        ], true),
        section('keeps', 'What the exported file keeps', [
          'The export preserves the structure that makes a transcript reusable: every turn in order, labeled by speaker, with headings, lists and code blocks intact. It arrives paginated for A4 or Letter and prints predictably.',
          'What it cannot guarantee is anything the page itself does not expose—generated images, uploaded attachments or interactive elements may be omitted or noted as a placeholder. If a thread matters for its visuals rather than its text, keep the share link as well.',
        ]),
        section('privacy', 'Local file, not another copy in the cloud', [
          'Google Takeout and share links both create additional copies on Google’s servers. A browser-generated export does not—the conversation moves from the page to your disk and nowhere else. On the Gemini web app there is no ModelAny server in the path.',
        ]),
      ],
      related: [
        link('/export-chatgpt-conversation/', 'All ways to export an AI conversation'),
        link('/export-chatgpt-conversation-to-pdf/', 'Export to PDF'),
        link('/export-chatgpt-conversation-to-markdown/', 'Export to Markdown'),
        link('/ai-exporter/', 'One exporter for every AI site'),
      ],
      faqs: [
        {
          q: 'Can I export a Gemini conversation to PDF?',
          a: 'Yes. With ModelAny installed, open the conversation, click the right-edge tab and choose PDF. Without an extension, the nearest option is copying the text into a document or using Google Takeout, which exports data rather than a formatted per-conversation file.',
        },
        {
          q: 'Does Google Takeout give me the same thing?',
          a: 'No. Takeout exports your Gemini activity in bulk as data files. It is thorough but arrives as raw data, not as a formatted PDF or Markdown file for one conversation.',
        },
        {
          q: 'Will the export include generated images?',
          a: 'Text, headings, lists and code blocks carry over. Generated images and uploaded attachments may be omitted or represented as a placeholder, depending on what the page exposes.',
        },
        {
          q: 'Does this work on Gemini as well as ChatGPT and Claude?',
          a: 'Yes. ModelAny uses the same right-edge toolbar on every supported AI site, so the steps are identical across Gemini, ChatGPT, Claude, DeepSeek, Kimi and the other supported providers.',
        },
      ],
      ctaHeading: 'Save the Gemini conversation you are reading',
      ctaBody: 'Install ModelAny, open the thread, and export it to PDF, Word or Markdown from the right-edge tab. Free and local.',
    },
  },

  'ai-exporter': {
    en: {
      eyebrow: 'Multi-site export',
      leadHeading: 'One exporter for ChatGPT, Claude, Gemini and every other site',
      lead: [
        'Most exporters are built for a single provider. That works until your work spreads across several: the code review is in ChatGPT, the draft is in Claude, the research pass is in Gemini, and the file you need is in whichever one you happened to be using.',
        'ModelAny puts the same right-edge export toolbar on every site it supports. One workflow, one set of steps, one place to look—whichever AI you were just talking to.',
      ],
      sections: [
        section('coverage', 'Which sites the export toolbar covers', [
          'The toolbar appears on every AI site in the launcher: ChatGPT, Claude, Gemini, Grok, DeepSeek, Kimi, Doubao, Qwen, GLM, Tencent Yuanbao and Wenxiaoyan. The steps do not change between them.',
        ], [
          'ChatGPT, Claude, Gemini, Grok — international workflows',
          'DeepSeek, Kimi, Doubao, Qwen, GLM, Tencent Yuanbao, Wenxiaoyan — Chinese-language workflows',
          'The same four outputs everywhere: PDF, Word (.docx), Markdown, and Copy as Markdown',
        ]),
        section('formats', 'Pick the format for where the file is going', [], [
          'PDF — finished, shareable, printable; the format to attach to an email or drop in a records folder',
          'Word (.docx) — when someone else will edit it, comment on it, or fold it into a report',
          'Markdown — for Notion, Obsidian, Git repositories and any plain-text pipeline',
          'Copy as Markdown — when the destination is an editor or a chat box and you do not want a file at all',
        ]),
        section('how', 'How the export works', [
          'Open the conversation on any supported site, click the ModelAny tab on the right edge of the page and choose a format. The file is generated in your browser from the page you are viewing and saved to your downloads folder.',
          'Nothing is uploaded. ModelAny has no server that receives conversation content—the export is a local rendering of the page in front of you.',
        ]),
        section('compare', 'How this differs from provider data exports', [
          'Every major provider offers a bulk account export: OpenAI’s Export data, Google Takeout, Anthropic’s data export. Those are the right tool for archiving everything you have ever written, and the wrong tool for saving the conversation you just finished—they are slow, they arrive as raw data, and they do not produce a formatted document.',
          'Use a provider export for the archive. Use an on-page exporter for the file you need in the next five minutes.',
        ]),
        section('limits', 'Limits worth knowing', [
          'An on-page exporter reads what the page exposes: text, headings, lists and code blocks carry over, while images and uploaded attachments may be omitted or replaced with a placeholder. Scroll to the top of a long thread before exporting so every turn has rendered. And a conversation you have already deleted from your account cannot be recovered from the page.',
        ]),
      ],
      related: [
        link('/export-chatgpt-conversation/', 'Export a ChatGPT conversation'),
        link('/chatgpt-exporter/', 'Choosing a ChatGPT exporter'),
        link('/gemini-exporter/', 'Exporting a Gemini conversation'),
        link('/export-chatgpt-conversation-to-pdf/', 'Export to PDF'),
        link('/export-chatgpt-conversation-to-markdown/', 'Export to Markdown'),
      ],
      faqs: [
        {
          q: 'Does one exporter really work on ChatGPT, Claude and Gemini?',
          a: 'Yes—ModelAny places the same right-edge toolbar on every supported AI site, so the export steps are identical across ChatGPT, Claude, Gemini, DeepSeek, Kimi and the rest of the launcher.',
        },
        {
          q: 'Which formats can I export to?',
          a: 'PDF, Word (.docx) and Markdown as files, plus Copy as Markdown to the clipboard. All are generated in your browser.',
        },
        {
          q: 'Is anything uploaded when I export?',
          a: 'No. The file is rendered from the page in your browser and saved locally. ModelAny has no server that receives conversation content.',
        },
        {
          q: 'Is this the same as Google Takeout or OpenAI’s data export?',
          a: 'No. Provider data exports archive your entire history in bulk as raw data. An on-page exporter produces a formatted file for the conversation you are looking at right now. They solve different problems.',
        },
      ],
      ctaHeading: 'One export toolbar, every AI site',
      ctaBody: 'Install ModelAny and export any supported conversation to PDF, Word or Markdown from the page itself. Free, no API key.',
    },
  },

  'free-ai-no-login': {
    en: {
      eyebrow: 'No-account access',
      leadHeading: '“Free AI without login” — what actually opens, and what it costs you',
      lead: [
        'The phrase promises something simple: an AI chat you can use without making an account. What it usually delivers is a wall—a sign-in prompt, a phone number, or a “free trial” that is a seven-day subscription. The gap between the promise and the reality is most of the search volume.',
        'This page separates the three things people mean by “no login”, describes what each provider actually asks for at the front door, and gives you a way to check any site in under a minute before you hand over an email address.',
      ],
      sections: [
        section('mean', 'Three different things people mean by “no login”', [
          'Searches for this phrase mix three intents. They look alike in a keyword tool and behave completely differently on the page.',
        ], [
          'No account at all — the site opens a chat box immediately. Rarest, and usually bounded by a message cap or a model downgrade.',
          'No credit card — an account is required, but the free tier is real and does not require payment details. This is what most big providers actually offer.',
          'No email verification — a phone number or an OAuth sign-in stands in for an email address. It is still an account; it just feels faster.',
          'A fourth case is the trap: a site that opens without login but only for a demo prompt, then gates the real answer behind a signup or a paid plan.',
        ]),
        section('check', 'How to check any “no login” site in under a minute', [], [
          'Open it in a private window. If it asks for an account immediately, the marketing page and the product disagree.',
          'Type a real question—not “hello”—and see whether the answer is complete or truncated with an invitation to sign up.',
          'Try a second question. A per-session cap often appears on the second or third turn, not the first.',
          'Look for a phone-number field. It is an account by another name, and it is the most common surprise.',
          'Check the footer for pricing. If the only paths are “Sign up” and “Pricing”, the free tier is the demo.',
        ]),
        section('tradeoffs', 'What you give up, and what you do not', [
          'A no-login entry point usually trades capability for access: a smaller or older model, no history across sessions, no file uploads, tighter message caps, and no way to continue a thread tomorrow. What you should not trade away is basic data handling—an anonymous chat box can still log your prompts, and “no login” says nothing about retention.',
          'If the task is a quick one-off, a no-login box is a reasonable choice. If you will come back to the conversation, or if it contains anything sensitive, an account with a clear data policy is the safer trade even when a no-login option exists.',
        ]),
        section('modelany', 'The other way to avoid the login treadmill', [
          'If what you actually want is to stop creating a new account for every model, there is an alternative to hunting for no-login boxes: use the accounts you already have, all at once. ModelAny is a free Chrome and Edge extension that sends one prompt to the official sites you are already signed in to—ChatGPT, Claude, Gemini, DeepSeek, Kimi, Doubao, Qwen, GLM, Tencent Yuanbao and Wenxiaoyan—and lines the answers up side by side.',
          'It is not an anonymous chat box and does not claim to be: every answer still comes from the provider and is governed by that provider’s terms. What it removes is the copy-paste-and-switch-tabs loop, not the account.',
        ]),
      ],
      related: [
        link('/alternatives/free-chatgpt/', 'Free ChatGPT: official tier vs alternatives'),
        link('/alternatives/chatgpt-no-login/', 'ChatGPT alternatives without login'),
        link('/ask-multiple-ai-at-once/', 'Ask multiple AI at once'),
        link('/ai-browser-extension/', 'ModelAny browser extension overview'),
      ],
      faqs: [
        {
          q: 'Is there a completely free AI with no login at all?',
          a: 'Some sites open a chat box without an account, but they usually cap messages or downgrade the model, and the caps often appear on the second or third turn. Verify in a private window with a real question rather than trusting the marketing page.',
        },
        {
          q: 'Does “no credit card” mean no account?',
          a: 'No. Most providers that advertise “no credit card” still require an account and an email address. It means the free tier does not ask for payment details, which is a different promise.',
        },
        {
          q: 'Is a no-login chat private?',
          a: 'Not necessarily. “No login” describes access, not data handling. A site can log prompts and responses without ever asking who you are. Read the privacy terms before sending anything sensitive.',
        },
        {
          q: 'Can I compare models without creating accounts everywhere?',
          a: 'Yes—use the accounts you already have. ModelAny sends one prompt to the official AI sites you are signed in to and shows the answers side by side, so you are not creating a new login for every model you want to try.',
        },
      ],
      ctaHeading: 'Compare the models you already have accounts for',
      ctaBody: 'Install ModelAny for Chrome or Edge, stay signed in to the AI sites you use, and send one prompt to all of them at once. Free, no API key.',
    },
    zh: {
      eyebrow: '免登录与免费访问指南',
      leadHeading: '「免登录的免费 AI」哪些真能打开就问？四类门口条件与 1 分钟验证法',
      lead: [
        '搜「免登录免费 AI」的人想要的很简单：打开网页就能直接对话，别先弹手机号、二维码或假免费订阅墙。现实却是大部分打着免登录旗号的聚合镜像站只给 1 条残缺回答就开始卖会员，而官方大站对「免登录」的开放边界也截然不同。',
        '本页把「免登录免费 AI」拆成四类真实的门口条件，列出海外与国内主流官方站点的实际门槛，并给你一套 60 秒无痕窗口验真法——在交出手机号或邮箱前先看清底牌。',
      ],
      sections: [
        section('front-door', '主流 AI 官网与聚合站的四类「门口条件」对照', [
          '先分清网站在门口到底要什么，能省掉 90% 的无效试错：',
        ], null, false, {
          caption: '四类「免费 / 免登录 AI」访问形态与真实代价',
          head: ['访问形态', '代表站点 / 场景', '实际能用到什么程度', '隐藏代价与限制'],
          rows: [
            ['1. 未登录访客模式（真·打开即问）', 'chatgpt.com 网页访客模式、Perplexity 基础搜索问答（需对应网络环境）', '无需注册可直接输入问题拿到回答', '仅分配基础轻量模型、不能传大附件、刷新或关窗易丢历史、轮数上限紧'],
            ['2. 大陆直连 + 手机号免费用（免绑卡）', 'DeepSeek、豆包、Kimi、通义千问、智谱清言（GLM）、腾讯元宝、文小言', '手机号验证码登录后长期免费使用主力对话与联网/长文档功能', '仍需实名手机号建号，不属于匿名无号访问'],
            ['3. 海外邮箱/Google 账号免费层（免信用卡）', 'Claude.ai、Gemini、Grok 官方免费档', '可使用官方正版模型，无需绑定信用卡', '有滚动时间窗次数限制（如 3–5 小时窗口）及地区访问要求'],
            ['4. 第三方「免登录套壳站」（避坑）', '搜索广告或来路不明的镜像站', '首条「你好」秒回，第二条真实问题截断弹付费码', '模型常以小充大、提示词经未知第三方服务器留存，隐私与跑路风险极高'],
          ],
        }),
        section('mean', '「免登录」背后的三种真实诉求', [
          '关键词工具里同一个词，落在具体工作里其实是三件事：',
        ], [
          '完全不留账号（一次性快查）——适合随手查个语法或公开常识，用完即走，不介意模型降级与不存记录。',
          '不想绑外币卡 / 不想被自动扣费——真正需要的是「官方永久免费层（Free Tier）」，注册一个账号反而是保护历史记录更稳的做法。',
          '不想每试一家新模型就重新注册折腾一遍——更高效的解法是把手头已有的两三个官方免费账号并排用起来，而不是到处找来路不明的免登镜像。',
        ]),
        section('check', '60 秒无痕窗口验真法（识破假免登录）', [], [
          '按 Ctrl+Shift+N（Mac 为 ⌘+Shift+N）开无痕窗口打开目标站点：若首屏强制遮罩要求扫码/输手机号，直接关掉，宣传与实际不符。',
          '第一句直接发一道有格式的真实问题（例如「用 3 条要点解释 HTTP 429 并附一段重试伪代码」），别发「你好」——看回答是否完整输出到底。',
          '立刻追问第二轮和第三轮：绝大多数套壳站的免费拦截墙设在第 2–3 轮。',
          '检查浏览器地址栏域名是否为厂商官网（如 chatgpt.com、chat.deepseek.com、kimi.com、doubao.com），拒绝在非官方域名输入任何工作文档或个人信息。',
        ], true),
        section('tradeoffs', '免登录不等于更隐私', [
          '很多人误以为「没登录账号 = 网站不知道我是谁 = 数据绝对安全」。事实上，匿名聊天框同样会记录 IP、浏览器指纹与你输入的全文；来路不明的套壳站甚至会把用户提示词拿去二次分发。凡涉及工作代码、合同或私人信息，永远优先选隐私条款透明的官方网站，并用完及时清理记录。',
        ]),
        section('modelany', '更好的替代方案：把已有的免费官方账号一次全用上', [
          '如果你找免登录 AI 是因为讨厌「在四五个平台之间反复登录、复制粘贴同一个问题」，直接在 Chrome 或 Edge 安装免费的 ModelAny 扩展即可：保持你在 DeepSeek、豆包、Kimi、通义千问、ChatGPT、Gemini 等官网现有的免费登录状态，输入一次问题即可同时发给最多 11 个官网并排对比回答——零积分费、无需 API Key，也没有任何中间服务器碰你的数据。',
        ]),
      ],
      related: [
        link('/zh/ask-multiple-ai-at-once/', '一次提问同时问多个 AI（免费扩展）'),
        link('/zh/chatgpt-usage-limit-workaround/', 'ChatGPT 达到次数限制怎么办'),
        link('/zh/compare/doubao-vs-chatgpt/', '豆包 vs ChatGPT：公开评测与同题实测'),
        link('/zh/compare/glm-vs-chatgpt/', 'GLM vs ChatGPT：8 项共有测试对照'),
        link('/zh/compare/kimi-vs-chatgpt/', 'Kimi vs ChatGPT：长文档与公开评测对照'),
        link('/zh/compare-ai-models/', '11 模型同题实测工作表'),
      ],
      faqs: [
        {
          q: '现在有哪些官方 AI 真的不登录就能直接对话？',
          a: '在具备对应地区网络环境时，chatgpt.com 网页版提供未登录访客输入框，Perplexity 也支持未登录直接发起基础问答；国内官方大模型（DeepSeek、豆包、Kimi、通义千问、智谱 GLM 等）均需手机号登录，但登录后免费额度充足且无需绑卡。',
        },
        {
          q: '网上号称「国内免登录直连 ChatGPT 满血版」的网站靠谱吗？',
          a: '基本不靠谱。绝大多数要么底层接的是廉价小模型冒充旗舰版，要么聊两句就弹高价会员码，且你的提问内容会完全暴露在第三方中转服务器上。国内直连建议直接用 DeepSeek、Kimi、豆包等正版官网。',
        },
        {
          q: '「不需要信用卡」等于「免登录」吗？',
          a: '不等于。免信用卡指的是注册账号后可以一直用官方免费层（Free Tier）而不必填支付信息；对于需要保存历史记录的日常工作，这种官方免费号远比无痕免登框实用。',
        },
        {
          q: '怎样不花钱同时对比多个免费 AI 的回答质量？',
          a: '在 Chrome 或 Edge 安装免费的 ModelAny 浏览器扩展，登录你已有的两三个免费官方账号（如 DeepSeek + Kimi + 豆包 + ChatGPT 免费版），一次输入即可并排看到各家回答。',
        },
      ],
      ctaHeading: '用已有的免费官方账号，一次并排问遍多家 AI',
      ctaBody: '在 Chrome 或 Edge 免费安装 ModelAny，直连 DeepSeek、Kimi、豆包、ChatGPT 等 11 个官网，无需 API Key、零中间服务器。',
    },
  },
};

export function resolveProductCopy(slug, lang = 'en') {
  const key = ALIAS[slug] || slug;
  const entry = COPY[key];
  if (!entry) return null;
  return entry[lang] || entry.en || null;
}

export function productCopyKey(slug) {
  return ALIAS[slug] || slug;
}
