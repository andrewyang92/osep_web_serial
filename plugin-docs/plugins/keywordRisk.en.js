/*
 * Keyword Risk Detector plugin: English descriptions.
 * Block text, menus and defaults come from plugins/keywordRisk.js (synced from the plugin source).
 */
OSEP.addText('keywordRisk', 'en', {
  tagline: 'Find features in a message with keywords, learn a risk value for each feature from labelled messages, then judge whether a new message looks like a scam. Everything runs in the browser, offline.',
  tags: ['Text', 'Classification', 'Data', 'Offline'],
  needs: [],

  overview: `This plugin follows the "Smart Scam Message Detector" task of the 2027 (ROC year 116) New Taipei City Cat Cup (貓咪盃), using the same method as the handout:

1. **Features**: each feature is a set of keywords. If a message contains any of them, the feature is 1, otherwise 0
2. **Risk value**: in the labelled training messages, each feature's risk value is "matching scam messages ÷ matching messages"
3. **Risk score**: the average of the risk values of the features a new message matches
4. **Judgement**: risk score ≥ threshold (0.5 by default) means likely scam, and the reminders of the matched features can be shown

[[loadSample]] loads the task's 4 features (F1 links / URLs, F2 asks for personal data or money, F3 urgent / threatening tone, F4 claims to be an institution) and 10 training text messages, so you can start judging right away. The sample is in Chinese, as in the original task. Features, keywords, training data and the threshold can all be changed, so the plugin also works for other topics, such as spam comments, bullying words or ads.

### Three scoring methods
The handout's average method has a problem: all 4 sample risk values are above 0.5, so a message that matches any one feature is always judged a scam, and matching more features does not make it more suspicious. [[setMethod]] can switch to two other methods:

| Method | How it is calculated | Suggested threshold |
|---|---|---|
| average (default, the handout's method) | average of the risk values of the matched features | 0.5 |
| add up (noisy-OR) | 1 − (1 − risk value) × (1 − risk value) × …; more matches, more risk | 0.9 |
| naive Bayes | the chance of scam, from the share of scam messages in the training data and the chance of each feature appearing or not | 0.5 |

With the sample data, 「點擊連結看活動照片」 ("click the link to see the event photos", which only matches F1) scores 0.75 with average (likely scam), 0.75 with add up (below 0.9, normal) and 0.1935 with naive Bayes (normal).

> This plugin is only in the **new** OSEP. The old version does not have it yet.

> ! Keyword matching only checks whether the words appear; it does not understand meaning. "Do not click unknown links" also matches "links / URLs". Treat the result as a hint only.

Plugin author: Andrew Yang. The sample keywords and 10 messages come from the Cat Cup task; the reminder texts were written for this plugin.`,

  groups: [
    {name: 'Features and settings', intro: 'First decide which features to look for: load the task settings with [[loadSample]], or clear everything with [[clearFeatures]] and add features one by one with [[setFeature]].'},
    {name: 'Training data and risk values', intro: 'Add messages that are already labelled scam or normal, then work out each feature\'s risk value with [[train]].'},
    {name: 'Judge a new message', intro: 'Give a new message and get the result, risk score, matched features and reminders. Each block calculates on the spot with the current features, training data, method and threshold.'},
    {name: 'Matching tools', intro: 'These only match keywords and do not calculate risk. Use them to build the handout\'s steps yourself.'},
    {name: 'Risk table and status', intro: ''}
  ],

  blocks: {
    loadSample: {
      summary: 'Load the Cat Cup task\'s 4 features, reminders and 10 training messages.',
      detail: `Replaces all current features and training data, and sets the labels to 「詐騙」 (scam) and 「正常」 (normal). The sample is in Chinese.

| Feature | Name | Keywords |
|---|---|---|
| F1 | 連結／網址 (links / URLs) | 連結、網址、點擊 |
| F2 | 要求提供個資或金錢 (asks for personal data or money) | 密碼、帳號、身分證字號、匯款、轉帳 |
| F3 | 緊急／威脅語氣 (urgent / threatening tone) | 立即、否則、逾期、盡快 |
| F4 | 自稱機構／權威身分 (claims to be an institution) | 銀行、客服中心、警察局、法院 |

5 of the 10 messages are scams and 5 are normal. Risk values: F1 = 3 ÷ 4 = 0.75, F2 = 3 ÷ 3 = 1, F3 = 4 ÷ 5 = 0.8, F4 = 3 ÷ 4 = 0.75.

Threshold: 0.5 when the method is average; if you already switched to add up or naive Bayes, that method's suggested threshold.`,
      tips: 'No need to run [[train]] afterwards; the judging blocks calculate by themselves.'
    },
    clearFeatures: {
      summary: 'Delete all features.',
      detail: 'Training data is kept. To set up your own features from scratch, clear first and then add them with [[setFeature]].'
    },
    setFeature: {
      args: {
        FEAT: 'Feature id. The menu has F1 to F8; you can also use a variable or type an id (e.g. F9).',
        NAME: 'Feature name, shown in the risk table.',
        KEYWORDS: 'Keywords separated by commas, semicolons or 、, e.g. `link, click, url`.'
      },
      summary: 'Add a feature, or change the name and keywords of the feature with the same id.',
      detail: `A message that contains any of the keywords has this feature (1). Matching ignores full-width / half-width and upper / lower case.

Setting the same id again replaces its name and keywords; the reminder is kept.`
    },
    setReminder: {
      args: {FEAT: 'Feature id; set the feature with [[setFeature]] first.', TEXT: 'Reminder text.'},
      summary: 'Set the reminder this feature gives when a message is judged likely scam.',
      detail: '[[reminders]] joins the reminders of the matched features. Does nothing if the feature does not exist yet.'
    },
    setThreshold: {
      args: {T: 'A number from 0 to 1; values outside are changed to 0 or 1.'},
      summary: 'Set the threshold: risk score ≥ threshold means likely scam.',
      detail: 'Default 0.5. [[setMethod]] changes the threshold to the suggested value of the method; to use your own, put this block after it.'
    },
    setMethod: {
      args: {METHOD: 'average, add up (noisy-OR), naive Bayes. You can also use a variable containing the menu text.'},
      summary: 'Choose how the risk score is calculated: average, add up or naive Bayes.',
      detail: `- **average** (default): the handout's method, the average of the risk values of the matched features; 0 when nothing matches. Threshold set to 0.5
- **add up (noisy-OR)**: 1 − (1 − risk value) × (1 − risk value) × …, only for matched features. Each extra matched feature raises the score. Threshold set to 0.9
- **naive Bayes**: starts from the share of scam messages in the training data, then uses how often each feature appears in scam and in normal messages. **Features that do not appear count too** (a missing feature that is common in scams lowers the score). Probabilities are smoothed with "+1 on top, +2 below" so none is 0. Threshold set to 0.5

On 20 test messages we wrote ourselves (10 scam, 10 normal): average caught all 10 scams but judged 6 normal messages as scams; add up and naive Bayes each misjudged only 1 normal message and caught 7 scams.

Naive Bayes is less stable with little training data; for example, a scam that matches only one feature may be judged normal. Add more training messages or features.`,
      tips: 'The risk table shows the current method and formula; with naive Bayes it has two extra columns with the chance of each feature appearing in scam and in normal messages.'
    },
    clearData: {
      summary: 'Delete all training messages.',
      detail: 'Features are kept.'
    },
    addMessage: {
      args: {
        TEXT: 'The message; empty messages are not added.',
        LABEL: 'Label. The menu has "scam" and "normal"; a variable also works. A label equal to the scam label (ignoring case and full-width / half-width) counts as risky; anything else counts as normal.'
      },
      summary: 'Add one labelled training message.'
    },
    loadFromSheet: {
      args: {
        DATA: 'Put the "Google data" block of the Google Sheets plugin here.',
        TEXTCOL: 'Name of the message column (its title in the first row). Empty means the first column.',
        LABELCOL: 'Name of the label column. Empty means the second column.'
      },
      summary: 'Use the data of a Google Sheet as training data.',
      detail: `Replaces all current training data. Rows with an empty message are skipped. Column names are matched ignoring case, full-width / half-width and spaces around them.

Sheet layout:

| message | label |
|---|---|
| Your bank account is locked, click the link now | scam |
| Meet at the school gate at 8 tomorrow | normal |

First read the sheet with "get data from Google Sheet URL [ ]" (share the sheet so anyone with the link can view), then use this block. If a column name is not found, [[getStatus]] lists the columns the sheet has.`,
      tips: 'Add the Google Sheets plugin as well.'
    },
    train: {
      summary: 'Work out each feature\'s risk value from the current features and training data.',
      detail: `Risk value = matching scam messages ÷ matching messages. A feature no training message matches has risk value 0.

The judging blocks recalculate by themselves when features or data change, so this block is optional. Putting it after the data is added keeps the steps the same as the handout.`
    },
    dataCount: {
      summary: 'How many training messages there are.',
      returns: 'A number.'
    },
    dataProp: {
      args: {N: 'Which message, starting at 1.', PROP: 'text, label, or a feature id (F1, F2…).'},
      summary: 'The text, label or a feature value of training message N.',
      returns: 'Text and label are text; a feature id gives 1 (matches) or 0. Empty if there is no such message.',
      tips: 'Use it with [[dataCount]] and a repeat loop to list all training messages.'
    },
    riskValue: {
      args: {FEAT: 'Feature id.'},
      summary: 'A feature\'s risk value.',
      returns: 'A number from 0 to 1, rounded to 4 decimals. For example, F3 of the sample is 0.8. Empty if there is no such feature.'
    },
    featureInfo: {
      args: {FEAT: 'Feature id.', INFO: 'name, keywords, reminder, number of matching messages, number of matching scam messages.'},
      summary: 'A feature\'s name, keywords, reminder or counts.',
      returns: 'Keywords are joined with 、. The counts are numbers; for example, F1 of the sample gives 4 and 3.'
    },
    verdict: {
      args: {TEXT: 'The message to judge.'},
      summary: 'Judge a message: likely scam or normal.',
      returns: '"likely scam" or "normal" (the label names). Empty if there are no features yet.',
      detail: 'The message is also remembered as the "last judged message"; the open risk table shows its 0 / 1 for each feature and how the score was calculated.'
    },
    isRisky: {
      args: {TEXT: 'The message to judge.'},
      summary: 'Whether a message is likely scam.',
      returns: 'true / false. false if there are no features yet.',
      tips: 'Put it in an "if … then … else" block to make the sprite react differently.'
    },
    riskScore: {
      args: {TEXT: 'The message to judge.'},
      summary: 'The risk score of a message.',
      returns: 'A number from 0 to 1, rounded to 4 decimals.',
      detail: `With the sample data:

| Message | Matches | average | add up | naive Bayes |
|---|---|---|---|---|
| 請立即點擊連結 (click the link now) | F1, F3 | 0.775 | 0.95 | 0.6 |
| 點擊連結看活動照片 (click the link to see the event photos) | F1 | 0.75 | 0.75 | 0.1935 |
| 法院通知：請立即匯款，否則強制執行 (court notice: transfer money now or else) | F2, F3, F4 | 0.85 | 1 | 0.9231 |
| 明天八點在學校門口集合 (meet at the school gate at 8 tomorrow) | none | 0 | 0 | 0.0672 |

Average and add up give 0 when nothing matches; naive Bayes is never exactly 0, because "no feature appears" is evidence too.`
    },
    matchedFeatures: {
      args: {TEXT: 'The message to judge.'},
      summary: 'Which features a message matches.',
      returns: 'Feature ids joined with 、, e.g. `F1、F3`. Empty when nothing matches.'
    },
    reminders: {
      args: {TEXT: 'The message to judge.'},
      summary: 'The reminders of the matched features when a message is judged likely scam.',
      returns: 'Reminders joined with spaces. Empty when judged normal, or when the matched features have no reminders.'
    },
    featureOf: {
      args: {TEXT: 'The message.', FEAT: 'Feature id.'},
      summary: 'Whether a message has a feature (1 or 0).',
      returns: '1 if it contains any keyword of the feature, otherwise 0. Empty if there is no such feature.'
    },
    keywordsFound: {
      args: {TEXT: 'The message.', FEAT: 'Feature id.'},
      summary: 'Which keywords of a feature are in a message.',
      returns: 'In the order the keywords were set, joined with 、. For example, F1 of 「請立即點擊連結」 gives `連結、點擊`. Empty if none.'
    },
    containsAny: {
      args: {TEXT: 'The message.', KEYWORDS: 'Words separated by commas, semicolons or 、.'},
      summary: 'Whether a message contains any of the words.',
      returns: 'true / false.',
      detail: 'No feature needed; matching works the same way as features (ignoring case and full-width / half-width). Use it for your own rules, for example "a message that mentions 165 (the anti-fraud hotline) is not a scam".'
    },
    showTable: {
      summary: 'Open a window with the risk table.',
      detail: `The table shows:

- each feature's name, keywords, matching count, scam count and risk value (written as "3 ÷ 4 = 0.75")
- the current method, its formula and the threshold
- the last judged message: each feature's 0 / 1, the calculation, the risk score and the result
- every training message with its feature 0 / 1 and label

While the window is open it updates when features, data or judgements change. If the browser blocks pop-ups, the table is shown as a floating panel on the OSEP page instead (the status says so).`
    },
    closeTable: {
      summary: 'Close the risk table.'
    },
    getStatus: {
      summary: 'The plugin\'s current status, or the result of the last judgement.',
      returns: 'Text; see the table below.',
      detail: `| Status | When |
|---|---|
| ready | At the start, after setting a feature |
| sample loaded: 4 features, 10 messages | [[loadSample]] |
| risk values calculated from 10 messages | [[train]] |
| no features yet: set a feature first | Judging or calculating with no features |
| no training data yet | Calculating with no training messages |
| loaded 16 training messages from Google data | [[loadFromSheet]] succeeded |
| Google data is not readable: put the "Google data" block of the Google Sheets extension here | [[loadFromSheet]] got something else |
| Google data has no column "message" (columns: …) | Wrong column name |
| scoring method: add up (noisy-OR), threshold set to 0.9 | [[setMethod]] |
| likely scam (risk score 0.775) | After judging a message |
| pop-up blocked: showing the table on this page | [[showTable]] could not open a window |`
    }
  },

  examples: [
    {
      title: 'Judge a text message',
      intro: 'Load the task sample, type a message, and the sprite says the result and the risk score; if it is likely a scam, it also says the reminders.',
      script: [
        {t: 'when 🏁 clicked', cat: 'events', type: 'hat'},
        {use: 'loadSample'},
        {use: 'showTable'},
        {t: 'forever', cat: 'control', type: 'c', body: [
          {t: 'ask [Q] and wait', cat: 'sensing', args: {Q: 'Type a message'}},
          {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: {use: 'verdict', args: {TEXT: {t: 'answer', cat: 'sensing', type: 'reporter'}}}, B: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: ', risk score ', B: {use: 'riskScore', args: {TEXT: {t: 'answer', cat: 'sensing', type: 'reporter'}}}}}}}, S: {num: '3'}}},
          {t: 'if [C] then', cat: 'control', type: 'c', args: {C: {use: 'isRisky', args: {TEXT: {t: 'answer', cat: 'sensing', type: 'reporter'}}}}, body: [
            {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {use: 'reminders', args: {TEXT: {t: 'answer', cat: 'sensing', type: 'reporter'}}}, S: {num: '5'}}}
          ]}
        ]}
      ],
      explain: 'The sample keywords are Chinese, so try 「請立即點擊連結」 ("click the link now"): it matches F1 and F3, risk score 0.775, and the sprite says "likely 詐騙" (the scam label of the sample is Chinese). The risk table shows the calculation for this message.'
    },
    {
      title: 'Your own features and training data',
      intro: 'Without the sample: set two features and four training messages from scratch, then say the risk values.',
      script: [
        {t: 'when 🏁 clicked', cat: 'events', type: 'hat'},
        {use: 'clearFeatures'},
        {use: 'setFeature', args: {FEAT: {v: 'F1', menu: true}, NAME: 'prize', KEYWORDS: 'winner, prize'}},
        {use: 'setReminder', args: {FEAT: {v: 'F1', menu: true}, TEXT: 'You cannot win a draw you never entered.'}},
        {use: 'setFeature', args: {FEAT: {v: 'F2', menu: true}, NAME: 'asks for money', KEYWORDS: 'transfer, fee'}},
        {use: 'setReminder', args: {FEAT: {v: 'F2', menu: true}, TEXT: 'Paying first to get a prize is always a scam.'}},
        {use: 'clearData'},
        {use: 'addMessage', args: {TEXT: 'Congratulations, you are a winner! Pay the fee to get it', LABEL: {v: 'scam', menu: true}}},
        {use: 'addMessage', args: {TEXT: 'Please transfer 500 to receive your gift', LABEL: {v: 'scam', menu: true}}},
        {use: 'addMessage', args: {TEXT: 'You are the winner of the class raffle', LABEL: {v: 'normal', menu: true}}},
        {use: 'addMessage', args: {TEXT: 'Please transfer the class fund by Friday', LABEL: {v: 'normal', menu: true}}},
        {use: 'train'},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: 'F1 risk value: ', B: {use: 'riskValue', args: {FEAT: {v: 'F1', menu: true}}}}}, S: {num: '2'}}},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: 'F2 risk value: ', B: {use: 'riskValue', args: {FEAT: {v: 'F2', menu: true}}}}}, S: {num: '2'}}},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {use: 'verdict', args: {TEXT: 'You are a winner! Transfer the fee now'}}, S: {num: '2'}}}
      ],
      explain: 'F1 matches 2 messages, 1 of them a scam: risk value 0.5. F2 matches 3, 2 of them scams: 0.6667. "You are a winner! Transfer the fee now" matches F1 and F2, average 0.5833, likely scam. Run it with the OSEP interface in English: in Chinese the label names are 詐騙 / 正常, so "scam" would count as normal.'
    },
    {
      title: 'Compare the three methods',
      intro: 'Judge the same message, which only matches F1, with each method.',
      script: [
        {t: 'when 🏁 clicked', cat: 'events', type: 'hat'},
        {use: 'loadSample'},
        {use: 'setMethod', args: {METHOD: {v: 'average', menu: true}}},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: 'average: ', B: {use: 'riskScore', args: {TEXT: '點擊連結看活動照片'}}}}, S: {num: '2'}}},
        {use: 'setMethod', args: {METHOD: {v: 'add up (noisy-OR)', menu: true}}},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: 'add up: ', B: {use: 'riskScore', args: {TEXT: '點擊連結看活動照片'}}}}, S: {num: '2'}}},
        {use: 'setMethod', args: {METHOD: {v: 'naive Bayes', menu: true}}},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: 'naive Bayes: ', B: {use: 'riskScore', args: {TEXT: '點擊連結看活動照片'}}}}, S: {num: '2'}}},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {use: 'verdict', args: {TEXT: '點擊連結看活動照片'}}, S: {num: '2'}}}
      ],
      explain: '「點擊連結看活動照片」 means "click the link to see the event photos". The sprite says 0.75, 0.75 and 0.1935. Average\'s threshold is 0.5, so it is judged a scam; add up\'s threshold is 0.9 and naive Bayes scores below 0.5, so both judge it normal.'
    },
    {
      title: 'Training data from a Google Sheet',
      intro: 'Write "message" and "label" columns in a sheet and read them as training data. The features are the sample\'s F1 to F4.',
      script: [
        {t: 'when 🏁 clicked', cat: 'events', type: 'hat'},
        {use: 'loadSample'},
        {t: 'get data from Google Sheet URL [U]', color: '#08086E', args: {U: 'https://docs.google.com/spreadsheets/d/…'}},
        {use: 'loadFromSheet', args: {DATA: {t: 'Google data', color: '#08086E', type: 'reporter'}, TEXTCOL: 'message', LABELCOL: 'label'}},
        {use: 'train'},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {use: 'getStatus'}, S: {num: '2'}}},
        {use: 'showTable'}
      ],
      explain: 'Add the Google Sheets plugin as well and replace the URL with your own sheet (shared so anyone with the link can view). The sample sets the scam label to 「詐騙」, so write 詐騙 / 正常 in the label column. The sprite then says "loaded N training messages from Google data".'
    }
  ],

  faq: [
    {q: 'Why is a message that matches one feature judged a scam?', a: 'The average method only averages the risk values of the matched features. All 4 sample risk values are above 0.5, so any single match is above the threshold. Switch to add up or naive Bayes with [[setMethod]], or raise the threshold with [[setThreshold]].'},
    {q: 'A scam message is judged normal?', a: '- Check [[matchedFeatures]]: when nothing matches, average and add up give 0. Add the words these messages use to the keywords, or add a new feature\n- With naive Bayes, messages that match only one feature often score low; add more training messages'},
    {q: '"Do not click unknown links" also counts as having a link?', a: 'Keyword matching only checks whether the words appear and does not understand negation. Use [[containsAny]] for your own rules, for example handle messages with "do not" or "165" separately.'},
    {q: 'Do I need to run "calculate risk values" again after changing features or data?', a: 'No. The judging blocks recalculate by themselves. [[train]] is there to keep the steps the same as the handout.'},
    {q: 'I cannot find this plugin in the old version?', a: 'It is only in the new OSEP for now.'},
    {q: 'The risk table did not pop up?', a: 'When the browser blocks pop-ups, the table is shown as a floating panel on the OSEP page; close it with its Close button or [[closeTable]]. Allow pop-ups for the site to open it in a new window.'}
  ],

  changelog: [
    {date: '2026-11-27', text: 'Plugin created (features, training data, judging, risk table)'},
    {date: '2026-11-30', text: 'Added "load training data from Google data"; the set feature menu always lists F1 to F8'},
    {date: '2026-12-06', text: 'Added "set scoring method to" (average / add up / naive Bayes); documentation page created'}
  ]
});
