/*
 * 台股資訊 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "stockInfo",
  "name": "台股資訊",
  "nameEn": "TAIEX",
  "author": "TYiC",
  "updated": "2026-12-20",
  "tags": [
    "股票",
    "資料",
    "台灣"
  ],
  "needs": [
    "網路"
  ],
  "categories": [
    "data"
  ],
  "color": {
    "primary": "#2C5862",
    "secondary": "#2C5862",
    "tertiary": "#2C5862"
  },
  "card": "images/stockInfo/card.png",
  "icon": "images/stockInfo/small.png",
  "blockIcon": "",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_stockInfo",
  "tagline": "用股票代碼查台灣上市、上櫃股票的名稱、開盤價、成交價等資訊。",
  "overview": "填入股票代碼，就能查到台灣證券交易所提供的股票資訊，例如 2330 是台積電。\n\n> ! **目前查不到資料（2026-12-20 檢查）**：這個擴充功能要透過作者架設的轉接程式取得資料，那個網址現在回應「找不到網頁」，所以積木拿不到資料，程式會停在那一塊。這不是你的程式寫錯。\n\n### 使用方式\n選「上市」或「上櫃」、填股票代碼、再選要看的欄位。交易時間（平日 9:00～13:30）以外，看到的是最後一個交易日的資料。\n\n> 股票資訊只適合用來練習讀資料，不要拿來當投資的依據。",
  "highlights": [],
  "groups": [
    {
      "name": "查詢股票",
      "intro": "",
      "blocks": [
        {
          "opcode": "realTimeStockData",
          "type": "reporter",
          "text": "即時查詢[option]股票[code]取得[field]",
          "textEn": "Real-time query [option] stock [code] to obtain [field]",
          "args": {
            "option": {
              "type": "menu",
              "options": [
                "上市",
                "上櫃"
              ],
              "value": "上市",
              "values": [
                "1",
                "2"
              ],
              "optionsEn": [
                "TSE",
                "OTC"
              ],
              "valueEn": "TSE",
              "acceptReporters": true,
              "desc": "上市或上櫃。選錯會查不到。"
            },
            "code": {
              "type": "string",
              "value": "2330",
              "desc": "股票代碼，例如 2330。"
            },
            "field": {
              "type": "menu",
              "value": "選擇欄位",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "要看的欄位。"
            }
          },
          "summary": "查一檔股票的某一項資訊。",
          "detail": "欄位選單是中文：公司簡稱、公司全名、開盤價、昨日收盤價、最高價、最低價、成交價、成交量、累積成交量、交易日期、交易時間。\n\n> ! 選單最後四項對應錯了：「成交量」給的是累積成交量，「累積成交量」給的是交易日期，「交易日期」給的是交易時間，「交易時間」沒有資料。",
          "returns": "文字或數字。沒選欄位時回傳「請選擇欄位」；連不到資料時，程式會停在這一塊。",
          "tips": [
            "每次執行都要連網，不要放在「重複無限次」裡一直查；先查好放進變數。"
          ]
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "股票小幫手",
      "intro": "輸入代碼，說出公司名稱和成交價。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "詢問 [Q] 並等待",
          "cat": "sensing",
          "args": {
            "Q": "想查哪一檔上市股票？請輸入代碼"
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": "查詢中…"
          }
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "名稱",
              "menu": true
            },
            "N": {
              "use": "realTimeStockData",
              "args": {
                "option": {
                  "v": "上市",
                  "menu": true
                },
                "code": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                },
                "field": {
                  "v": "公司簡稱",
                  "menu": true
                }
              }
            }
          }
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "價格",
              "menu": true
            },
            "N": {
              "use": "realTimeStockData",
              "args": {
                "option": {
                  "v": "上市",
                  "menu": true
                },
                "code": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                },
                "field": {
                  "v": "成交價",
                  "menu": true
                }
              }
            }
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "args": {
                "A": {
                  "t": "名稱",
                  "cat": "data",
                  "type": "reporter"
                },
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "args": {
                    "A": " 成交價 ",
                    "B": {
                      "t": "價格",
                      "cat": "data",
                      "type": "reporter"
                    }
                  },
                  "type": "reporter"
                }
              },
              "type": "reporter"
            }
          }
        }
      ],
      "explain": "一直停在「查詢中…」就是拿不到資料。轉接服務恢復前，執行會停在這裡。"
    }
  ],
  "faq": [
    {
      "q": "為什麼一直沒有資料？",
      "a": "2026-12-20 檢查時，作者的轉接程式網址已經失效。另外也請確認上市、上櫃有沒有選對。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
