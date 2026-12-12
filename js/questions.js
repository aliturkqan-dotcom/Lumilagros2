import { EXTRA } from "./qextra.js";
/* Şagirdlərin hazırladığı suallar (müəllim təsdiqləyib). Hər sualın müəllifi göstərilir. */
export const QB=[
{
"id": 1,
"au": "Emil Səfəraliyev",
"tp": "T",
"tx": "x² − 7x + 12 = 0 tənliyinin köklərini tapın.",
"fg": "",
"o": [
"−3; 4",
"3; −4",
"−3; −4",
"3; 4"
],
"c": 3,
"h": "Vyet teoremi: x₁ + x₂ = 7, x₁ · x₂ = 12 → 3 və 4. Yoxlama: (x − 3)(x − 4) = x² − 7x + 12."
},
{
"id": 3,
"au": "Emil Səfəraliyev",
"tp": "K",
"tx": "√144 − √49 = ?",
"fg": "",
"o": [
"6",
"8",
"7",
"5"
],
"c": 3,
"h": "12 − 7 = 5."
},
{
"id": 4,
"au": "Emil Səfəraliyev",
"tp": "K",
"tx": "√75 − √12 + √27 = ?",
"fg": "",
"o": [
"5√3",
"6√3",
"7",
"8"
],
"c": 1,
"h": "√75 = 5√3, √12 = 2√3, √27 = 3√3 → (5 − 2 + 3)√3 = 6√3."
},
{
"id": 5,
"au": "Dilşad Zülfüqarova",
"tp": "F",
"tx": "240 ədədinin 35%-ni tapın.",
"fg": "",
"o": [
"90",
"84",
"74",
"66"
],
"c": 1,
"h": "240 · 35 / 100 = 84."
},
{
"id": 6,
"au": "Dilşad Zülfüqarova",
"tp": "F",
"tx": "a ədədi b-nin 20%-dir. b ədədi a-nın neçə faizidir?",
"fg": "",
"o": [
"455",
"300",
"500",
"550"
],
"c": 2,
"h": "a = 0,2 · b → b = 5a → b, a-nın 500%-dir."
},
{
"id": 7,
"au": "Mircavad Abbasov",
"tp": "T",
"tx": "x² − 9x + 14 = 0 tənliyinin köklərini tapın.",
"fg": "",
"o": [
"x₁ = −7, x₂ = −2",
"x₁ = 7, x₂ = 2",
"x₁ = 5, x₂ = 3",
"x₁ = −5, x₂ = −3"
],
"c": 1,
"h": "(x − 7)(x − 2) = 0 → x₁ = 7, x₂ = 2 (cəm 9, hasil 14)."
},
{
"id": 8,
"au": "Mircavad Abbasov",
"tp": "T",
"tx": "n² + n − 132 = 0 tənliyində n-in qiymətlərinin hasilini tapın.",
"fg": "",
"o": [
"144",
"−156",
"−132",
"156"
],
"c": 2,
"h": "n₁ = −12, n₂ = 11 (cəm −1, hasil −132). Hasil = −132."
},
{
"id": 9,
"au": "Zəhra Cəlilova",
"tp": "K",
"tx": "−4√3 vuruğunu kök altına salın.",
"fg": "",
"o": [
"−√48",
"√48",
"−√12",
"√12"
],
"c": 0,
"h": "−4√3 = −√(16 · 3) = −√48."
},
{
"id": 10,
"au": "Zəhra Cəlilova",
"tp": "K",
"tx": "√58, 6√2, 3√3, 2√11 ədədlərini artan sıra ilə düzün.",
"fg": "",
"o": [
"3√3, 2√11, √58, 6√2",
"2√11, √58, 6√2, 3√3",
"√58, 6√2, 3√3, 2√11",
"6√2, √58, 2√11, 3√3"
],
"c": 0,
"h": "Hamısını kök altına salırıq: 3√3 = √27, 2√11 = √44, 6√2 = √72, √58. √27 < √44 < √58 < √72."
},
{
"id": 11,
"au": "Zəhra Cəlilova",
"tp": "K",
"tx": "3/√7 kəsrini irrasionallıqdan azad edin.",
"fg": "",
"o": [
"√7 / 7",
"2√7 / 7",
"3√7 / 7",
"2√7 / 3"
],
"c": 2,
"h": "3/√7 · √7/√7 = 3√7 / 7."
},
{
"id": 12,
"au": "Zəhra Cəlilova",
"tp": "P",
"tx": "Şəkildəki düzbucaqlı üçbucaqda x-i tapın.",
"fg": "<svg width=\"190\" height=\"140\" viewBox=\"0 0 190 140\"><polygon points=\"20,10 20,110 95,110\" fill=\"#f4f1ff\" stroke=\"#3b2a8a\" stroke-width=\"2\"/><rect x=\"20\" y=\"98\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"#3b2a8a\" stroke-width=\"1.5\"/><text x=\"6\" y=\"65\" font-size=\"15\" text-anchor=\"middle\" fill=\"#111\">8</text><text x=\"57\" y=\"130\" font-size=\"15\" text-anchor=\"middle\" fill=\"#111\">6</text><text x=\"71\" y=\"56\" font-size=\"15\" text-anchor=\"middle\" fill=\"#111\">x</text></svg>",
"o": [
"10",
"7",
"5",
"8"
],
"c": 0,
"h": "x² = 8² + 6² = 64 + 36 = 100 → x = 10."
},
{
"id": 13,
"au": "Mircavad Abbasov",
"tp": "T",
"tx": "x³ + 8x² + 15x ifadəsini vuruqlara ayırın.",
"fg": "",
"o": [
"x(x + 5)(x + 3)",
"(x + 5)(x + 3)",
"x(x + 6)(x + 2)",
"x(x + 5)(x + 7)"
],
"c": 0,
"h": "Ortaq vuruq x: x(x² + 8x + 15) = x(x + 3)(x + 5)."
},
{
"id": 14,
"au": "Mircavad Abbasov",
"tp": "K",
"tx": "√36 + √121 ifadəsinin qiymətini hesablayın.",
"fg": "",
"o": [
"17",
"15",
"14",
"16"
],
"c": 0,
"h": "6 + 11 = 17."
},
{
"id": 15,
"au": "Dilşad Zülfüqarova",
"tp": "T",
"tx": "x² + 7x + 12 = 0 tənliyinin köklərini tapın.",
"fg": "",
"o": [
"−4; −3",
"−7; −3",
"−3; −12",
"−7; −2"
],
"c": 0,
"h": "(x + 4)(x + 3) = 0 → x₁ = −4, x₂ = −3 (cəm −7, hasil 12)."
},
{
"id": 16,
"au": "Dilşad Zülfüqarova",
"tp": "T",
"tx": "2x² − 5x − 3 = 0 tənliyinin köklərini tapın.",
"fg": "",
"o": [
"−0,7; 3,5",
"1; 4",
"2; −4",
"−0,5; 3"
],
"c": 3,
"h": "D = (−5)² − 4 · 2 · (−3) = 49; x = (5 ± 7) / 4 → x₁ = 3, x₂ = −0,5."
},
{
"id": 17,
"au": "Mircavad Abbasov",
"tp": "K",
"tx": "4√48 + 6√75 ifadəsini sadələşdirin.",
"fg": "",
"o": [
"50√3",
"46√3",
"10√3",
"48√3"
],
"c": 1,
"h": "4√48 = 4 · 4√3 = 16√3; 6√75 = 6 · 5√3 = 30√3; cəmi 46√3."
},
{
"id": 18,
"au": "Mircavad Abbasov",
"tp": "K",
"tx": "(√169 · 6) / (√17 + 2) ifadəsini sadələşdirin.",
"fg": "",
"o": [
"12√17 − 6",
"15√17 − 2",
"6√17 − 12",
"5√15 − 3"
],
"c": 2,
"h": "√169 = 13; 6/(√17 + 2) = 6(√17 − 2) / (17 − 4) = 6(√17 − 2) / 13. Hasil: 13 · 6(√17 − 2) / 13 = 6√17 − 12."
},
{
"id": 19,
"au": "Dilşad Zülfüqarova",
"tp": "P",
"tx": "Katetləri 6 sm və 8 sm olan düzbucaqlı üçbucağın hipotenuzu neçə sm-dir?",
"fg": "<svg width=\"190\" height=\"140\" viewBox=\"0 0 190 140\"><polygon points=\"20,35 20,110 120,110\" fill=\"#f4f1ff\" stroke=\"#3b2a8a\" stroke-width=\"2\"/><rect x=\"20\" y=\"98\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"#3b2a8a\" stroke-width=\"1.5\"/><text x=\"6\" y=\"77\" font-size=\"15\" text-anchor=\"middle\" fill=\"#111\">6</text><text x=\"70\" y=\"130\" font-size=\"15\" text-anchor=\"middle\" fill=\"#111\">8</text><text x=\"84\" y=\"68\" font-size=\"15\" text-anchor=\"middle\" fill=\"#111\">x</text></svg>",
"o": [
"15",
"11",
"12",
"10"
],
"c": 3,
"h": "6² + 8² = 100 → hipotenuz 10 sm (3-4-5 üçbucağının 2 mislidir)."
},
{
"id": 20,
"au": "Dilşad Zülfüqarova",
"tp": "P",
"tx": "Hipotenuzu 25, katetlərindən biri 20 olan düzbucaqlı üçbucağın digər katetini tapın.",
"fg": "<svg width=\"190\" height=\"140\" viewBox=\"0 0 190 140\"><polygon points=\"20,35 20,110 120,110\" fill=\"#f4f1ff\" stroke=\"#3b2a8a\" stroke-width=\"2\"/><rect x=\"20\" y=\"98\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"#3b2a8a\" stroke-width=\"1.5\"/><text x=\"6\" y=\"77\" font-size=\"15\" text-anchor=\"middle\" fill=\"#111\">x</text><text x=\"70\" y=\"130\" font-size=\"15\" text-anchor=\"middle\" fill=\"#111\">20</text><text x=\"84\" y=\"68\" font-size=\"15\" text-anchor=\"middle\" fill=\"#111\">25</text></svg>",
"o": [
"14",
"15",
"10",
"25"
],
"c": 1,
"h": "x² = 25² − 20² = 625 − 400 = 225 → x = 15."
},
{
"id": 27,
"au": "Emil Səfəraliyev",
"tp": "K",
"tx": "a < 0 olarsa, √(9a²) − √((a − 3)²) ifadəsini sadələşdirin.",
"fg": "",
"o": [
"−2a − 3",
"4a − 3",
"−2a + 3",
"2a + 3"
],
"c": 0,
"h": "a < 0 → √(9a²) = |3a| = −3a; a − 3 < 0 → √((a−3)²) = |a − 3| = 3 − a. Nəticə: −3a − (3 − a) = −2a − 3."
},
{
"id": 28,
"au": "Emil Səfəraliyev",
"tp": "T",
"tx": "x² − 5x + 4 = 0 tənliyinin kökləri x₁ və x₂-dirsə, x₁² + x₂²-ni tapın.",
"fg": "",
"o": [
"17",
"25",
"9",
"13"
],
"c": 0,
"h": "(x − 4)(x − 1) = 0 → x₁ = 4, x₂ = 1. 16 + 1 = 17."
},
{
"id": 29,
"au": "Tunar Xəlilli",
"tp": "F",
"tx": "50-nin 10%-ni tapın.",
"fg": "",
"o": [
"5",
"10",
"0,5",
"50"
],
"c": 0,
"h": "50 · 10 / 100 = 5."
},
{
"id": 30,
"au": "Tunar Xəlilli",
"tp": "F",
"tx": "20%-i 40 olan ədədin 50%-ni tapın.",
"fg": "",
"o": [
"100",
"80",
"200",
"20"
],
"c": 0,
"h": "Ədəd = 40 · 100 / 20 = 200. 200-ün 50%-i = 100."
},
{
"id": 32,
"au": "Tunar Xəlilli",
"tp": "P",
"tx": "x = ?",
"fg": "<svg width=\"190\" height=\"170\" viewBox=\"0 0 190 170\"><polygon points=\"20,40 20,140 95,140\" fill=\"#f4f1ff\" stroke=\"#3b2a8a\" stroke-width=\"2\"/><rect x=\"20\" y=\"128\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"#3b2a8a\" stroke-width=\"1.5\"/><text x=\"4\" y=\"95\" font-size=\"15\" fill=\"#111\" text-anchor=\"middle\">4</text><text x=\"57\" y=\"160\" font-size=\"15\" fill=\"#111\" text-anchor=\"middle\">3</text><text x=\"73\" y=\"86\" font-size=\"15\" fill=\"#111\" text-anchor=\"middle\">x</text></svg>",
"o": [
"5",
"7",
"6",
"√7"
],
"c": 0,
"h": "x² = 3² + 4² = 25 → x = 5."
},
{
"id": 33,
"au": "Tunar Xəlilli",
"tp": "P",
"tx": "x = ?",
"fg": "<svg width=\"190\" height=\"170\" viewBox=\"0 0 190 170\"><polygon points=\"20,44 20,140 92,140\" fill=\"#f4f1ff\" stroke=\"#3b2a8a\" stroke-width=\"2\"/><rect x=\"20\" y=\"128\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"#3b2a8a\" stroke-width=\"1.5\"/><text x=\"4\" y=\"97\" font-size=\"15\" fill=\"#111\" text-anchor=\"middle\">x</text><text x=\"56\" y=\"160\" font-size=\"15\" fill=\"#111\" text-anchor=\"middle\">9</text><text x=\"72\" y=\"88\" font-size=\"15\" fill=\"#111\" text-anchor=\"middle\">15</text></svg>",
"o": [
"12",
"10",
"6",
"√306"
],
"c": 0,
"h": "x² = 15² − 9² = 225 − 81 = 144 → x = 12 (3-4-5-in 3 mislidir)."
},
{
"id": 34,
"au": "Tunar Xəlilli",
"tp": "P",
"tx": "AB = ? (A və B düzbucaqlı trapesiyanın yuxarı təpələridir.)",
"fg": "<svg width=\"170\" height=\"170\" viewBox=\"0 0 170 170\"><polygon points=\"30,150 100,150 100,40 30,75\" fill=\"#f4f1ff\" stroke=\"#3b2a8a\" stroke-width=\"2\"/><line x1=\"30\" y1=\"75\" x2=\"100\" y2=\"40\" stroke=\"#b3261e\" stroke-width=\"2\" stroke-dasharray=\"5 4\"/><rect x=\"30\" y=\"138\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"#3b2a8a\"/><rect x=\"88\" y=\"138\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"#3b2a8a\"/><g font-size=\"15\" fill=\"#111\" text-anchor=\"middle\"><text x=\"16\" y=\"116\">5</text><text x=\"65\" y=\"167\">4</text><text x=\"114\" y=\"98\">8</text><text x=\"22\" y=\"72\">A</text><text x=\"108\" y=\"38\">B</text></g></svg>",
"o": [
"5",
"7",
"√7",
"4"
],
"c": 0,
"h": "A və B arasında üfüqi fərq 4, şaquli fərq 8 − 5 = 3. AB² = 4² + 3² = 25 → AB = 5."
},
{
"id": 35,
"au": "Tunar Xəlilli",
"tp": "T",
"tx": "2x² + 8x − 24 = 0 tənliyinin köklərini tapın.",
"fg": "",
"o": [
"−6; 2",
"6; −2",
"−6; −2",
"6; 2"
],
"c": 0,
"h": "Hər iki tərəfi 2-yə bölürük: x² + 4x − 12 = 0 → (x + 6)(x − 2) = 0."
},
{
"id": 36,
"au": "Tunar Xəlilli",
"tp": "T",
"tx": "x² − 11x + 18 = 0 tənliyinin köklərini tapın.",
"fg": "",
"o": [
"2; 9",
"−2; −9",
"2; −9",
"1; 18"
],
"c": 0,
"h": "2 + 9 = 11, 2 · 9 = 18 → (x − 2)(x − 9) = 0."
},
{
"id": 37,
"au": "Tunar Xəlilli",
"tp": "T",
"tx": "(x + 5)² = 0 tənliyinin köklərini tapın.",
"fg": "",
"o": [
"−5",
"5",
"−5 və 5",
"0"
],
"c": 0,
"h": "x² + 10x + 25 = 0; x + 5 = 0 → x = −5 (ikiqat kök)."
},
{
"id": 38,
"au": "Tunar Xəlilli",
"tp": "K",
"tx": "√64 = ?",
"fg": "",
"o": [
"8",
"32",
"6",
"4"
],
"c": 0,
"h": "8² = 64."
},
{
"id": 39,
"au": "Tunar Xəlilli",
"tp": "K",
"tx": "(√81 + √9)² = ?",
"fg": "",
"o": [
"144",
"90",
"108",
"12"
],
"c": 0,
"h": "(9 + 3)² = 12² = 144."
},
{
"id": 40,
"au": "Tunar Xəlilli",
"tp": "K",
"tx": "6/√5 kəsrini məxrəcində kök olmayan şəkildə yazın.",
"fg": "",
"o": [
"6√5 / 5",
"6√5",
"6 / 5",
"√30 / 5"
],
"c": 0,
"h": "6/√5 · √5/√5 = 6√5/5."
},
{
"id": 41,
"au": "Gülay Abbasquliyeva",
"tp": "K",
"tx": "√256 − √49 = ?",
"fg": "",
"o": [
"9",
"11",
"7",
"√207"
],
"c": 0,
"h": "16 − 7 = 9."
},
{
"id": 42,
"au": "Gülay Abbasquliyeva",
"tp": "K",
"tx": "√(17 + 8) · √64 = ?",
"fg": "",
"o": [
"40",
"13",
"200",
"320"
],
"c": 0,
"h": "√25 = 5; √64 = 8; 5 · 8 = 40."
},
{
"id": 43,
"au": "Gülay Abbasquliyeva",
"tp": "K",
"tx": "2/(√5 + 2) ifadəsinin məxrəcini irrasionallıqdan azad edin.",
"fg": "",
"o": [
"2√5 − 4",
"2√5 + 4",
"(2√5 − 4) / 9",
"√5 − 2"
],
"c": 0,
"h": "2(√5 − 2) / ((√5 + 2)(√5 − 2)) = (2√5 − 4) / (5 − 4) = 2√5 − 4."
},
{
"id": 44,
"au": "Gülay Abbasquliyeva",
"tp": "P",
"tx": "Düzbucaqlı üçbucağın iti bucaqlarının cəmi neçə dərəcədir?",
"fg": "",
"o": [
"90°",
"180°",
"45°",
"60°"
],
"c": 0,
"h": "Üçbucağın bucaqları cəmi 180°, düz bucaq 90° → qalan ikisi 90°."
},
{
"id": 45,
"au": "Gülay Abbasquliyeva",
"tp": "P",
"tx": "x = ?",
"fg": "<svg width=\"190\" height=\"170\" viewBox=\"0 0 190 170\"><polygon points=\"20,76 20,140 140,140\" fill=\"#f4f1ff\" stroke=\"#3b2a8a\" stroke-width=\"2\"/><rect x=\"20\" y=\"128\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"#3b2a8a\" stroke-width=\"1.5\"/><text x=\"4\" y=\"113\" font-size=\"15\" fill=\"#111\" text-anchor=\"middle\">x</text><text x=\"80\" y=\"160\" font-size=\"15\" fill=\"#111\" text-anchor=\"middle\">30</text><text x=\"96\" y=\"104\" font-size=\"15\" fill=\"#111\" text-anchor=\"middle\">34</text></svg>",
"o": [
"16",
"8",
"32",
"√2056"
],
"c": 0,
"h": "x² = 34² − 30² = 1156 − 900 = 256 → x = 16 (8-15-17-nin 2 mislidir)."
},
{
"id": 46,
"au": "Gülay Abbasquliyeva",
"tp": "P",
"tx": "ABC düzbucaqlı üçbucağında B düz bucaqdır, AB = 3, BC = 4. D nöqtəsi AC-nin ortasıdır, BD = m. BCD üçbucağının perimetrini tapın.",
"fg": "<svg width=\"200\" height=\"170\" viewBox=\"0 0 200 170\"><polygon points=\"20,140 180,140 78,43\" fill=\"#f4f1ff\" stroke=\"#3b2a8a\" stroke-width=\"2\"/><line x1=\"78\" y1=\"43\" x2=\"100\" y2=\"140\" stroke=\"#b3261e\" stroke-width=\"2\"/><g stroke=\"#111\" stroke-width=\"1.5\"><line x1=\"59\" y1=\"134\" x2=\"59\" y2=\"146\"/><line x1=\"141\" y1=\"134\" x2=\"141\" y2=\"146\"/></g><g font-size=\"15\" fill=\"#111\" text-anchor=\"middle\"><text x=\"44\" y=\"82\">3</text><text x=\"140\" y=\"82\">4</text><text x=\"78\" y=\"36\">B</text><text x=\"14\" y=\"158\">A</text><text x=\"186\" y=\"158\">C</text><text x=\"104\" y=\"158\">D</text><text x=\"66\" y=\"104\">m</text><text x=\"59\" y=\"162\">x</text><text x=\"141\" y=\"162\">x</text></g></svg>",
"o": [
"9",
"8",
"7,5",
"10"
],
"c": 0,
"h": "AC = 5 (3-4-5). Hipotenuza çəkilən median hipotenuzun yarısıdır: m = x = 2,5. P(BCD) = 4 + 2,5 + 2,5 = 9."
},
{
"id": 47,
"au": "Gülay Abbasquliyeva",
"tp": "T",
"tx": "x² − 16x + 64 = 0 tənliyinin kökünü tapın.",
"fg": "",
"o": [
"8",
"−8",
"16",
"8 və −8"
],
"c": 0,
"h": "(x − 8)² = 0 → x = 8 (ikiqat kök)."
},
{
"id": 48,
"au": "Gülay Abbasquliyeva",
"tp": "T",
"tx": "4x² − 16x + 16 = 0 tənliyinin kökünü tapın.",
"fg": "",
"o": [
"2",
"4",
"−2",
"2 və −2"
],
"c": 0,
"h": "Hər iki tərəfi 4-ə bölürük: x² − 4x + 4 = 0 → (x − 2)² = 0 → x = 2."
},
{
"id": 49,
"au": "Gülay Abbasquliyeva",
"tp": "T",
"tx": "x(4x − 8) + 4 = 0 tənliyinin kökünü tapın.",
"fg": "",
"o": [
"1",
"2",
"−1",
"4"
],
"c": 0,
"h": "4x² − 8x + 4 = 0 → x² − 2x + 1 = 0 → (x − 1)² = 0 → x = 1."
},
{
"id": 50,
"au": "Gülay Abbasquliyeva",
"tp": "F",
"tx": "40-ın 20%-i nə qədərdir?",
"fg": "",
"o": [
"8",
"20",
"2",
"80"
],
"c": 0,
"h": "40 · 20 / 100 = 8."
},
{
"id": 51,
"au": "Gülay Abbasquliyeva",
"tp": "F",
"tx": "50, 40-dan neçə faiz çoxdur?",
"fg": "",
"o": [
"25%",
"20%",
"10%",
"80%"
],
"c": 0,
"h": "(50 − 40) / 40 · 100 = 25%."
}
];
export const POOLS=[[3, 4, 9, 11, 14, 27, 38, 39, 41, 42], [12, 19, 20, 32, 33, 44, 45], [1, 7, 13, 15, 16, 35, 36, 37, 47, 48], [5, 6, 29, 30, 50, 51], [8, 17, 18, 28, 34, 46, 49, 43, 10, 40]];

const _TI={K:0,P:1,T:2,F:3,H:4};
EXTRA.forEach(q=>{QB.push(q);POOLS[_TI[q.tp]].push(q.id);});
