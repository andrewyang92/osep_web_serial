// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/*
 * OSEP「Arduino Uno 燒錄」直譯韌體（ATmega328P、16 MHz）
 *
 * 只用 avr-libc（不用 Arduino 核心、Servo 函式庫），整個擴充功能維持 BSD-3-Clause。
 * 學生的積木程式由瀏覽器編成指令碼，和這個韌體合成一個 .hex，經 Uno 的 Optiboot 燒進快閃記憶體：
 *   0x0000 ～ 0x2FFF  這個韌體
 *   0x3000 ～ 0x7DFF  指令碼（PROG_ADDR，格式見 uno-bytecode.js）
 *   0x7E00 ～         Optiboot（不動）
 * 燒完拔掉電腦也能獨立運行。各指令的行為必須和 uno-cgen.js 產生的 Arduino C 程式一致。
 *
 * 編譯：node build-fw.js（產生 ../fw-hex.js）
 */
#include <avr/io.h>
#include <avr/interrupt.h>
#include <avr/pgmspace.h>
#include <util/delay.h>
#include <math.h>
#include <string.h>
#include <stdint.h>

#define PROG_ADDR 0x3000u
#define HEADER_LEN 10u
#define FW_VERSION 1
#define STACK_MAX 32
#define VAR_MAX 100
#define SERVO_MAX 8

/* ---------- 指令（和 uno-bytecode.js 的 OP 一致） ---------- */
enum {
    OP_HALT = 0x00, OP_PUSH = 0x01, OP_LOAD = 0x02, OP_STORE = 0x03, OP_POP = 0x04,
    OP_ADD = 0x10, OP_SUB, OP_MUL, OP_DIV, OP_MOD, OP_NEG, OP_LT, OP_GT, OP_EQ,
    OP_AND, OP_OR, OP_NOT, OP_RANDOM, OP_ROUND, OP_MATH,
    OP_JMP = 0x20, OP_JZ = 0x21,
    OP_DELAY = 0x30, OP_DWRITE, OP_PWM, OP_DREAD, OP_AREAD, OP_BUTTON, OP_SERVO, OP_ULTRA,
    OP_PNUM = 0x40, OP_PSTR, OP_PNL
};

/* ---------- 時間（Timer0，和 Arduino 一樣：快速 PWM、除頻 64，每 4 us 一格、1.024 ms 溢位一次） ---------- */
static volatile uint32_t t0_ovf = 0;

ISR(TIMER0_OVF_vect) {
    t0_ovf++;
}

static uint32_t micros(void) {
    uint8_t s = SREG;
    cli();
    uint32_t m = t0_ovf;
    uint8_t t = TCNT0;
    if ((TIFR0 & _BV(TOV0)) && (t < 255)) m++;
    SREG = s;
    return ((m << 8) + t) * 4;
}

static void delay_ms(uint32_t ms) {
    uint32_t start = micros();
    while (ms > 0) {
        while (ms > 0 && (micros() - start) >= 1000) {
            ms--;
            start += 1000;
        }
    }
}

/* ---------- 腳位 ---------- */
/* 0～7 = PORTD、8～13 = PORTB、14～19（A0～A5）= PORTC */
static volatile uint8_t *pin_port(uint8_t p) {
    if (p < 8) return &PORTD;
    if (p < 14) return &PORTB;
    return &PORTC;
}
static volatile uint8_t *pin_ddr(uint8_t p) {
    if (p < 8) return &DDRD;
    if (p < 14) return &DDRB;
    return &DDRC;
}
static volatile uint8_t *pin_in(uint8_t p) {
    if (p < 8) return &PIND;
    if (p < 14) return &PINB;
    return &PINC;
}
static uint8_t pin_mask(uint8_t p) {
    if (p < 8) return _BV(p);
    if (p < 14) return _BV(p - 8);
    return _BV(p - 14);
}

static uint8_t servo_mode = 0; /* Timer1 用在伺服馬達時，腳位 9、10 不能 PWM（和 Arduino Servo 一樣） */

static void pwm_off(uint8_t p) {
    switch (p) {
    case 3: TCCR2A &= ~_BV(COM2B1); break;
    case 5: TCCR0A &= ~_BV(COM0B1); break;
    case 6: TCCR0A &= ~_BV(COM0A1); break;
    case 9: if (!servo_mode) TCCR1A &= ~_BV(COM1A1); break;
    case 10: if (!servo_mode) TCCR1A &= ~_BV(COM1B1); break;
    case 11: TCCR2A &= ~_BV(COM2A1); break;
    }
}

static void pin_write(uint8_t p, uint8_t v) {
    volatile uint8_t *port = pin_port(p);
    uint8_t m = pin_mask(p);
    uint8_t s = SREG;
    cli();
    if (v) *port |= m; else *port &= ~m;
    SREG = s;
}

static void set_output(uint8_t p) {
    uint8_t s = SREG;
    cli();
    *pin_ddr(p) |= pin_mask(p);
    SREG = s;
}

static void set_input(uint8_t p, uint8_t pullup) {
    uint8_t s = SREG;
    cli();
    *pin_ddr(p) &= ~pin_mask(p);
    if (pullup) *pin_port(p) |= pin_mask(p); else *pin_port(p) &= ~pin_mask(p);
    SREG = s;
}

static uint8_t pin_read(uint8_t p) {
    return (*pin_in(p) & pin_mask(p)) ? 1 : 0;
}

static void digital_write(uint8_t p, uint8_t v) {
    set_output(p);
    pwm_off(p);
    pin_write(p, v);
}

static void analog_write(uint8_t p, int16_t v) {
    if (v < 0) v = 0;
    if (v > 255) v = 255;
    set_output(p);
    if (v == 0) { digital_write(p, 0); return; }
    if (v == 255) { digital_write(p, 1); return; }
    switch (p) {
    case 3: TCCR2A |= _BV(COM2B1); OCR2B = v; return;
    case 5: TCCR0A |= _BV(COM0B1); OCR0B = v; return;
    case 6: TCCR0A |= _BV(COM0A1); OCR0A = v; return;
    case 9: if (!servo_mode) { TCCR1A |= _BV(COM1A1); OCR1A = v; return; } break;
    case 10: if (!servo_mode) { TCCR1A |= _BV(COM1B1); OCR1B = v; return; } break;
    case 11: TCCR2A |= _BV(COM2A1); OCR2A = v; return;
    }
    digital_write(p, v >= 128); /* 不是 PWM 腳位：和 Arduino 的 analogWrite 一樣 */
}

static uint16_t analog_read(uint8_t ch) {
    ADMUX = _BV(REFS0) | (ch & 0x07);
    ADCSRA = _BV(ADEN) | _BV(ADPS2) | _BV(ADPS1) | _BV(ADPS0);
    ADCSRA |= _BV(ADSC);
    while (ADCSRA & _BV(ADSC)) {}
    return ADC;
}

/* ---------- 伺服馬達（Timer1，0.5 us 一格，20 ms 一個週期，和 Arduino Servo 的作法相同） ---------- */
typedef struct {
    volatile uint8_t *port;
    uint8_t mask;
    uint8_t pin;
    volatile uint16_t ticks;
} servo_t;
static servo_t servos[SERVO_MAX];
static volatile uint8_t servo_count = 0;
static volatile int8_t servo_ch = -1;

ISR(TIMER1_COMPA_vect) {
    if (servo_ch < 0) {
        TCNT1 = 0;
    } else if (servo_ch < servo_count) {
        *servos[servo_ch].port &= ~servos[servo_ch].mask;
    }
    servo_ch++;
    if (servo_ch < servo_count) {
        *servos[servo_ch].port |= servos[servo_ch].mask;
        OCR1A = TCNT1 + servos[servo_ch].ticks;
    } else {
        uint16_t now = TCNT1;
        OCR1A = (now + 4 < 40000u) ? 40000u : now + 4;
        servo_ch = -1;
    }
}

static void servo_write(uint8_t p, float angle) {
    if (angle < 0) angle = 0;
    if (angle > 180) angle = 180;
    uint16_t us = (uint16_t)(544 + (long)(angle) * (2400 - 544) / 180);
    uint16_t ticks = us * 2;
    uint8_t i;
    for (i = 0; i < servo_count; i++) {
        if (servos[i].pin == p) break;
    }
    if (i == servo_count) {
        if (servo_count >= SERVO_MAX) return;
        pwm_off(p);
        set_output(p);
        pin_write(p, 0);
        servos[i].port = pin_port(p);
        servos[i].mask = pin_mask(p);
        servos[i].pin = p;
        servos[i].ticks = ticks;
        uint8_t s = SREG;
        cli();
        servo_count++;
        if (!servo_mode) {
            servo_mode = 1;
            TCCR1A = 0;
            TCCR1B = _BV(CS11); /* 除頻 8 → 0.5 us */
            TCNT1 = 0;
            servo_ch = -1;
            OCR1A = 100;
            TIFR1 = _BV(OCF1A);
            TIMSK1 |= _BV(OCIE1A);
        }
        SREG = s;
        return;
    }
    uint8_t s = SREG;
    cli();
    servos[i].ticks = ticks;
    SREG = s;
}

/* ---------- 超音波（HC-SR04）：和 pulseIn(echo, HIGH, 30000) / 58.0 一樣，逾時回傳 0 ---------- */
static float ultrasonic_cm(uint8_t trig, uint8_t echo) {
    pwm_off(trig);
    set_output(trig);
    set_input(echo, 0);
    pin_write(trig, 0);
    _delay_us(2);
    pin_write(trig, 1);
    _delay_us(10);
    pin_write(trig, 0);
    uint32_t start = micros();
    while (pin_read(echo)) {           /* 等上一個脈衝結束 */
        if (micros() - start >= 30000) return 0;
    }
    while (!pin_read(echo)) {          /* 等脈衝開始 */
        if (micros() - start >= 30000) return 0;
    }
    uint32_t t0 = micros();
    while (pin_read(echo)) {           /* 量脈衝長度 */
        if (micros() - start >= 30000) return 0;
    }
    return (float)(micros() - t0) / 58.0f;
}

/* ---------- 序列埠（9600 bps，和產生的 C 程式的 Serial.begin(9600) 一樣） ---------- */
static void uart_init(void) {
    UCSR0A = _BV(U2X0);
    UBRR0 = 207;
    UCSR0B = _BV(TXEN0);
    UCSR0C = _BV(UCSZ01) | _BV(UCSZ00);
}
static void uart_put(char c) {
    while (!(UCSR0A & _BV(UDRE0))) {}
    UDR0 = c;
}
static void uart_ulong(uint32_t v) {
    char buf[11];
    uint8_t n = 0;
    do { buf[n++] = '0' + (v % 10); v /= 10; } while (v);
    while (n) uart_put(buf[--n]);
}
/* 數字格式：整數不帶小數點；否則最多 4 位小數、去掉尾端的 0（和 C 程式的 osepPrint 一樣） */
static void print_num(float x) {
    if (isnan(x)) { uart_put('N'); uart_put('a'); uart_put('N'); return; }
    if (x < 0) { uart_put('-'); x = -x; }
    if (isinf(x) || x >= 4.0e9f) {
        const char *s = "Infinity";
        while (*s) uart_put(*s++);
        return;
    }
    uint32_t ip = (uint32_t)x;
    uint32_t fr = (uint32_t)((x - (float)ip) * 10000.0f + 0.5f);
    if (fr >= 10000) { ip++; fr -= 10000; }
    uart_ulong(ip);
    if (fr) {
        char d[4];
        uint8_t i, n = 4;
        for (i = 0; i < 4; i++) { d[3 - i] = '0' + (fr % 10); fr /= 10; }
        while (n > 0 && d[n - 1] == '0') n--;
        uart_put('.');
        for (i = 0; i < n; i++) uart_put(d[i]);
    }
}

/* ---------- 亂數（xorshift32） ---------- */
static uint32_t rng = 2463534242u;
static uint32_t rand32(void) {
    rng ^= rng << 13;
    rng ^= rng >> 17;
    rng ^= rng << 5;
    return rng;
}
/* 和 Scratch 一樣：兩個都是整數時取整數（含兩端），否則取小數 */
static float random_between(float a, float b) {
    if (a > b) { float t = a; a = b; b = t; }
    if (floor(a) == a && floor(b) == b) {
        uint32_t span = (uint32_t)(b - a) + 1;
        return a + (float)(rand32() % span);
    }
    return a + (b - a) * ((float)(rand32() >> 8) / 16777216.0f);
}

/* Scratch 的餘數：結果的正負號跟除數一樣 */
static float scratch_mod(float a, float b) {
    float r = fmod(a, b);
    if (r != 0 && ((r < 0) != (b < 0))) r += b;
    return r;
}

static float round6(float r) {
    return floor(r * 1000000.0f + 0.5f) / 1000000.0f;
}

static float math_op(uint8_t k, float x) {
    switch (k) {
    case 0: return fabs(x);
    case 1: return floor(x);
    case 2: return ceil(x);
    case 3: return sqrt(x);
    case 4: return round6(sin(x * (float)M_PI / 180.0f));
    case 5: return round6(cos(x * (float)M_PI / 180.0f));
    case 6: return tan(x * (float)M_PI / 180.0f);
    case 7: return asin(x) * 180.0f / (float)M_PI;
    case 8: return acos(x) * 180.0f / (float)M_PI;
    case 9: return atan(x) * 180.0f / (float)M_PI;
    case 10: return log(x);
    case 11: return log10(x);
    case 12: return exp(x);
    case 13: return pow(10.0f, x);
    }
    return 0;
}

/* ---------- 直譯器 ---------- */
static float stack[STACK_MAX];
static uint8_t sp = 0;
static float vars[VAR_MAX];

static void push(float v) { if (sp < STACK_MAX) stack[sp++] = v; }
static float pop(void) { return sp ? stack[--sp] : 0; }

static uint8_t code_u8(uint16_t pc) { return pgm_read_byte(PROG_ADDR + HEADER_LEN + pc); }
static uint16_t code_u16(uint16_t pc) { return code_u8(pc) | ((uint16_t)code_u8(pc + 1) << 8); }
static float code_f32(uint16_t pc) {
    float f;
    memcpy_P(&f, (const void *)(PROG_ADDR + HEADER_LEN + pc), 4);
    return f;
}

static uint8_t valid_pin(float p) { return p >= 0 && p <= 19; }

static void run(uint16_t len) {
    uint16_t pc = 0;
    while (pc < len) {
        uint8_t op = code_u8(pc++);
        float a, b;
        switch (op) {
        case OP_HALT: return;
        case OP_PUSH: push(code_f32(pc)); pc += 4; break;
        case OP_LOAD: push(vars[code_u8(pc++)]); break;
        case OP_STORE: vars[code_u8(pc++)] = pop(); break;
        case OP_POP: pop(); break;
        case OP_ADD: b = pop(); a = pop(); push(a + b); break;
        case OP_SUB: b = pop(); a = pop(); push(a - b); break;
        case OP_MUL: b = pop(); a = pop(); push(a * b); break;
        case OP_DIV: b = pop(); a = pop(); push(a / b); break;
        case OP_MOD: b = pop(); a = pop(); push(scratch_mod(a, b)); break;
        case OP_NEG: push(-pop()); break;
        case OP_LT: b = pop(); a = pop(); push(a < b); break;
        case OP_GT: b = pop(); a = pop(); push(a > b); break;
        case OP_EQ: b = pop(); a = pop(); push(a == b); break;
        case OP_AND: b = pop(); a = pop(); push(a != 0 && b != 0); break;
        case OP_OR: b = pop(); a = pop(); push(a != 0 || b != 0); break;
        case OP_NOT: push(pop() == 0); break;
        case OP_RANDOM: b = pop(); a = pop(); push(random_between(a, b)); break;
        case OP_ROUND: push(floor(pop() + 0.5f)); break;
        case OP_MATH: push(math_op(code_u8(pc++), pop())); break;
        case OP_JMP: pc = code_u16(pc); break;
        case OP_JZ: if (pop() == 0) pc = code_u16(pc); else pc += 2; break;
        case OP_DELAY: a = pop(); if (a > 0) delay_ms((uint32_t)a); break;
        case OP_DWRITE: b = pop(); a = pop(); if (valid_pin(a)) digital_write((uint8_t)a, b != 0); break;
        case OP_PWM: b = pop(); a = pop(); if (valid_pin(a)) analog_write((uint8_t)a, (int16_t)b); break;
        case OP_DREAD:
            a = pop();
            if (valid_pin(a)) { set_input((uint8_t)a, 0); push(pin_read((uint8_t)a)); } else push(0);
            break;
        case OP_AREAD:
            a = pop();
            push((a >= 0 && a <= 5) ? analog_read((uint8_t)a) : 0);
            break;
        case OP_BUTTON:
            b = pop(); a = pop();
            if (valid_pin(a)) {
                uint8_t pull = (b == 0);
                set_input((uint8_t)a, pull);
                if (pull) _delay_us(5);
                uint8_t v = pin_read((uint8_t)a);
                push(pull ? !v : v);
            } else push(0);
            break;
        case OP_SERVO: b = pop(); a = pop(); if (valid_pin(a)) servo_write((uint8_t)a, b); break;
        case OP_ULTRA:
            b = pop(); a = pop();
            push((valid_pin(a) && valid_pin(b)) ? ultrasonic_cm((uint8_t)a, (uint8_t)b) : 0);
            break;
        case OP_PNUM: print_num(pop()); break;
        case OP_PSTR: {
            uint8_t n = code_u8(pc++);
            while (n--) uart_put((char)code_u8(pc++));
            break;
        }
        case OP_PNL: uart_put('\r'); uart_put('\n'); break;
        default: return; /* 不認得的指令：停止 */
        }
    }
}

int main(void) {
    /* Timer0：快速 PWM、除頻 64（millis、腳位 5、6 的 PWM） */
    TCCR0A = _BV(WGM01) | _BV(WGM00);
    TCCR0B = _BV(CS01) | _BV(CS00);
    TIMSK0 = _BV(TOIE0);
    /* Timer1：8 位元相位正確 PWM、除頻 64（腳位 9、10） */
    TCCR1A = _BV(WGM10);
    TCCR1B = _BV(CS11) | _BV(CS10);
    /* Timer2：相位正確 PWM、除頻 64（腳位 3、11） */
    TCCR2A = _BV(WGM20);
    TCCR2B = _BV(CS22);
    /* Optiboot 結束後 UART 可能還開著，重新設定 */
    UCSR0B = 0;
    uart_init();
    sei();

    /* 亂數種子：A5 的雜訊 */
    uint8_t i;
    for (i = 0; i < 16; i++) rng = (rng << 1) ^ analog_read(5) ^ (rng >> 31);
    if (!rng) rng = 2463534242u;

    for (i = 0; i < VAR_MAX; i++) vars[i] = 0;
    if (pgm_read_byte(PROG_ADDR) == 'O' && pgm_read_byte(PROG_ADDR + 1) == 'S' &&
        pgm_read_byte(PROG_ADDR + 2) == 'E' && pgm_read_byte(PROG_ADDR + 3) == 'P' &&
        pgm_read_byte(PROG_ADDR + 4) == FW_VERSION) {
        uint16_t len = pgm_read_byte(PROG_ADDR + 6) | ((uint16_t)pgm_read_byte(PROG_ADDR + 7) << 8);
        uint16_t sum = pgm_read_byte(PROG_ADDR + 8) | ((uint16_t)pgm_read_byte(PROG_ADDR + 9) << 8);
        uint16_t s = 0, k;
        for (k = 0; k < len; k++) s += code_u8(k);
        if (s == sum && len <= 0x7E00u - PROG_ADDR - HEADER_LEN) run(len);
    }
    for (;;) {}
    return 0;
}
