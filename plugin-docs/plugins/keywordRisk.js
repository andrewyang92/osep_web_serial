/*
 * 關鍵字風險偵測 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "keywordRisk",
  "name": "關鍵字風險偵測",
  "nameEn": "Keyword Risk Detector",
  "author": "Andrew Yang",
  "updated": "2026-12-06",
  "tags": [
    "文字",
    "分類",
    "資料",
    "離線"
  ],
  "needs": [],
  "color": {
    "primary": "#7B3FD9",
    "secondary": "#6230B8",
    "tertiary": "#4E2696"
  },
  "card": "images/keywordRisk/card.png",
  "icon": "images/keywordRisk/small.svg",
  "blockIcon": "images/keywordRisk/block-icon.svg",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_keywordRisk",
  "tagline": "用關鍵字找出訊息的特徵，從已標記的訊息算出每個特徵的風險值，再判斷新訊息是不是疑似詐騙。全部在瀏覽器裡計算，不用網路。",
  "overview": "這個擴充功能依 116 年度新北市貓咪盃「智慧防詐訊息偵測員」的題目做成，作法和講義相同：\n\n1. **特徵**：每個特徵是一組關鍵字。訊息包含其中任何一個關鍵字，這個特徵就是 1，否則是 0\n2. **風險值**：在已標記的訓練訊息裡，算每個特徵「符合且是詐騙的則數 ÷ 符合的總則數」\n3. **風險分數**：新訊息符合的特徵的風險值平均\n4. **判斷**：風險分數 ≥ 門檻（預設 0.5）就是疑似詐騙，並說出符合特徵的防詐提醒\n\n[[loadSample]] 會載入題目的 4 個特徵（F1 連結／網址、F2 要求提供個資或金錢、F3 緊急／威脅語氣、F4 自稱機構／權威身分）和 10 則訓練簡訊，可以直接開始判斷。特徵、關鍵字、訓練資料、門檻都可以自己改，所以也能做別的題目，例如垃圾留言、霸凌用語、廣告訊息。\n\n### 三種計算方式\n講義的平均法有一個問題：範例的 4 個風險值都大於 0.5，只要符合任何一個特徵就一定判成詐騙，符合越多也不會更可疑。[[setMethod]] 可以換成另外兩種：\n\n| 計算方式 | 怎麼算 | 建議門檻 |\n|---|---|---|\n| 平均（預設，講義的算法） | 符合的特徵風險值的平均 | 0.5 |\n| 累加 | 1 −（1 − 風險值）×（1 − 風險值）× …，符合越多越可疑 | 0.9 |\n| 單純貝氏 | 用訓練資料裡詐騙的比例，加上每個特徵「有出現／沒出現」的機率算出詐騙的機率 | 0.5 |\n\n用範例資料判斷「點擊連結看活動照片」（只符合 F1）：平均 0.75，疑似詐騙；累加 0.75，低於 0.9，正常；單純貝氏 0.1935，正常。\n\n> 這個擴充功能只在 OSEP **新版**。舊版還沒有。\n\n> ! 關鍵字比對只看訊息裡有沒有那幾個字，不懂意思。「請不要點擊不明連結」也會符合「連結／網址」。判斷結果只能當參考。\n\n擴充功能作者：Andrew Yang。範例的特徵關鍵字與 10 則簡訊來自貓咪盃題目，防詐提醒文字是擴充功能自己寫的。",
  "highlights": [],
  "groups": [
    {
      "name": "特徵與設定",
      "intro": "先決定要找哪些特徵：用 [[loadSample]] 載入題目的設定，或用 [[clearFeatures]] 清空後用 [[setFeature]] 一個一個設定。",
      "blocks": [
        {
          "opcode": "loadSample",
          "type": "command",
          "text": "載入範例：防詐簡訊",
          "textEn": "load sample: scam messages",
          "summary": "載入貓咪盃題目的 4 個特徵、提醒和 10 則訓練簡訊。",
          "detail": "會取代目前所有的特徵和訓練資料，標記名稱設為「詐騙」「正常」。\n\n| 特徵 | 名稱 | 關鍵字 |\n|---|---|---|\n| F1 | 連結／網址 | 連結、網址、點擊 |\n| F2 | 要求提供個資或金錢 | 密碼、帳號、身分證字號、匯款、轉帳 |\n| F3 | 緊急／威脅語氣 | 立即、否則、逾期、盡快 |\n| F4 | 自稱機構／權威身分 | 銀行、客服中心、警察局、法院 |\n\n10 則簡訊中 5 則詐騙、5 則正常。算出的風險值：F1 = 3 ÷ 4 = 0.75、F2 = 3 ÷ 3 = 1、F3 = 4 ÷ 5 = 0.8、F4 = 3 ÷ 4 = 0.75。\n\n門檻：計算方式是平均時設為 0.5；已經換成累加或單純貝氏時，設為該方式的建議門檻。",
          "tips": "載入後不用再按 [[train]]，判斷的積木會自己算。"
        },
        {
          "opcode": "clearFeatures",
          "type": "command",
          "text": "清除所有特徵",
          "textEn": "clear all features",
          "summary": "刪掉所有特徵。",
          "detail": "訓練資料保留。要從頭設定自己的特徵時，先用這塊清空，再用 [[setFeature]] 加入。"
        },
        {
          "opcode": "setFeature",
          "type": "command",
          "text": "設定特徵 [FEAT] 名稱 [NAME] 關鍵字 [KEYWORDS]",
          "textEn": "set feature [FEAT] name [NAME] keywords [KEYWORDS]",
          "args": {
            "FEAT": {
              "type": "menu",
              "value": "F1",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "特徵編號。選單有 F1～F8；也可以放變數或自己打編號（例：F9）。"
            },
            "NAME": {
              "type": "string",
              "value": "連結／網址",
              "valueEn": "links / URLs",
              "desc": "特徵的名稱，顯示在風險值表上。"
            },
            "KEYWORDS": {
              "type": "string",
              "value": "連結、網址、點擊",
              "desc": "關鍵字，用頓號、逗號或分號分開，例：`連結、網址、點擊`。"
            }
          },
          "summary": "新增一個特徵，或改掉同編號特徵的名稱和關鍵字。",
          "detail": "訊息裡出現任何一個關鍵字，這個特徵就是 1。比對時全形半形、英文大小寫視為相同。\n\n同一個編號再設定一次會換掉名稱和關鍵字，提醒保留。"
        },
        {
          "opcode": "setReminder",
          "type": "command",
          "text": "設定特徵 [FEAT] 的提醒 [TEXT]",
          "textEn": "set reminder of feature [FEAT] to [TEXT]",
          "args": {
            "FEAT": {
              "type": "menu",
              "value": "F1",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "特徵編號，這個特徵要先用 [[setFeature]] 設定好。"
            },
            "TEXT": {
              "type": "string",
              "value": "不要點擊不明的連結或網址。",
              "valueEn": "Do not click unknown links.",
              "desc": "提醒文字。"
            }
          },
          "summary": "設定判斷為疑似詐騙時，這個特徵要說的提醒。",
          "detail": "[[reminders]] 會把符合的特徵的提醒接在一起回傳。特徵還不存在時這塊沒有作用。"
        },
        {
          "opcode": "setLabels",
          "type": "command",
          "text": "標記名稱設為 有風險 [RISK] 正常 [SAFE]",
          "textEn": "set labels: risky [RISK] normal [SAFE]",
          "args": {
            "RISK": {
              "type": "string",
              "value": "詐騙",
              "valueEn": "scam",
              "desc": "有風險的標記，預設「詐騙」。"
            },
            "SAFE": {
              "type": "string",
              "value": "正常",
              "valueEn": "normal",
              "desc": "正常的標記，預設「正常」。"
            }
          },
          "hidden": true,
          "summary": "改「有風險」和「正常」標記的名稱（暫時隱藏）。",
          "detail": ""
        },
        {
          "opcode": "setThreshold",
          "type": "command",
          "text": "判斷門檻設為 [T]",
          "textEn": "set threshold to [T]",
          "args": {
            "T": {
              "type": "number",
              "value": "0.5",
              "desc": "0～1 之間的數字，超過範圍會改成 0 或 1。"
            }
          },
          "summary": "設定判斷門檻：風險分數 ≥ 門檻就判為疑似詐騙。",
          "detail": "預設 0.5。用 [[setMethod]] 換計算方式時，門檻會自動改成該方式的建議值，要自己調整的話在它後面再放這塊。"
        },
        {
          "opcode": "setMethod",
          "type": "command",
          "text": "計算方式設為 [METHOD]",
          "textEn": "set scoring method to [METHOD]",
          "args": {
            "METHOD": {
              "type": "menu",
              "options": [
                "平均",
                "累加",
                "單純貝氏"
              ],
              "value": "平均",
              "values": [
                "average",
                "noisyOr",
                "bayes"
              ],
              "optionsEn": [
                "average",
                "add up (noisy-OR)",
                "naive Bayes"
              ],
              "valueEn": "average",
              "acceptReporters": true,
              "desc": "平均、累加、單純貝氏。也可以放變數，內容寫選單上的文字（例：「累加」）。"
            }
          },
          "summary": "選擇風險分數的計算方式：平均、累加或單純貝氏。",
          "detail": "- **平均**（預設）：講義的算法，符合的特徵風險值的平均；一個都沒符合是 0。門檻改成 0.5\n- **累加**：1 −（1 − 風險值）×（1 − 風險值）× …，只算符合的特徵。每多符合一個特徵，分數就更高。門檻改成 0.9\n- **單純貝氏**：先看訓練資料裡詐騙的比例，再看每個特徵在詐騙訊息和正常訊息中出現的機率；**沒出現的特徵也算**（沒出現在詐騙訊息常見的特徵，會讓分數變低）。機率用「分子加 1、分母加 2」平滑，避免出現 0。門檻改成 0.5\n\n用 20 則自己出的測試訊息（詐騙、正常各 10 則）比較：平均 10 則詐騙全抓到，但把 6 則正常訊息判成詐騙；累加和單純貝氏都只判錯 1 則正常訊息，詐騙抓到 7 則。\n\n單純貝氏在訓練資料很少時比較不穩，例如只符合一個特徵的詐騙訊息可能判成正常。這時候可以多加訓練訊息或特徵。",
          "tips": "風險值表會顯示目前的計算方式和公式；單純貝氏還會多兩欄「在詐騙訊息出現的機率」「在正常訊息出現的機率」。"
        }
      ]
    },
    {
      "name": "訓練資料與風險值",
      "intro": "加入已經標記好「詐騙」或「正常」的訊息，再用 [[train]] 算出每個特徵的風險值。",
      "blocks": [
        {
          "opcode": "clearData",
          "type": "command",
          "text": "清除訓練資料",
          "textEn": "clear training data",
          "summary": "刪掉所有訓練訊息。",
          "detail": "特徵保留。"
        },
        {
          "opcode": "addMessage",
          "type": "command",
          "text": "加入訓練訊息 [TEXT] 標記 [LABEL]",
          "textEn": "add training message [TEXT] label [LABEL]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "請立即點擊連結",
              "valueEn": "Click the link now",
              "desc": "訊息內容，空白的不會加入。"
            },
            "LABEL": {
              "type": "menu",
              "value": "詐騙",
              "valueEn": "scam",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "標記：選單有「詐騙」「正常」，也可以放變數。和「詐騙」相同（全形半形、大小寫不分）的算有風險，其他都算正常。"
            }
          },
          "summary": "加入一則已經標記好的訓練訊息。",
          "detail": ""
        },
        {
          "opcode": "loadFromSheet",
          "type": "command",
          "text": "從 Google 資料 [DATA] 讀入訓練資料，訊息欄 [TEXTCOL] 標記欄 [LABELCOL]",
          "textEn": "load training data from Google data [DATA] message column [TEXTCOL] label column [LABELCOL]",
          "args": {
            "DATA": {
              "type": "string",
              "value": " ",
              "desc": "放「讀寫 Google 試算表」擴充功能的「讀取的 Google 資料」積木。"
            },
            "TEXTCOL": {
              "type": "string",
              "value": "訊息",
              "valueEn": "message",
              "desc": "訊息那一欄的欄名（第一列的標題）。空白時用第 1 欄。"
            },
            "LABELCOL": {
              "type": "string",
              "value": "標記",
              "valueEn": "label",
              "desc": "標記那一欄的欄名。空白時用第 2 欄。"
            }
          },
          "summary": "把 Google 試算表的資料讀進來當訓練資料。",
          "detail": "會取代目前所有的訓練資料。訊息是空白的那一列略過。欄名比對時全形半形、大小寫、前後空白都不計較。\n\n試算表的寫法：\n\n| 訊息 | 標記 |\n|---|---|\n| 銀行通知您的帳戶異常，請立即點擊連結 | 詐騙 |\n| 明天早上八點在校門口集合 | 正常 |\n\n先用「取得 Google 試算表共用連結 [ ]」讀試算表（試算表要設成知道連結的人都能檢視），再用這塊。找不到欄名時 [[getStatus]] 會列出試算表有哪些欄。",
          "tips": "「讀寫 Google 試算表」擴充功能要另外加入。"
        },
        {
          "opcode": "loadFromLists",
          "type": "command",
          "text": "從清單 [TEXTS] 和標記清單 [LABELS] 讀入訓練資料",
          "textEn": "load training data from list [TEXTS] with labels in list [LABELS]",
          "args": {
            "TEXTS": {
              "type": "menu",
              "value": "訊息",
              "valueEn": "messages",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "放訊息的清單。"
            },
            "LABELS": {
              "type": "menu",
              "value": "標記",
              "valueEn": "labels",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "放標記的清單。"
            }
          },
          "hidden": true,
          "summary": "從兩個 Scratch 清單讀入訓練資料（暫時隱藏）。",
          "detail": ""
        },
        {
          "opcode": "train",
          "type": "command",
          "text": "計算風險值",
          "textEn": "calculate risk values",
          "summary": "依目前的特徵和訓練資料算出每個特徵的風險值。",
          "detail": "風險值 ＝ 符合且是詐騙的則數 ÷ 符合的總則數。沒有任何訓練訊息符合的特徵，風險值是 0。\n\n判斷的積木發現特徵或資料改過時會自己重算，所以這塊不是一定要用；放在「加完資料」的地方，讓程式的步驟和講義一樣比較好懂。"
        },
        {
          "opcode": "dataCount",
          "type": "reporter",
          "text": "訓練訊息數量",
          "textEn": "number of training messages",
          "summary": "目前有幾則訓練訊息。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "dataProp",
          "type": "reporter",
          "text": "第 [N] 則訓練訊息的 [PROP]",
          "textEn": "training message [N] [PROP]",
          "args": {
            "N": {
              "type": "number",
              "value": "1",
              "desc": "第幾則，從 1 開始。"
            },
            "PROP": {
              "type": "menu",
              "value": "text",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "內容、標記，或特徵編號（F1、F2…）。"
            }
          },
          "summary": "第 N 則訓練訊息的內容、標記或某個特徵的值。",
          "detail": "",
          "returns": "內容、標記是文字；選特徵編號時回傳 1（符合）或 0。沒有這一則時是空白。",
          "tips": "搭配 [[dataCount]] 和「重複」積木，可以把所有訓練訊息列到清單裡。"
        },
        {
          "opcode": "riskValue",
          "type": "reporter",
          "text": "特徵 [FEAT] 的風險值",
          "textEn": "risk value of feature [FEAT]",
          "args": {
            "FEAT": {
              "type": "menu",
              "value": "F1",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "特徵編號。"
            }
          },
          "summary": "某個特徵的風險值。",
          "detail": "",
          "returns": "0～1 的數字，四捨五入到小數 4 位。例：範例的 F3 是 0.8。沒有這個特徵時是空白。"
        },
        {
          "opcode": "featureInfo",
          "type": "reporter",
          "text": "特徵 [FEAT] 的 [INFO]",
          "textEn": "feature [FEAT] [INFO]",
          "args": {
            "FEAT": {
              "type": "menu",
              "value": "F1",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "特徵編號。"
            },
            "INFO": {
              "type": "menu",
              "options": [
                "名稱",
                "關鍵字",
                "提醒",
                "符合則數",
                "符合且詐騙的則數"
              ],
              "value": "符合則數",
              "values": [
                "name",
                "keywords",
                "reminder",
                "hit",
                "risky"
              ],
              "optionsEn": [
                "name",
                "keywords",
                "reminder",
                "number of matching messages",
                "number of matching scam messages"
              ],
              "valueEn": "number of matching messages",
              "desc": "名稱、關鍵字、提醒、符合則數、符合且詐騙的則數。"
            }
          },
          "summary": "某個特徵的名稱、關鍵字、提醒或統計數字。",
          "detail": "",
          "returns": "關鍵字用頓號連在一起，例：`連結、網址、點擊`。符合則數、符合且詐騙的則數是數字，例：範例的 F1 是 4 和 3。"
        }
      ]
    },
    {
      "name": "判斷新訊息",
      "intro": "放進一則新訊息，得到判斷結果、風險分數、符合的特徵和提醒。每塊都用目前的特徵、訓練資料、計算方式和門檻當場計算。",
      "blocks": [
        {
          "opcode": "verdict",
          "type": "reporter",
          "text": "[TEXT] 的判斷結果",
          "textEn": "result of [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "請立即點擊連結",
              "valueEn": "Click the link now",
              "desc": "要判斷的訊息。"
            }
          },
          "summary": "判斷一則訊息：疑似詐騙或正常。",
          "detail": "同時會把這則訊息記成「最後判斷的訊息」，風險值表打開時會顯示它每個特徵的 0／1 和計算過程。",
          "returns": "「疑似詐騙」或「正常」。還沒有任何特徵時是空白。"
        },
        {
          "opcode": "isRisky",
          "type": "boolean",
          "text": "[TEXT] 疑似詐騙？",
          "textEn": "[TEXT] is likely scam?",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "請立即點擊連結",
              "valueEn": "Click the link now",
              "desc": "要判斷的訊息。"
            }
          },
          "summary": "訊息是不是疑似詐騙。",
          "detail": "",
          "returns": "是／否。還沒有任何特徵時是否。",
          "tips": "放在「如果…那麼…否則」裡，讓角色做不同的反應。"
        },
        {
          "opcode": "riskScore",
          "type": "reporter",
          "text": "[TEXT] 的風險分數",
          "textEn": "risk score of [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "請立即點擊連結",
              "valueEn": "Click the link now",
              "desc": "要判斷的訊息。"
            }
          },
          "summary": "訊息的風險分數。",
          "detail": "用範例資料：\n\n| 訊息 | 符合 | 平均 | 累加 | 單純貝氏 |\n|---|---|---|---|---|\n| 請立即點擊連結 | F1、F3 | 0.775 | 0.95 | 0.6 |\n| 點擊連結看活動照片 | F1 | 0.75 | 0.75 | 0.1935 |\n| 法院通知：請立即匯款，否則強制執行 | F2、F3、F4 | 0.85 | 1 | 0.9231 |\n| 明天八點在學校門口集合 | 沒有 | 0 | 0 | 0.0672 |\n\n平均和累加在沒有符合任何特徵時是 0；單純貝氏不會剛好是 0，因為「每個特徵都沒出現」本身也是線索。",
          "returns": "0～1 的數字，四捨五入到小數 4 位。"
        },
        {
          "opcode": "matchedFeatures",
          "type": "reporter",
          "text": "[TEXT] 符合的特徵",
          "textEn": "features matched by [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "請立即點擊連結",
              "valueEn": "Click the link now",
              "desc": "要判斷的訊息。"
            }
          },
          "summary": "訊息符合哪些特徵。",
          "detail": "",
          "returns": "特徵編號用頓號連在一起，例：`F1、F3`。一個都沒符合時是空白。"
        },
        {
          "opcode": "reminders",
          "type": "reporter",
          "text": "[TEXT] 的提醒",
          "textEn": "reminders for [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "請立即點擊連結",
              "valueEn": "Click the link now",
              "desc": "要判斷的訊息。"
            }
          },
          "summary": "判斷為疑似詐騙時，符合的特徵的提醒。",
          "detail": "",
          "returns": "提醒用空格連在一起。判斷為正常，或符合的特徵沒有設定提醒時是空白。"
        }
      ]
    },
    {
      "name": "比對工具",
      "intro": "只做關鍵字比對、不算風險，可以用來自己拼出講義的計算步驟。",
      "blocks": [
        {
          "opcode": "featureOf",
          "type": "reporter",
          "text": "[TEXT] 的特徵 [FEAT]",
          "textEn": "[TEXT] feature [FEAT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "請立即點擊連結",
              "valueEn": "Click the link now",
              "desc": "訊息。"
            },
            "FEAT": {
              "type": "menu",
              "value": "F1",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "特徵編號。"
            }
          },
          "summary": "訊息的某個特徵是 1 還是 0。",
          "detail": "",
          "returns": "包含這個特徵任何一個關鍵字是 1，否則是 0。沒有這個特徵時是空白。"
        },
        {
          "opcode": "keywordsFound",
          "type": "reporter",
          "text": "[TEXT] 中特徵 [FEAT] 找到的關鍵字",
          "textEn": "keywords found in [TEXT] for feature [FEAT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "請立即點擊連結",
              "valueEn": "Click the link now",
              "desc": "訊息。"
            },
            "FEAT": {
              "type": "menu",
              "value": "F1",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "特徵編號。"
            }
          },
          "summary": "訊息裡找到這個特徵的哪些關鍵字。",
          "detail": "",
          "returns": "依關鍵字設定的順序，用頓號連在一起，例：「請立即點擊連結」的 F1 是 `連結、點擊`。沒找到是空白。"
        },
        {
          "opcode": "containsAny",
          "type": "boolean",
          "text": "[TEXT] 包含 [KEYWORDS] 其中一個？",
          "textEn": "[TEXT] contains any of [KEYWORDS]?",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "請立即點擊連結",
              "valueEn": "Click the link now",
              "desc": "訊息。"
            },
            "KEYWORDS": {
              "type": "string",
              "value": "連結、網址、點擊",
              "desc": "用頓號、逗號或分號分開的詞。"
            }
          },
          "summary": "訊息有沒有包含其中任何一個詞。",
          "detail": "不需要先設定特徵，比對方式和特徵相同（全形半形、大小寫不分）。可以用來加自己的規則，例如有提到「165」就不算詐騙。",
          "returns": "是／否。"
        }
      ]
    },
    {
      "name": "風險值表與狀態",
      "intro": "",
      "blocks": [
        {
          "opcode": "showTable",
          "type": "command",
          "text": "顯示風險值表",
          "textEn": "show risk table",
          "summary": "開一個視窗顯示風險值表。",
          "detail": "表裡有：\n\n- 每個特徵的名稱、關鍵字、符合則數、詐騙則數、風險值（寫出「3 ÷ 4 = 0.75」）\n- 目前的計算方式和公式、判斷門檻\n- 最後判斷的訊息：每個特徵的 0／1、計算過程、風險分數、判斷結果\n- 每則訓練訊息的特徵 0／1 和標記\n\n視窗開著時，特徵、資料或判斷有變化會自動更新。瀏覽器擋住彈出視窗時，改在 OSEP 頁面上顯示浮動視窗（狀態會說明）。"
        },
        {
          "opcode": "closeTable",
          "type": "command",
          "text": "關閉風險值表",
          "textEn": "close risk table",
          "summary": "關閉風險值表。",
          "detail": ""
        },
        {
          "opcode": "getStatus",
          "type": "reporter",
          "text": "偵測狀態",
          "textEn": "detector status",
          "summary": "擴充功能目前的狀態，或最後一次判斷的結果。",
          "detail": "| 狀態 | 什麼時候 |\n|---|---|\n| 準備好了 | 剛開始、設定特徵之後 |\n| 已載入範例：4 個特徵、10 則訊息 | [[loadSample]] |\n| 已用 10 則訊息計算風險值 | [[train]] |\n| 還沒有特徵：請先設定特徵 | 沒有特徵時判斷或計算 |\n| 還沒有訓練資料 | 沒有訓練訊息時計算 |\n| 從 Google 資料讀入 16 則訓練訊息 | [[loadFromSheet]] 成功 |\n| Google 資料格式不對：請放「讀寫 Google 試算表」的「讀取的 Google 資料」積木 | [[loadFromSheet]] 放了別的東西 |\n| Google 資料裡沒有「訊息」欄（有：…） | 欄名打錯 |\n| 計算方式：累加，判斷門檻改為 0.9 | [[setMethod]] |\n| 疑似詐騙（風險分數 0.775） | 判斷一則訊息之後 |\n| 彈出視窗被擋住，改在本頁顯示 | [[showTable]] 開不了新視窗 |",
          "returns": "文字，見下表。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "判斷一則簡訊",
      "intro": "載入題目的範例，輸入一則簡訊，角色說出判斷結果和風險分數；疑似詐騙時再說出提醒。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "loadSample"
        },
        {
          "use": "showTable"
        },
        {
          "t": "重複無限次",
          "cat": "control",
          "type": "c",
          "body": [
            {
              "t": "詢問 [Q] 並等待",
              "cat": "sensing",
              "args": {
                "Q": "輸入一則簡訊"
              }
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "verdict",
                      "args": {
                        "TEXT": {
                          "t": "詢問的答案",
                          "cat": "sensing",
                          "type": "reporter"
                        }
                      }
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "，風險分數 ",
                        "B": {
                          "use": "riskScore",
                          "args": {
                            "TEXT": {
                              "t": "詢問的答案",
                              "cat": "sensing",
                              "type": "reporter"
                            }
                          }
                        }
                      }
                    }
                  }
                },
                "S": {
                  "num": "3"
                }
              }
            },
            {
              "t": "如果 [C] 那麼",
              "cat": "control",
              "type": "c",
              "args": {
                "C": {
                  "use": "isRisky",
                  "args": {
                    "TEXT": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    }
                  }
                }
              },
              "body": [
                {
                  "t": "說出 [M] 持續 [S] 秒",
                  "cat": "looks",
                  "args": {
                    "M": {
                      "use": "reminders",
                      "args": {
                        "TEXT": {
                          "t": "詢問的答案",
                          "cat": "sensing",
                          "type": "reporter"
                        }
                      }
                    },
                    "S": {
                      "num": "5"
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      "explain": "試試「請立即點擊連結」：符合 F1、F3，風險分數 0.775，疑似詐騙。風險值表會同時顯示這則訊息的計算過程。"
    },
    {
      "title": "自己設定特徵和訓練資料",
      "intro": "不用範例，從零設定兩個特徵、四則訓練訊息，算出風險值後說出來。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "clearFeatures"
        },
        {
          "use": "setFeature",
          "args": {
            "FEAT": {
              "v": "F1",
              "menu": true
            },
            "NAME": "中獎",
            "KEYWORDS": "中獎、領獎"
          }
        },
        {
          "use": "setReminder",
          "args": {
            "FEAT": {
              "v": "F1",
              "menu": true
            },
            "TEXT": "沒有參加的抽獎不會中獎。"
          }
        },
        {
          "use": "setFeature",
          "args": {
            "FEAT": {
              "v": "F2",
              "menu": true
            },
            "NAME": "要求付款",
            "KEYWORDS": "匯款、轉帳、手續費"
          }
        },
        {
          "use": "setReminder",
          "args": {
            "FEAT": {
              "v": "F2",
              "menu": true
            },
            "TEXT": "領獎要先付錢的都是詐騙。"
          }
        },
        {
          "use": "clearData"
        },
        {
          "use": "addMessage",
          "args": {
            "TEXT": "恭喜中獎！請先匯款手續費領獎",
            "LABEL": {
              "v": "詐騙",
              "menu": true
            }
          }
        },
        {
          "use": "addMessage",
          "args": {
            "TEXT": "您的獎金已核准，請轉帳 500 元",
            "LABEL": {
              "v": "詐騙",
              "menu": true
            }
          }
        },
        {
          "use": "addMessage",
          "args": {
            "TEXT": "班上抽獎你中獎了，下課來拿",
            "LABEL": {
              "v": "正常",
              "menu": true
            }
          }
        },
        {
          "use": "addMessage",
          "args": {
            "TEXT": "班費請在週五前轉帳給班長",
            "LABEL": {
              "v": "正常",
              "menu": true
            }
          }
        },
        {
          "use": "train"
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "F1 的風險值：",
                "B": {
                  "use": "riskValue",
                  "args": {
                    "FEAT": {
                      "v": "F1",
                      "menu": true
                    }
                  }
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "F2 的風險值：",
                "B": {
                  "use": "riskValue",
                  "args": {
                    "FEAT": {
                      "v": "F2",
                      "menu": true
                    }
                  }
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "use": "verdict",
              "args": {
                "TEXT": "中獎了！請匯款領獎"
              }
            },
            "S": {
              "num": "2"
            }
          }
        }
      ],
      "explain": "F1 符合 2 則、其中 1 則詐騙，風險值 0.5；F2 符合 3 則（「班費請在週五前轉帳給班長」也有「轉帳」）、其中 2 則詐騙，風險值 0.6667。「中獎了！請匯款領獎」符合 F1、F2，平均 0.5833，疑似詐騙。"
    },
    {
      "title": "比較三種計算方式",
      "intro": "同一則只符合 F1 的訊息，用三種計算方式各判斷一次。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "loadSample"
        },
        {
          "use": "setMethod",
          "args": {
            "METHOD": {
              "v": "平均",
              "menu": true
            }
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "平均：",
                "B": {
                  "use": "riskScore",
                  "args": {
                    "TEXT": "點擊連結看活動照片"
                  }
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        },
        {
          "use": "setMethod",
          "args": {
            "METHOD": {
              "v": "累加",
              "menu": true
            }
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "累加：",
                "B": {
                  "use": "riskScore",
                  "args": {
                    "TEXT": "點擊連結看活動照片"
                  }
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        },
        {
          "use": "setMethod",
          "args": {
            "METHOD": {
              "v": "單純貝氏",
              "menu": true
            }
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "單純貝氏：",
                "B": {
                  "use": "riskScore",
                  "args": {
                    "TEXT": "點擊連結看活動照片"
                  }
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "use": "verdict",
              "args": {
                "TEXT": "點擊連結看活動照片"
              }
            },
            "S": {
              "num": "2"
            }
          }
        }
      ],
      "explain": "依序說出 0.75、0.75、0.1935。平均的門檻是 0.5，所以判成詐騙；累加的門檻是 0.9、單純貝氏的分數低於 0.5，都判成正常。"
    },
    {
      "title": "用 Google 試算表的訓練資料",
      "intro": "在試算表裡寫「訊息」「標記」兩欄，讀進來當訓練資料。特徵用範例的 F1～F4。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "loadSample"
        },
        {
          "t": "取得 Google 試算表共用連結 [U]",
          "color": "#08086E",
          "args": {
            "U": "https://docs.google.com/spreadsheets/d/…"
          }
        },
        {
          "use": "loadFromSheet",
          "args": {
            "DATA": {
              "t": "讀取的 Google 資料",
              "color": "#08086E",
              "type": "reporter"
            },
            "TEXTCOL": "訊息",
            "LABELCOL": "標記"
          }
        },
        {
          "use": "train"
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "use": "getStatus"
            },
            "S": {
              "num": "2"
            }
          }
        },
        {
          "use": "showTable"
        }
      ],
      "explain": "要另外加入「讀寫 Google 試算表」擴充功能，網址換成自己的試算表（共用設成知道連結的人都能檢視）。讀到後說出「從 Google 資料讀入 N 則訓練訊息」。"
    }
  ],
  "faq": [
    {
      "q": "為什麼符合一個特徵就判成詐騙？",
      "a": "平均法只看符合的特徵風險值的平均。範例的 4 個風險值都大於 0.5，所以只要符合任何一個就超過門檻。可以用 [[setMethod]] 換成累加或單純貝氏，或用 [[setThreshold]] 提高門檻。"
    },
    {
      "q": "詐騙訊息被判成正常？",
      "a": "- 看 [[matchedFeatures]]：一個特徵都沒符合時，平均和累加的分數是 0。把這類訊息常用的詞加進關鍵字，或加一個新特徵\n- 用單純貝氏時，只符合一個特徵的訊息分數常常偏低，可以多加訓練訊息"
    },
    {
      "q": "「請不要點擊不明連結」也被當成有連結？",
      "a": "關鍵字比對只看有沒有那幾個字，不懂否定句。可以用 [[containsAny]] 加自己的規則，例如有「不要」「165」就另外處理。"
    },
    {
      "q": "改了特徵或資料，要再按「計算風險值」嗎？",
      "a": "不用。判斷的積木發現特徵或資料改過會自己重算。[[train]] 用來讓程式的步驟和講義一樣。"
    },
    {
      "q": "在舊版找不到這個擴充功能？",
      "a": "目前只在 OSEP 新版。"
    },
    {
      "q": "風險值表沒有跳出來？",
      "a": "瀏覽器擋住彈出視窗時，會改在 OSEP 頁面上顯示浮動視窗，按右上角的「關閉」或用 [[closeTable]] 關掉。允許這個網站的彈出視窗後，就會開在新視窗。"
    }
  ],
  "changelog": [
    {
      "date": "2026-11-27",
      "text": "擴充功能建立（特徵、訓練資料、判斷、風險值表）"
    },
    {
      "date": "2026-11-30",
      "text": "加「從 Google 資料讀入訓練資料」；設定特徵的選單一律列 F1～F8"
    },
    {
      "date": "2026-12-06",
      "text": "加「計算方式設為」（平均／累加／單純貝氏）；建立說明頁"
    }
  ]
});
