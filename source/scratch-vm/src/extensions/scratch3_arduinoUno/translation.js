// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/* 中英文字（CommonJS，可直接在 Node 測試）；{info}、{p}、{n}、{max} 會換成實際的值 */
const t = (en, zh, cn) => ({'en': en, 'zh-tw': zh, 'zh-cn': cn || zh});

module.exports = {
    title: t('Arduino Uno Upload', 'Arduino Uno 燒錄', 'Arduino Uno 烧录'),

    // 積木
    whenStart: t('when Arduino starts', '當 Arduino 開機', '当 Arduino 开机'),
    digitalWrite: t('set pin [PIN] to [LEVEL]', '腳位 [PIN] 輸出 [LEVEL]', '引脚 [PIN] 输出 [LEVEL]'),
    pwmWrite: t('set brightness of pin [PIN] to [VALUE] (0~255)', '腳位 [PIN] 亮度設為 [VALUE]（0～255）',
        '引脚 [PIN] 亮度设为 [VALUE]（0～255）'),
    waitMs: t('wait [MS] milliseconds', '等待 [MS] 毫秒', '等待 [MS] 毫秒'),
    buttonPressed: t('button on pin [PIN] pressed? wiring [MODE]', '按鈕 [PIN] 被按下？ 接法 [MODE]',
        '按钮 [PIN] 被按下？ 接法 [MODE]'),
    digitalRead: t('digital pin [PIN] value', '數位腳位 [PIN] 的值', '数字引脚 [PIN] 的值'),
    analogRead: t('analog pin [PIN] value', '類比腳位 [PIN] 的值', '模拟引脚 [PIN] 的值'),
    servoWrite: t('servo on pin [PIN] turn to [ANGLE] degrees', '伺服馬達 腳位 [PIN] 轉到 [ANGLE] 度',
        '舵机 引脚 [PIN] 转到 [ANGLE] 度'),
    ultrasonic: t('ultrasonic Trig [TRIG] Echo [ECHO] distance (cm)', '超音波 Trig [TRIG] Echo [ECHO] 的距離（公分）',
        '超声波 Trig [TRIG] Echo [ECHO] 的距离（厘米）'),
    serialPrint: t('serial print [TEXT]', '序列埠輸出 [TEXT]', '串口输出 [TEXT]'),
    upload: t('upload to Arduino', '燒錄到 Arduino', '烧录到 Arduino'),
    showCode: t('show Arduino code', '顯示 Arduino 程式碼', '显示 Arduino 代码'),
    uploadStatus: t('upload status', '燒錄狀態', '烧录状态'),
    defText: t('Hello!', '你好！', '你好！'),

    // 選單
    high: t('high', '高', '高'),
    low: t('low', '低', '低'),
    pullup: t('to GND (built-in pull-up)', '接 GND（內建上拉）', '接 GND（内置上拉）'),
    module: t('button module (pressed = high)', '按鈕模組（按下是高）', '按钮模块（按下是高）'),

    // 狀態
    st_ready: t('not uploaded yet', '還沒燒錄', '还没烧录'),
    st_choose: t('choose the Arduino port…', '請選擇 Arduino 的連接埠…', '请选择 Arduino 的端口…'),
    st_connect: t('connecting…', '正在連線…', '正在连接…'),
    st_write: t('uploading {p}%', '燒錄中 {p}%', '烧录中 {p}%'),
    st_verify: t('checking {p}%', '檢查中 {p}%', '检查中 {p}%'),
    st_done: t('Done! You can unplug the USB cable and power the board by battery.',
        '燒錄完成！可以拔掉電腦，接電池獨立運行', '烧录完成！可以拔掉电脑，接电池独立运行'),
    st_hwOnly: t('Hardware blocks only work after uploading to the Arduino.',
        '這個積木要燒錄到 Arduino 才會動作', '这个积木要烧录到 Arduino 才会动作'),

    // 燒錄錯誤
    fl_noSerial: t('This browser has no Web Serial. Please use Chrome or Edge.',
        '這個瀏覽器不支援 Web Serial，請用 Chrome 或 Edge', '这个浏览器不支持 Web Serial，请用 Chrome 或 Edge'),
    fl_cancelled: t('No port was chosen.', '沒有選擇連接埠', '没有选择端口'),
    fl_busy: t('The port is in use. Close the Arduino IDE, the serial monitor or other connections and try again.',
        '連接埠被占用：請關閉 Arduino IDE、序列埠監看或其他擴充功能的連線再試',
        '端口被占用：请关闭 Arduino IDE、串口监视或其他扩展的连接再试'),
    fl_noSync: t('The Arduino bootloader did not answer. Check that it is an Arduino Uno, try another USB cable, ' +
        'or press RESET on the board and try again.',
    '找不到 Arduino 的燒錄程式：確認是 Arduino Uno、換一條 USB 線，或按一下板子上的 RESET 再試',
    '找不到 Arduino 的烧录程序：确认是 Arduino Uno、换一条 USB 线，或按一下板子上的 RESET 再试'),
    fl_notUno: t('This board is not an Arduino Uno (ATmega328P). Signature: {info}',
        '這塊板子不是 Arduino Uno（ATmega328P），晶片代號 {info}', '这块板子不是 Arduino Uno（ATmega328P），芯片代号 {info}'),
    fl_verify: t('Check after upload failed ({info}). Please upload again.', '燒錄後檢查不一致（{info}），請再燒一次',
        '烧录后检查不一致（{info}），请再烧一次'),
    fl_timeout: t('The Arduino stopped answering. Please upload again.', 'Arduino 沒有回應，請再燒一次',
        'Arduino 没有响应，请再烧一次'),
    fl_protocol: t('The Arduino answered something unexpected. Please upload again.', 'Arduino 的回應不對，請再燒一次',
        'Arduino 的响应不对，请再烧一次'),
    fl_compile: t('There are errors in the blocks. See the red messages in the code panel.',
        '積木有錯，請看程式碼面板的紅字', '积木有错，请看代码面板的红字'),
    fl_other: t('Upload failed: {info}', '燒錄失敗：{info}', '烧录失败：{info}'),

    // 轉換錯誤
    errNoStart: t('No "when Arduino starts" block. Put the program for the Arduino under it.',
        '找不到「當 Arduino 開機」積木：把要燒進 Arduino 的程式接在它下面',
        '找不到「当 Arduino 开机」积木：把要烧进 Arduino 的程序接在它下面'),
    errMultiStart: t('Only one "when Arduino starts" block is allowed.', '只能有一個「當 Arduino 開機」積木',
        '只能有一个「当 Arduino 开机」积木'),
    errBlock: t('This block cannot run on the Arduino: {info}', '這個積木不能在 Arduino 上執行：{info}',
        '这个积木不能在 Arduino 上执行：{info}'),
    errText: t('Only numbers can go here (got "{info}").', '這裡只能放數字（目前是「{info}」）',
        '这里只能放数字（目前是「{info}」）'),
    errVar: t('Variable problem.', '變數有問題', '变量有问题'),
    errServoPin: t('Type the servo pin as a number.', '伺服馬達的腳位要直接填數字', '舵机的引脚要直接填数字'),
    errPin: t('Pin {info} cannot be used (Uno: 2~13, A0~A5 are 14~19).', '腳位 {info} 不能用（Uno 是 2～13，A0～A5 是 14～19）',
        '引脚 {info} 不能用（Uno 是 2～13，A0～A5 是 14～19）'),
    errTooBig: t('The program is too big for the Arduino.', '程式太大，放不進 Arduino', '程序太大，放不进 Arduino'),
    errTooManyVars: t('Too many variables and repeat loops (max 100).', '變數和重複積木太多（最多 100 個）',
        '变量和重复积木太多（最多 100 个）'),

    // 程式碼面板
    pTitle: t('Arduino code', 'Arduino 程式碼', 'Arduino 代码'),
    pToggle: t('Arduino code', 'Arduino 程式碼', 'Arduino 代码'),
    pUpload: t('Upload', '燒錄', '烧录'),
    pDownload: t('Download .ino', '下載 .ino', '下载 .ino'),
    pCopy: t('Copy', '複製', '复制'),
    pCopied: t('Copied', '已複製', '已复制'),
    pMonitor: t('Serial monitor', '序列埠監看', '串口监视'),
    pClose: t('Close', '關閉', '关闭'),
    pSize: t('program {n} / {max} bytes', '程式 {n} / {max} 位元組', '程序 {n} / {max} 字节'),
    pErrors: t('Fix these blocks first:', '請先修正這些積木：', '请先修正这些积木：'),
    pErrHint: t('(click a message to highlight the block)', '（點紅字可以讓積木發光）', '（点红字可以让积木发光）'),
    mConnect: t('Connect', '連線', '连接'),
    mDisconnect: t('Disconnect', '中斷', '断开'),
    mClear: t('Clear', '清除', '清除'),
    mHint: t('Connecting restarts the Arduino program. Speed 9600.', '連線時 Arduino 程式會重新開始（速度 9600）',
        '连接时 Arduino 程序会重新开始（速度 9600）'),
    mConnected: t('connected', '已連線', '已连接'),
    mClosed: t('not connected', '未連線', '未连接')
};
