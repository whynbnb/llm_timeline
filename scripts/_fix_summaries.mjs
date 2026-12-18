import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { parse, stringify } from 'yaml';

const dir = 'src/data/events';

function appendZh(text, note) {
  return text.replace(/[。.]\s*$/, '') + `（${note}）。`;
}
function appendEn(text, note) {
  return text.replace(/\.\s*$/, '') + ` (${note}).`;
}

const edits = {
  '1986-10-09-backpropagation-nature': { append: ['发表于《Nature》第 323 卷 533–536 页', 'published in Nature 323:533–536'] },
  '2006-07-28-deep-autoencoders-science': { append: ['发表于《Science》第 313 卷第 5786 期 504–507 页', 'published in Science 313(5786):504–507'] },
  '2012-07-03-dropout-paper': { append: ['arXiv:1207.0580', 'arXiv:1207.0580'] },
  '2013-12-20-vae-paper': { append: ['arXiv:1312.6114', 'arXiv:1312.6114'] },
  '2014-06-10-gan-paper': { append: ['arXiv:1406.2661', 'arXiv:1406.2661'] },
  '2014-09-01-bahdanau-attention-paper': { append: ['arXiv:1409.0473', 'arXiv:1409.0473'] },
  '2014-12-22-adam-optimizer-paper': { append: ['arXiv:1412.6980', 'arXiv:1412.6980'] },
  '2017-07-20-ppo-paper': { append: ['arXiv:1707.06347', 'arXiv:1707.06347'] },
  '2022-06-15-emergent-abilities-paper': { append: ['arXiv:2206.07682', 'arXiv:2206.07682'] },
  '2022-12-15-constitutional-ai-paper': { append: ['arXiv:2212.08073', 'arXiv:2212.08073'] },
  '2023-05-29-stanford-dpo': { append: ['arXiv:2305.18290', 'arXiv:2305.18290'] },
  '2023-02-06-google-bard': { append: ['Bard 于 2023 年 3 月 21 日开放美国和英国候补', 'Bard opened its US/UK waitlist on March 21, 2023'] },
  '2023-03-21-google-bard-waitlist': {
    zh: [['美国和英国用户', '美国和英国 2 国用户']],
    en: [['United States and the United Kingdom', '2 countries, the United States and the United Kingdom']],
  },
  '2023-03-23-openai-chatgpt-plugins': {
    zh: [['获得初始插件支持：联网浏览', '获得 3 类初始能力：联网浏览']],
    en: [['ChatGPT gained initial plugin support: web browsing', 'ChatGPT gained 3 initial capability types: web browsing']],
  },
  '2023-05-06-iflytek-spark-v1': {
    zh: [['七大能力', '7 大能力'], ['三项已超越 ChatGPT', '3 项已超越 ChatGPT']],
    en: [['seven capabilities', '7 capabilities'], ['surpassed ChatGPT in Chinese text generation, knowledge Q&A and math', 'surpassed ChatGPT in 3 areas: Chinese text generation, knowledge Q&A and math']],
  },
  '2023-05-10-google-musiclm': { zh: [['生成两段歌曲', '生成 2 段歌曲']], en: [['generate two songs', 'generate 2 songs']] },
  '2023-07-12-google-notebooklm': {
    zh: [['I/O 上发布', '2023 年 5 月 I/O 上发布']],
    en: [['first shown at I/O', 'first shown at Google I/O in May 2023']],
  },
  '2023-09-19-google-bard-extensions': {
    zh: [['Google Flights 等信息', 'Google Flights 6 项 Google 服务的信息']],
    en: [['Gmail, Docs, Drive, Maps, YouTube and Google Flights', '6 Google services: Gmail, Docs, Drive, Maps, YouTube and Google Flights']],
  },
  '2023-10-18-global-ai-governance-initiative': {
    zh: [['在第三届', '在第 3 届']],
    en: [['the third Belt and Road Forum', 'the 3rd Belt and Road Forum']],
  },
  '2024-03-05-ai-plus-action': {
    zh: [['十四届全国人大二次会议', '第 14 届全国人大二次会议']],
    en: [["China's 2024 Government Work Report, delivered on March 5", "China's 2024 Government Work Report, delivered on March 5 at the 14th National People's Congress"]],
  },
  '2024-05-14-google-learnlm': { append: ['于 2024 年 5 月 14 日随 Gemini 1.5 系列更新发布', 'announced on May 14, 2024 alongside Gemini 1.5 updates'] },
  '2024-06-12-luma-dream-machine': { append: ['发布时可生成 5 秒视频', 'at launch generated 5-second clips'] },
  '2024-11-25-anthropic-model-context-protocol': {
    zh: [['的预置服务器', '的 6 个预置服务器']],
    en: [['it shipped pre-built servers for', 'it shipped 6 pre-built servers for']],
  },
  '2025-03-06-manus-general-agent': {
    zh: [['三个难度级别', '3 个难度级别']],
    en: [['all three GAIA difficulty levels', 'all 3 GAIA difficulty levels']],
  },
  '2025-06-11-meta-ai-video-editing': {
    zh: [['美国及十余个国家', '美国及 10 余个国家']],
    en: [['more than a dozen countries', 'more than 10 countries']],
  },
  '2025-12-16-sam-audio': {
    zh: [['small 与 large 检查点', 'small 与 large 2 个检查点']],
    en: [['small and large checkpoints', '2 checkpoints (small and large)']],
  },
  '2026-01-28-xai-imagine-api': { append: ['提供 2 款模型', 'with 2 models'] },
  '2026-03-13-15th-five-year-plan-ai': { zh: [['第十五个五年规划纲要》', '第十五个五年规划纲要》（2026–2030）']] },
  '2026-09-29-white-house-accord-super-intelligence': {
    zh: [
      ['提出四层自愿性控制', '提出 4 层自愿性控制'],
      ['美国总统特朗普与 Google、Anthropic、Meta、OpenAI、xAI、NVIDIA 负责人', '美国总统特朗普与 Google、Anthropic、Meta、OpenAI、xAI、NVIDIA 等 6 家公司负责人'],
    ],
    en: [
      ['setting out four voluntary layers', 'setting out 4 voluntary layers'],
      ['President Trump and the heads of Google, Anthropic, Meta, OpenAI, xAI and NVIDIA', 'President Trump and the heads of 6 companies — Google, Anthropic, Meta, OpenAI, xAI and NVIDIA —'],
    ],
  },
  '2026-11-05-muse-voice-avatars': {
    zh: [['仅语音、头像同屏或全屏视频', '仅语音、头像同屏或全屏视频 3 种模式']],
    en: [['with voice-only, avatar or full-screen modes', 'with 3 modes: voice-only, avatar or full-screen']],
  },
};

const done = new Set();
for (const file of readdirSync(dir).filter((f) => f.endsWith('.yaml')).sort()) {
  const path = `${dir}/${file}`;
  const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const first = lines.findIndex((l) => l.startsWith('- id:'));
  if (first < 0) continue;
  const header = lines.slice(0, first).join('\n').replace(/\n+$/, '');
  const blocks = [];
  let cur = null;
  for (let i = first; i < lines.length; i++) {
    if (lines[i].startsWith('- id:')) {
      if (cur !== null) blocks.push(cur.join('\n').replace(/\n+$/, ''));
      cur = [lines[i]];
    } else if (cur !== null) cur.push(lines[i]);
  }
  if (cur !== null) blocks.push(cur.join('\n').replace(/\n+$/, ''));

  const out = blocks.map((raw) => {
    const id = raw.match(/^- id: (.+)$/m)?.[1];
    const edit = edits[id];
    if (!edit) return raw;
    const event = parse(raw)[0];
    let zh = event.summary.zh;
    let en = event.summary.en;
    if (edit.append) {
      if (!zh.includes(edit.append[0])) zh = appendZh(zh, edit.append[0]);
      if (!en.includes(edit.append[1])) en = appendEn(en, edit.append[1]);
    }
    for (const [oldText, newText] of edit.zh || []) {
      if (zh.includes(oldText)) zh = zh.replace(oldText, newText);
      else if (!zh.includes(newText)) throw new Error(`zh replacement missing in ${id}: ${oldText}`);
    }
    for (const [oldText, newText] of edit.en || []) {
      if (en.includes(oldText)) en = en.replace(oldText, newText);
      else if (!en.includes(newText)) throw new Error(`en replacement missing in ${id}: ${oldText}`);
    }
    event.summary.zh = zh;
    event.summary.en = en;
    done.add(id);
    return stringify([event], { lineWidth: 0 }).trimEnd();
  });
  writeFileSync(path, header + '\n' + out.join('\n') + '\n');
}
const missing = Object.keys(edits).filter((id) => !done.has(id));
if (missing.length) throw new Error('missing ids: ' + missing.join(', '));
console.log('updated', done.size, 'events');
