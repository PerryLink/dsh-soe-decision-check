# dsh-soe-decision-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन रीड-ओनली लोकल प्लगइन

## परिचय

`dsh-soe-decision-check` सार्वजनिक उपक्रमों (SOE), शासन टीमों और ऑडिट कर्मियों के लिए "Three Majors and One Large" (三重一大) निर्णय रजिस्टर की जाँच करने वाला एक ऑफ़लाइन रीड-ओनली DeepSeek Harness प्लगइन है। यह JSON या YAML रजिस्टर पढ़ता है और 8 संस्करणित नियमों (`SD-001`–`SD-008`) के माध्यम से एजेंडा प्रस्ताव/आधार, पूर्व-परामर्श व बैठक तिथि क्रम, निर्णय व मतदान रिकॉर्ड, हेडर विवरण और अद्वितीय आइटम संख्या की जाँच करता है।

![dsh-soe-decision-check टूल परिणाम कार्ड](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **नीति प्रकृति और सीमा सूचना**: यह नियम-सेट दस्तावेज़ संख्या 17 [2010] (एक नीति दस्तावेज़, न कि वैधानिक कानून या विनियम) पर आधारित है; सभी 8 नियम `derived-from-principle` हैं और उनकी गंभीरता `warn`/`info` तक सीमित है (कोई `error` नहीं)। प्लगइन कभी भी मौद्रिक सीमा या कार्यक्षेत्र सूची हार्डकोड नहीं करता (`SD-006` डिफ़ॉल्ट रूप से खाली रहता है और `skipped` में रिपोर्ट होता है), तथा केवल रिकॉर्ड की उपस्थिति जाँचता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

2. प्रोफ़ाइल में सक्षम करें (डिफ़ॉल्ट `rules/soe-decision-check.yaml`):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
```

3. इंस्टॉलेशन सत्यापित करें और बंडल किया गया नमूना चलाएँ:

```sh
dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

नमूना (`samples/quickstart/input/SD-001-unsafe.json`) `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` और `skipped: 1` (`SD-006` कॉन्फ़िगर न होने पर) लौटाता है।

![dsh-soe-decision-check क्विकस्टार्ट आउटपुट](docs/assets/quickstart.png)

अनइंस्टॉल करने के लिए: `dsh plugin --profile <name> remove dsh-soe-decision-check`।

## मुख्य क्षमताएँ

- **तीन-चरणीय प्रक्रियात्मक रिकॉर्ड जाँच**: बैठक-पूर्व (`SD-001`, `SD-002`), तिथि क्रम (`consultedAt <= meetingAt`, `SD-003`), और निर्णय/मतदान रिकॉर्ड (`SD-004`, `SD-005`)।
- **हेडर, श्रेणी और ID अखंडता**: हेडर संगठन व निकाय (`SD-007`), अद्वितीय `matterNo` (`SD-008`), और वैकल्पिक संस्थागत श्रेणी सूची (`SD-006`, डिफ़ॉल्ट `skipped`)।
- **फ़ेल-क्लोज़्ड और स्पष्ट स्किप**: अनुपस्थित इनपुट या अमान्य नियम पथ पर सीधे त्रुटि देता है; अनकॉन्फ़िगर्ड नियम कारण सहित `skipped` में दिखते हैं।
- **डेटा-संचालित नियम-सेट**: सभी 8 नियम `rules/soe-decision-check.yaml` में और सत्यापन नोट्स `rules/evidence/` में हैं।

## कार्यप्रणाली

![dsh-soe-decision-check फ़्लो आरेख](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` मूल फ़ाइल में बिना कोई बदलाव किए मेमोरी में रजिस्टर को सामान्यीकृत करता है, उद्धरण व गंभीरता सीमा सत्यापित करता है और Markdown रिपोर्ट व `reportJson` लौटाता है।

## कमांड, टूल और UI

यह प्लगइन DeepSeek Harness में केवल 1 रीड-ओनली टूल पंजीकृत करता है (कोई स्लैश कमांड, CLI उप-कमांड या Web रूट नहीं):

| टूल | पैरामीटर | विवरण |
|---|---|---|
| `soe_decision_check` | `file` / `material` (एक आवश्यक), `rulesFile` (वैकल्पिक), `only` (वैकल्पिक) | SOE निर्णय रजिस्टर प्रक्रियात्मक रिकॉर्ड ऑडिट करता है और अंतर सूची व JSON लौटाता है |

## कॉन्फ़िगरेशन

`cordis.yml` में 5 वैकल्पिक कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) ओवरराइड की जा सकती हैं:

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: आंतरिक शासन उपनियम अनुच्छेद 12 के अनुसार
```

पूर्ण विकल्प, नियम-स्तरीय पैरामीटर (`conditionValues`, `values`, `fields`) और सभी 8 नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन और रीड-ओनली**: `network: false`, `writes: []`, `external: []` — कोई नेटवर्क कॉल या डिस्क लेखन नहीं।
- **कोई हार्डकोडेड सीमा नहीं**: मौद्रिक सीमा या श्रेणी सूची प्रत्येक उद्यम के उपनियमों के अनुसार `SD-006` `values` में सेट की जाती है।
- **कोई कोरम/मतदान अनुपात गणना नहीं**: `SD-005` केवल मतदान परिणाम दर्ज होने की जाँच करता है।
- **वॉल-क्लॉक तिथि तुलना**: बिना टाइमज़ोन रूपांतरण के सीधे तिथि स्ट्रिंग की तुलना करता है।

## संगतता

| आइटम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| पैकेज प्रबंधक | `pnpm@11.28.5` |
| रनटाइम | क्रॉस-प्लेटफ़ॉर्म शुद्ध ESM, `native` व `ptc` मोड समर्थित |

## विस्तार और उन्नत उपयोग

- **उद्यम श्रेणी सूची सक्षम करें**: `rules/soe-decision-check.yaml` कॉपी करें, `SD-006` `values` भरें और `rulesFile` सेट करें।
- **पूर्व-परामर्श शब्दावली कस्टमाइज़ करें**: `SD-002` के `conditionValues` में अपने रजिस्टर के शब्द जोड़ें।

## FAQ

**क्विकस्टार्ट नमूने में `SD-006` `skipped` में क्यों दिखता है?**
क्योंकि श्रेणियाँ प्रत्येक संस्थान के अनुसार भिन्न होती हैं; `SD-006` का `values` डिफ़ॉल्ट खाली होता है और कॉन्फ़िगर होने तक `skipped` में रिपोर्ट होता है।

**यदि एक ही विषय कई बैठकों में रखा जाए तो क्या `SD-008` डुप्लिकेट बताएगा?**
समान संख्या दोहराने पर डुप्लिकेट माना जाएगा; एक ही रजिस्टर में `matterNo` अद्वितीय रखने के लिए सत्र संख्या शामिल करें।

**क्या बैठक के ही दिन की पूर्व-परामर्श तिथि पर `SD-003` चेतावनी देगा?**
नहीं। एक ही दिन की तिथि को बैठक से बाद का नहीं माना जाता।

## इकोसिस्टम और अंतर-संचालन

`dsh-soe-decision-check` केवल `tools` सेवा इंजेक्ट करता है और एक टूल `soe_decision_check` पंजीकृत करता है। पूर्ण सूची के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
pnpm run build
```

[Apache License 2.0](LICENSE) के अंतर्गत ओपन-सोर्स।
