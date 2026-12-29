(() => {
  'use strict';

  const eras = [
    ['Early societies and thought', [1, 2]],
    ['Unification, division, and reunification', [3, 4, 5]],
    ['Song and the conquest dynasties', [6, 7]],
    ['Ming and Qing', [8, 9]],
    ['Foreign pressure and revolution', [10, 11]]
  ];

  const chapters = {
    1: {
      title: 'Origins of Chinese Civilization',
      cue: 'Millet, jade, and Shang divination',
      facts: [
        ['Environment and farming', 'Northern China favored wheat and millet. Flooding was the Yellow River’s recurring hazard. A warmer, wetter climate helped Neolithic agriculture.'],
        ['Neolithic cultures', 'Pottery was widespread. Painted designs featured animals and geometric motifs. Liangzhu jade signaled ritual and elite status.'],
        ['Shang authority', 'Ancestor worship and spirit communication supported royal legitimacy. Kings used oracle bones for divination and decisions. The script was logographic.'],
        ['Shang society and origins', 'Palace-temple complexes formed urban cores. Bronze vessels served sacrifice and ritual. Elaborate burials show social hierarchy. Chinese civilization grew through interaction among regional cultures.']
      ]
    },
    2: {
      title: 'Classical Chinese Thought',
      cue: 'Confucianism, Daoism, Legalism, and Mohism',
      facts: [
        ['Confucianism', 'Confucius emphasized benevolence, respect for others, and filial piety. The Book of Songs, Book of Documents, and ritual texts were key works. Mencius taught that human nature is good. Xunzi held that it is bad and stressed human effort within a regular natural order.'],
        ['Daoism', 'Laozi used water as a model of virtue. Daoist non-action means acting in keeping with nature. For Zhuangzi, death was a natural transformation and the wheelwright’s skill illustrated knowledge acquired through practice.'],
        ['Legalism and Mohism', 'Han Fei emphasized law, rewards, and punishments. Shang Yang replaced hereditary privileges with ranks earned by military merit. Mozi advocated inclusive care and opposed aggressive war.'],
        ['Intellectual context', 'The Hundred Schools of Thought reflects vigorous debate in the Eastern Zhou. Yin and yang are complementary forces.']
      ]
    },
    3: {
      title: 'Qin and Han Empires',
      cue: 'Commanderies, court Confucianism, and the Silk Road',
      facts: [
        ['Qin unification', 'The commandery–county system centralized rule. Frontier walls helped defend against northern nomads. Harsh laws and labor demands contributed to Qin’s rapid fall.'],
        ['Emperor Wu of Han', 'Confucianism became state orthodoxy. Salt and iron monopolies strengthened state finances. Emperor Wu launched major campaigns against the Xiongnu, and Zhang Qian’s missions opened connections to the Western Regions.'],
        ['Legitimacy and selection', 'Dong Zhongshu is associated with the Three Bonds and Five Constants and with linking Confucian thought to Heaven–human resonance. Han officials were commonly selected by recommendation. Sima Qian wrote Records of the Grand Historian.'],
        ['Economic foundations', 'Small farms sustained the economy, and dividing land among sons fragmented holdings. Wang Mang’s radical reforms failed to match social conditions.']
      ]
    },
    4: {
      title: 'Northern and Southern Dynasties',
      cue: 'Northern Wei, the equal-field system, and Buddhism',
      facts: [
        ['Division and reunification', 'Northern rulers emphasized state-building. Southern aristocratic clans dominated political life. Northern Zhou reunified the north before the Sui reunited north and south.'],
        ['Northern Wei reforms', 'Xianbei rulers selectively adopted Chinese institutions. Emperor Xiaowen pursued more extensive sinicization. The equal-field system helped secure taxes and labor service.'],
        ['Buddhism', 'Buddhism spread widely during this era. Northern patrons used it to integrate different communities. Donations sustained monasteries, but their economic and tax privileges attracted state opposition. Huiyuan defended monastic autonomy from secular authority.'],
        ['Organized Daoism and society', 'Organized Daoist movements arose in the late Han. Kou Qianzhi reformed rites and discipline. Aristocratic estates and privilege remained important during the period of division.']
      ]
    },
    5: {
      title: 'Tang Dynasty',
      cue: 'Chang’an, examinations, and the Two-Tax System',
      facts: [
        ['Reunification and government', 'The Sui reunited China before the Tang. The Tang inherited the equal-field system from earlier dynasties. The prestigious jinshi degree expanded access to office. The Tang Code influenced later dynasties.'],
        ['Political and military authority', 'Wu Zetian used the Buddhist Great Cloud Sutra to legitimize her rule. The early Tang militia linked farming and military service. Posting officials away from their home regions reduced entanglement with local elites.'],
        ['Cosmopolitan culture', 'Foreign envoys, merchants, and religious communities made Chang’an cosmopolitan. Dunhuang documents reveal everyday life, while printing broadened access to texts and education. The Mulian story is linked to the Ghost Festival.'],
        ['An Lushan Rebellion', 'Reliance on regional revenues increased. The Two-Tax System replaced the earlier equal-field-based fiscal arrangements.']
      ]
    },
    6: {
      title: 'Song Dynasty',
      cue: 'Two capitals, paper money, and Neo-Confucianism',
      facts: [
        ['Politics and capitals', 'Military conquest ended much of the Five Dynasties and Ten Kingdoms division. The Northern Song capital was Kaifeng. The Southern Song court settled in Hangzhou after 1127. Payments to northern rivals helped secure peace.'],
        ['Economy and technology', 'The Song issued early government paper money and used gunpowder for military weapons. The economic center shifted toward the Yangzi region. Wang Anshi’s reforms aimed to strengthen revenue and state capacity.'],
        ['Thought and society', 'Zhu Xi taught investigation of things and elaborated the relationship between principle and material force. Footbinding spread even as some women’s property rights strengthened.']
      ]
    },
    7: {
      title: 'Liao, Jin, and Yuan',
      cue: 'Khitan, Jurchen, and Mongol rule',
      facts: [
        ['Liao', 'The Khitan used separate administrative arrangements for nomadic and agricultural populations. Retaining nomadic traditions helped preserve military strength and group identity.'],
        ['Jin', 'The Jurchen drew on Song institutions and Confucian bureaucracy. Moving the capital into the Central Plains signaled greater engagement with Chinese political institutions.'],
        ['Yuan government', 'Kublai Khan founded the Yuan and drew its dynastic name from the Book of Changes. Provinces helped administer the empire. Ethnic ranking reinforced Mongol dominance.'],
        ['Yuan connections', 'Relay stations and canals facilitated movement and trade. Visitors such as Marco Polo illustrate stronger Eurasian links. Confucian ideas were selectively adopted.']
      ]
    },
    8: {
      title: 'Ming Dynasty',
      cue: 'Centralization, overseas exchange, and silver',
      facts: [
        ['Early Ming government', 'The founder, Zhu Yuanzhang, centralized authority and ruled from Nanjing. Northern fortifications defended against Mongol raids. Military settlements and native chieftains helped extend control in the southwest.'],
        ['Court politics and thought', 'Delegation by emperors expanded eunuch power. The Donglin Academy opposed eunuch dominance and corruption. Exams centered on the Four Books with Zhu Xi’s commentaries. Wang Yangming emphasized innate moral knowledge.'],
        ['Trade and print', 'Zheng He’s voyages projected imperial power and expanded tribute relations. Portuguese settlement at Macao helped regulate maritime trade. Overseas demand supported Jingdezhen porcelain. Urban readers and printing encouraged vernacular literature.'],
        ['Fiscal pressures', 'Paper money lacked reliable metal backing. The imperial clan strained state finances. Late in the Ming, disrupted silver supplies from Japan and through the Philippines intensified fiscal pressures.']
      ]
    },
    9: {
      title: 'Qing Dynasty',
      cue: 'The Manchus, Eight Banners, and High Qing',
      facts: [
        ['Manchu rule', 'The Manchu rulers were formerly called Jurchen. The Eight Banners organized garrisons and military power. The queue hairstyle marked political submission. Frontier administration could retain local institutions under military oversight.'],
        ['High Qing', 'The reigns of Kangxi, Yongzheng, and Qianlong are associated with the High Qing. The dispute over ancestral rites led Kangxi to restrict Christianity. Yongzheng abolished hereditary servile statuses.'],
        ['Economic and demographic change', 'Cotton expanded in the lower Yangzi. Population reached about 300 million by 1800 in the course material, placing more pressure on land and livelihoods.']
      ]
    },
    10: {
      title: 'Late Qing and Modern China',
      cue: 'Unequal treaties, rebellions, and reform',
      facts: [
        ['Opium War and treaties', 'Lin Zexu’s destruction of opium at Humen triggered the First Opium War. The Treaty of Nanjing ceded Hong Kong Island to Britain. The Treaty of Shimonoseki ceded Taiwan to Japan. The Boxer Protocol imposed a 450-million-tael indemnity and allowed foreign garrisons in Beijing.'],
        ['Taiping Rebellion', 'Hong Xiuquan founded the Taiping regime at Nanjing. Qing forces under Zeng Guofan brought the rebellion to an end.'],
        ['Competing responses', 'Self-Strengthening borrowed foreign technology to preserve Qing rule. Yan Fu translated Huxley and stressed institutional and intellectual reform. The Hundred Days’ Reform pursued constitutional monarchy and was stopped by Cixi’s coup. The Boxers rallied to support the Qing and expel foreigners.']
      ]
    },
    11: {
      title: 'Twentieth-Century China',
      cue: 'Revolution, the mass line, and reform and opening',
      facts: [
        ['The end of empire and Nationalist organizing', 'Western education in Hawaii shaped Sun Yat-sen, the ideological leader of the 1911 Revolution. He sought Soviet backing to strengthen the Nationalists. Chiang Kai-shek became the first commandant of the Whampoa Military Academy.'],
        ['Culture and mobilization', 'The New Culture Movement championed science, democracy, and vernacular writing. The 1919 May Fourth protests mobilized students and urban groups against imperialism. Women’s reform included opposing footbinding and expanding girls’ education.'],
        ['Communist victory', 'Mao mobilized peasants through land policy and rural revolutionary bases. The mass line drew ideas from the people and returned them as policy. Nationalist corruption, inflation, and loss of public support weakened Chiang’s side.'],
        ['Reform and opening', 'Adapting Marxism to Chinese conditions was central to Mao’s approach. Deng’s market reforms and global opening accelerated growth and reduced poverty. He emphasized science and technology as drivers of modernization.']
      ]
    }
  };

  const themes = {
    'Rule and administration': {
      takeaway: 'Follow how states governed territory and chose officials.',
      links: [[3, 'Qin commanderies · Han recommendations'], [4, 'Northern Wei sinicization'], [5, 'Tang jinshi exams and legal code'], [7, 'Liao dual administration · Yuan provinces'], [8, 'Ming centralization and court delegation'], [9, 'Eight Banners and frontier oversight']]
    },
    'Belief and legitimacy': {
      takeaway: 'Rulers drew authority from different traditions, from ancestor worship to Buddhist prophecy.',
      links: [[1, 'Shang ancestors and divination'], [2, 'Confucian virtue · Daoist non-action · Legalist law'], [3, 'Han Confucianism and cosmic order'], [4, 'Buddhism as a tool for integration'], [5, 'Wu Zetian and the Great Cloud Sutra'], [6, 'Zhu Xi’s Neo-Confucianism'], [8, 'Four Books and innate moral knowledge'], [9, 'The Qing ancestral rites dispute']]
    },
    'Land, tax, and trade': {
      takeaway: 'Trace how shifts in landholding, taxes, and trade changed state revenue.',
      links: [[3, 'Han small farms and salt–iron monopolies'], [4, 'Northern Wei equal-field origins'], [5, 'Tang equal-field to Two-Tax shift'], [6, 'Song paper money and the Yangzi economy'], [7, 'Yuan canals and relay stations'], [8, 'Ming maritime trade and silver dependence'], [11, 'Deng’s market reforms and global opening']]
    },
    'Foreign contacts and conflict': {
      takeaway: 'Compare commerce and cultural exchange with military pressure and unequal treaties.',
      links: [[3, 'Xiongnu campaigns and Zhang Qian’s missions'], [5, 'Cosmopolitan Chang’an'], [6, 'Song payments to northern rivals'], [7, 'Yuan links across Eurasia'], [8, 'Zheng He and Portuguese Macao'], [10, 'Opium War, reform movements, and unequal treaties'], [11, 'May Fourth protests and global opening']]
    }
  };

  const byId = id => document.getElementById(id);
  const timeline = byId('timeline');
  const comparison = byId('comparison');
  const nodes = new Map();
  const themeButtons = new Map();
  let activeChapter = null;
  let activeTheme = '';

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function control(text, className, action) {
    const button = element('button', text, className);
    button.type = 'button';
    button.addEventListener('click', action);
    return button;
  }

  function setTheme(name) {
    activeTheme = name;
    for (const [theme, button] of themeButtons) button.setAttribute('aria-pressed', theme === name);
    const data = themes[name];
    const related = new Set(data?.links.map(([number]) => number));
    for (const [number, { button }] of nodes) button.classList.toggle('is-related', related.has(number));
    comparison.replaceChildren();
    comparison.hidden = !data;
    if (!data) return;
    const list = element('ul', '', 'map-comparison-list');
    for (const [number, cue] of data.links) {
      const item = element('li');
      const link = control('', 'map-connection', () => openChapter(number, true));
      link.append(element('strong', chapters[number].title), element('span', cue));
      item.append(link);
      list.append(item);
    }
    comparison.append(element('h3', name), element('p', data.takeaway), list);
  }

  function openChapter(number, focus = false) {
    if (activeChapter !== null) {
      const previous = nodes.get(activeChapter);
      previous.button.setAttribute('aria-expanded', 'false');
      previous.panel.hidden = true;
    }
    if (activeChapter === number && !focus) {
      activeChapter = null;
      return;
    }
    const { button, panel } = nodes.get(number);
    button.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    activeChapter = number;
    if (focus) button.focus();
  }

  function makeDetails(number, chapter) {
    const panel = element('section', '', 'map-detail');
    panel.id = 'chapter-detail-' + number;
    panel.hidden = true;
    panel.setAttribute('aria-labelledby', 'chapter-heading-' + number);
    const heading = element('h3', chapter.title);
    heading.id = 'chapter-heading-' + number;
    const facts = element('dl', '', 'map-facts');
    for (const [title, detail] of chapter.facts) {
      const row = element('div');
      row.append(element('dt', title), element('dd', detail));
      facts.append(row);
    }
    const connections = element('div', '', 'map-chapter-themes');
    connections.append(element('span', 'Compare this chapter by theme'));
    for (const [theme, data] of Object.entries(themes)) {
      if (!data.links.some(([chapterNumber]) => chapterNumber === number)) continue;
      connections.append(control(theme, 'map-chip', () => {
        setTheme(theme);
        themeButtons.get(theme).focus();
      }));
    }
    panel.append(heading, facts, connections);
    return panel;
  }

  for (const [name, numbers] of eras) {
    const era = element('li', '', 'map-era');
    const branch = element('div', '', 'map-branch');
    const group = element('div', '', 'map-nodes');
    const panels = [];
    for (const number of numbers) {
      const chapter = chapters[number];
      const panel = makeDetails(number, chapter);
      const button = control('', 'map-node', () => openChapter(number));
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', panel.id);
      button.append(element('span', 'Chapter ' + number, 'map-node-number'), element('strong', chapter.title), element('span', chapter.cue, 'map-cue'));
      nodes.set(number, { button, panel });
      group.append(button);
      panels.push(panel);
    }
    branch.append(group, ...panels);
    era.append(element('h3', name, 'map-era-title'), branch);
    timeline.append(era);
  }

  for (const name of Object.keys(themes)) {
    const button = control(name, 'map-chip', () => setTheme(activeTheme === name ? '' : name));
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-controls', comparison.id);
    byId('themes').append(button);
    themeButtons.set(name, button);
  }

  const root = document.documentElement;
  const themeKey = 'studyhub_theme';
  let storedTheme;
  try { storedTheme = localStorage.getItem(themeKey); } catch {}
  root.dataset.theme = storedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  byId('theme-toggle').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(themeKey, root.dataset.theme); } catch {}
  });
})();
