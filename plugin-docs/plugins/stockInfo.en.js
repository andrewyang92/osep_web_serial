/*
 * TAIEX extension: English descriptions.
 * Block text, menus and defaults come from plugins/stockInfo.js (synced from the extension source).
 */
OSEP.addText('stockInfo', 'en', {
  tagline: "Look up names and prices of stocks listed in Taiwan by stock code.",
  tags: [
    "Stocks",
    "Data",
    "Taiwan"
  ],
  needs: [
    "Internet"
  ],
  overview: "Enter a stock code to get information published by the Taiwan Stock Exchange; 2330, for example, is TSMC.\n\n> ! **No data at the moment (checked 2026-12-20)**: the extension gets its data through a relay run by its author, and that address now answers \"page not found\", so the block gets no data and the script stops there. Your program is not the problem.\n\n### How to use it\nPick TSE (listed) or OTC, enter the stock code, then pick a field. Outside trading hours (weekdays 9:00–13:30) you see the last trading day.\n\n> Use this for practicing with data, not as a basis for investing.",
  groups: [
    {
      name: "Look up a stock"
    }
  ],
  blocks: {
    realTimeStockData: {
      args: {
        option: "TSE (listed) or OTC. The wrong one finds nothing.",
        code: "The stock code, e.g. 2330.",
        field: "The field to read."
      },
      summary: "Looks up one piece of information about a stock.",
      detail: "The field menu is in Chinese: 公司簡稱 (short name), 公司全名 (full name), 開盤價 (open), 昨日收盤價 (previous close), 最高價 (high), 最低價 (low), 成交價 (price), 成交量 (volume), 累積成交量 (total volume), 交易日期 (date), 交易時間 (time).\n\n> ! The last four items are mismatched: 成交量 gives the total volume, 累積成交量 gives the date, 交易日期 gives the time, and 交易時間 gives nothing.",
      returns: "Text or a number. Returns \"請選擇欄位\" (choose a field) if no field is picked. If the data cannot be reached, the script stops at this block.",
      tips: [
        "Every run goes online, so do not put it in a forever loop; store the result in a variable."
      ]
    }
  },
  examples: [
    {
      title: "Stock helper",
      intro: "Enter a code to hear the company name and price.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          t: "ask [Q] and wait",
          cat: "sensing",
          args: {
            Q: "Which listed stock? Enter its code"
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: "Looking it up…"
          }
        },
        {
          t: "set [V] to [N]",
          cat: "data",
          args: {
            V: {
              v: "name",
              menu: true
            },
            N: {
              use: "realTimeStockData",
              args: {
                option: {
                  v: "TSE",
                  menu: true
                },
                code: {
                  t: "answer",
                  cat: "sensing",
                  type: "reporter"
                },
                field: {
                  v: "公司簡稱",
                  menu: true
                }
              }
            }
          }
        },
        {
          t: "set [V] to [N]",
          cat: "data",
          args: {
            V: {
              v: "price",
              menu: true
            },
            N: {
              use: "realTimeStockData",
              args: {
                option: {
                  v: "TSE",
                  menu: true
                },
                code: {
                  t: "answer",
                  cat: "sensing",
                  type: "reporter"
                },
                field: {
                  v: "成交價",
                  menu: true
                }
              }
            }
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: {
              t: "join [A] [B]",
              cat: "operators",
              args: {
                A: {
                  t: "name",
                  cat: "data",
                  type: "reporter"
                },
                B: {
                  t: "join [A] [B]",
                  cat: "operators",
                  args: {
                    A: " price ",
                    B: {
                      t: "price",
                      cat: "data",
                      type: "reporter"
                    }
                  },
                  type: "reporter"
                }
              },
              type: "reporter"
            }
          }
        }
      ],
      explain: "If it stays at \"Looking it up…\", no data arrived. Until the relay is back, it stops there."
    }
  ],
  faq: [
    {
      q: "Why is there never any data?",
      a: "As of 2026-12-20 the author's relay address no longer works. Also check that TSE / OTC is right."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
