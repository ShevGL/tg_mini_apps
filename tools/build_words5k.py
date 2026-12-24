#!/usr/bin/env python3
"""Собирает assets/words5k.json: 5000 частотных английских лемм с переводом.

Источники (открытые):
  - частотность: hermitdave/FrequencyWords content/2018/en/en_50k.txt (OpenSubtitles, CC BY-SA)
  - переводы/часть речи: github.com/rever273/english-russian-dictionary-json (en-ru-dictionary.json)
Лемматизация: spaCy en_core_web_sm (частота словоформ суммируется по лемме).
Запуск: /tmp/wv/bin/python tools/build_words5k.py <en_50k.txt> <enru.json> assets/words5k.json
"""
import json, re, sys, collections

en50k, enru, out_path = sys.argv[1], sys.argv[2], sys.argv[3]

# Служебные слова, междометия и мусор субтитров: в карточки не идут (их и так знают).
STOP = set("""a an the this that these those my your his her its our their some any each every all both either neither no many much few little more most other another such own same
i you he she it we they me him us them myself yourself himself herself itself ourselves themselves who whom whose which what whoever whatever
to of in for on with at by from up about into over after as out off down through between under against during without before around among across behind beyond within along per than like near since till until upon via
and or but if so because as until while although though unless since than when where whether whereas
be am is are was were been being have has had do does did will would shall should can could may might must ought
not no yes very too also just only even still already yet ever never well now then here there where when why how quite rather almost enough indeed
oh ah uh um hmm hey wow yeah yep yup nope okay ok huh whoa aha eh ha haha ooh ow ugh hi hello goodbye bye yo yay
mr mrs ms dr sir madam
wanna gonna gotta kinda sorta ain't dunno lemme gimme outta
mom mommy mama dad daddy dude bro pal buddy folks
one two three four five six seven eight nine ten
first second third
""".split())
JUNK = set("""don heck fucking fuckin shit damn ass sex idiot stupid tv pg l em ma ya
""".split())

POS_CODE = {"noun": "n", "adjective": "a", "verb": "v", "adverb": "d", "participle": "p",
            "pronoun": "pr", "preposition": "pp", "numeral": "num", "particle": "pt",
            "conjunction": "cj", "interjection": "ij", "parenthetic": "ij",
            "predicative": "a", "invariable": "d"}

def main():
    freq = json.load(open("/tmp/lemma_freq.json"))["freq"]
    dic = json.load(open(enru))
    seen, out = set(), []
    for lem, c in freq:
        if lem in seen or lem in STOP or lem in JUNK: continue
        if len(lem) < 2 or not re.fullmatch(r"[a-z]+", lem): continue
        e = dic.get(lem)
        if not e: continue
        e = e[0]
        trans = (e.get("translation_ru") or [""])[0].strip().lower()
        if not trans: continue
        pc = POS_CODE.get((e.get("part_of_speech") or [""])[0], "")
        seen.add(lem)
        out.append([lem, trans, pc])
        if len(out) >= 5000: break
    assert len(out) == 5000, len(out)
    json.dump({"v": 1, "pos": {"n": "сущ.", "a": "прил.", "v": "глаг.", "d": "нареч.", "p": "прич.",
                               "pr": "мест.", "pp": "предлог", "num": "числ.", "pt": "част.",
                               "cj": "союз", "ij": "межд."}, "w": out},
              open(out_path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("words:", len(out))

main()
